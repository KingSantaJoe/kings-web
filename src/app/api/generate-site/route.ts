import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { tenantId, prompt } = body;

    if (!tenantId || !prompt) {
      return NextResponse.json({ error: "Missing tenantId or prompt" }, { status: 400 });
    }

    // 1. Fetch the user's Tenant record
    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
    });

    if (!tenant || tenant.ownerId !== userId) {
      return NextResponse.json({ error: "Tenant not found or unauthorized" }, { status: 403 });
    }

    let resultHtml = "";
    
    // 2. Evaluate Developer Settings (BYOK Mode)
    if (tenant.isDeveloperMode && tenant.customApiEndpoint && tenant.customApiKey && tenant.preferredModel) {
      console.log(`[BYOK] Routing generation to custom endpoint: ${tenant.customApiEndpoint}`);
      
      try {
        const response = await fetch(tenant.customApiEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${tenant.customApiKey}`
          },
          body: JSON.stringify({
            model: tenant.preferredModel,
            messages: [
              { role: "system", content: "You are an expert web developer. Generate raw HTML for a webpage based on the user's prompt. Return ONLY the HTML code, no markdown wrapping, no explanations." },
              { role: "user", content: prompt }
            ]
          })
        });

        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`Custom API returned ${response.status}: ${errText}`);
        }

        const data = await response.json();
        
        if (data.choices && data.choices.length > 0) {
           resultHtml = data.choices[0].message.content;
        } else if (data.message && data.message.content) { 
           resultHtml = data.message.content;
        } else {
           resultHtml = data.response || "Failed to parse custom API response.";
        }

      } catch (err: any) {
        console.error("[BYOK] Custom API failure:", err);
        return NextResponse.json(
          { error: `Developer Mode Configuration Failed: Ensure your custom endpoint is valid and the API key is correct. Details: ${err.message}` },
          { status: 500 }
        );
      }
    } else {
      console.log(`[King's Web] Running Data-Seeding AI Pipeline...`);
      let spec = "";
      
      // Stage 1: Intent parsing & Spec (ChatAnywhere)
      console.log("[Stage 1] ChatAnywhere (Intent parsing)...");
      try {
        const stage1Res = await fetch("https://api.chatanywhere.org/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${process.env.CHATANYWHERE_API_KEY}` },
          body: JSON.stringify({
            model: "gpt-4o-mini",
            messages: [
              { role: "system", content: "You are an elite product manager. Extract the core business intent, target audience, and product categories from this prompt." },
              { role: "user", content: prompt }
            ]
          })
        });
        if (stage1Res.ok) {
          const d = await stage1Res.json();
          spec = d.choices[0].message.content;
        } else {
          spec = prompt;
        }
      } catch(e) { spec = prompt; }

      // Stage 2: JSON Generation (OpenRouter with Groq fallback)
      console.log("[Stage 2] OpenRouter (JSON Data Seeding)...");
      const devPrompt = `You are a database seeder. You are generating data for a store named "${tenant.businessName}" of type "${tenant.businessType}".
Based on this business spec:
${spec}

Return a STRICT JSON object with no markdown wrappers, matching exactly this schema:
{
  "brandColor": "#hexcode",
  "heroHeadline": "A catchy 1-2 sentence headline for the website",
  "heroSubtext": "A slightly longer subheadline or description",
  "callToActionText": "e.g. Shop Now, Explore, Get Started"
}

CRITICAL RULES:
- DO NOT hallucinate fake statistics.
- DO NOT invent URLs or links to pages like /lookbook or /contact—the only valid routes are / and /#products.
- Only generate content based on the provided parameters.
- Output ONLY valid JSON.`;

      let generatedJson = "";

      try {
        const stage2Res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: { "Content-Type": "application/json", "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}` },
          body: JSON.stringify({
            model: "openrouter/free",
            messages: [{ role: "user", content: devPrompt }],
            response_format: { type: "json_object" }
          })
        });
        if (stage2Res.ok) {
          const d = await stage2Res.json();
          generatedJson = d.choices[0].message.content;
        } else {
          throw new Error("OpenRouter failed");
        }
      } catch(e) { 
        console.warn("Stage 2 OpenRouter failed, falling back to Groq..."); 
        try {
          const fallbackRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": `Bearer ${process.env.GROQ_API_KEY}` },
            body: JSON.stringify({
              model: "llama-3.3-70b-versatile",
              messages: [{ role: "user", content: devPrompt }],
              response_format: { type: "json_object" }
            })
          });
          if (fallbackRes.ok) {
            const d = await fallbackRes.json();
            generatedJson = d.choices[0].message.content;
          } else {
             throw new Error("Groq fallback failed too.");
          }
        } catch(fallbackErr) {
          console.error("Critical failure in Stage 2 JSON generation.");
          throw new Error("Critical failure in AI data generation phase."); 
        }
      }

      // Fallback manual regex sanitize to guarantee JSON
      generatedJson = generatedJson.replace(/```json|```/g, "").trim();
      
      // Extract just the JSON object to ignore trailing garbage (like " cauliflower")
      const firstBrace = generatedJson.indexOf("{");
      const lastBrace = generatedJson.lastIndexOf("}");
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace >= firstBrace) {
          generatedJson = generatedJson.substring(firstBrace, lastBrace + 1);
      }

      let parsedData;
      try {
        parsedData = JSON.parse(generatedJson);
      } catch (err) {
        console.error("Failed to parse AI JSON output:", generatedJson);
        throw new Error("AI returned invalid JSON data.");
      }

      // Inject data into the Database
      console.log("[Stage 3] Seeding Database...");
      await prisma.tenant.update({
        where: { id: tenant.id },
        data: {
          heroHeadline: parsedData.heroHeadline || "Welcome",
          heroSubtext: parsedData.heroSubtext || "",
          ctaText: parsedData.callToActionText || "Explore",
          themeColor: parsedData.brandColor || "#6366f1",
          customHeroHtml: null
        }
      });
      
      resultHtml = "Data injected successfully"; // Sent to client to signify success
    }

    return NextResponse.json({ success: true, html: resultHtml });

  } catch (error: any) {
    console.error("[Generate Site Error]:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
