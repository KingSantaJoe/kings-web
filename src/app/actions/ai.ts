"use server";

import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { hasFeature } from "@/lib/permissions";
import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.GEMINI_API_KEY || "dummy"; // Fallback to avoid crash if not set

export async function generateStorefrontWithAI(prompt: string, tenantId: string) {
  const { userId } = await auth();
  if (!userId) return { error: "Unauthorized" };

  // Fetch tenant and verify ownership
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId }
  });

  if (!tenant || tenant.ownerId !== userId) {
    return { error: "Tenant not found or unauthorized" };
  }

  // Check permissions
  if (!hasFeature(tenant.plan, "ai_builder")) {
    return { error: "AI Builder requires Pro or Empire tier." };
  }

  if (API_KEY === "dummy") {
    return { error: "GEMINI_API_KEY is not configured in the environment." };
  }

  try {
    const genAI = new GoogleGenerativeAI(API_KEY);
    // Use gemini-2.5-flash as it's the recommended standard model
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const systemPrompt = `You are an expert Storefront Architect for a platform called King's Web.
Your job is to generate a beautiful, cohesive storefront layout configuration based on the user's prompt.
You MUST return ONLY a raw JSON array. DO NOT wrap the JSON in markdown formatting (like \`\`\`json). Just the raw array.

The JSON array must exactly match this TypeScript interface:
interface StoreBlock {
  id: string; // generate a random 9-character alphanumeric string
  type: BlockType;
  data: any;
}

Available BlockTypes and their expected data structure:
- "SIMPLE_NAVBAR": { showLogo: boolean, showLinks: boolean }
- "ANNOUNCEMENT_NAVBAR": { message: string, bgColor: string (hex), textColor: string (hex) }
- "CENTERED_HERO": { headline: string, subtext: string, buttonText: string }
- "SPLIT_HERO": { headline: string, subtext: string, buttonText: string, imageUrl: string (leave empty) }
- "PRODUCT_GRID": { title: string, limit: number, columns: number }
- "INFINITE_MARQUEE": { speed: "normal"|"fast"|"slow", showPrices: boolean }
- "FEATURED_SPOTLIGHT": { title: string, productId: null }
- "FAQ_ACCORDION": { title: string, faqs: Array<{q: string, a: string}> }
- "LINK_TREE": { title: string, align: "left"|"center"|"right", links: Array<{label: string, url: string}> }
- "TESTIMONIALS": { title: string, reviews: Array<{name: string, text: string, rating: number}> }
- "SIMPLE_FOOTER": { text: string }
- "MULTI_COLUMN_FOOTER": { aboutText: string, align: "left"|"center"|"right", columns: Array<{title: string, links: Array<{label: string, url: string}>}> }

INSTRUCTIONS:
1. Return ONLY the JSON array.
2. Ensure you build a logical layout (e.g. Navbar -> Hero -> Products -> Content -> Footer).
3. Be creative with the copy (headlines, subtexts) to perfectly match the user's requested vibe/niche.
4. If a block requires colors, use hex codes that fit the prompt's aesthetic.`;

    const result = await model.generateContent({
      contents: [
        { role: "user", parts: [{ text: systemPrompt + "\n\nUser Prompt: " + prompt }] }
      ]
    });

    const responseText = result.response.text().trim();
    
    // Clean up if the LLM still wrapped it in markdown
    const cleanedText = responseText.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
    
    const storeConfig = JSON.parse(cleanedText);

    if (!Array.isArray(storeConfig)) {
      throw new Error("AI did not return a JSON array.");
    }

    // Save to database
    await prisma.tenant.update({
      where: { id: tenantId },
      data: {
        storeConfig: JSON.stringify(storeConfig)
      }
    });

    return { success: true };
  } catch (error: any) {
    console.error("AI Generation Error:", error);
    return { error: "Failed to generate layout: " + (error.message || "Unknown error") };
  }
}
