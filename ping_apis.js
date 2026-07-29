const fs = require('fs');
const path = require('path');

// Basic .env parser
const envFile = fs.readFileSync(path.join(__dirname, '.env'), 'utf8');
const env = {};
envFile.split('\n').forEach(line => {
  const match = line.match(/^([^#\s=]+)=(.*)$/);
  if (match) {
    env[match[1]] = match[2].replace(/^["'](.*)["']$/, '$1');
  }
});

async function testEndpoint(name, url, key, body) {
  console.log(`\nTesting ${name}...`);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(key ? { 'Authorization': `Bearer ${key}` } : {})
      },
      body: JSON.stringify(body)
    });
    
    if (res.ok) {
      console.log(`✅ ${name} is working (Status: ${res.status})`);
      const data = await res.json();
      // console.log(data.choices ? data.choices[0].message.content.substring(0, 50) + "..." : data);
    } else {
      console.error(`❌ ${name} failed (Status: ${res.status})`);
      const err = await res.text();
      console.error(err);
    }
  } catch (error) {
    console.error(`❌ ${name} network/fetch error:`, error.message);
  }
}

async function runTests() {
  const commonMessages = [{ role: 'user', content: 'Say "hello"' }];
  
  await testEndpoint(
    'Groq',
    'https://api.groq.com/openai/v1/chat/completions',
    env.GROQ_API_KEY,
    { model: 'llama3-70b-8192', messages: commonMessages }
  );

  await testEndpoint(
    'ChatAnywhere',
    'https://api.chatanywhere.org/v1/chat/completions',
    env.CHATANYWHERE_API_KEY,
    { model: 'gpt-4o-mini', messages: commonMessages }
  );

  await testEndpoint(
    'OpenRouter',
    'https://openrouter.ai/api/v1/chat/completions',
    env.OPENROUTER_API_KEY,
    { model: 'anthropic/claude-3.5-sonnet', messages: commonMessages }
  );

  await testEndpoint(
    'Gemini (OpenAI Compatible)',
    'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
    env.GEMINI_API_KEY,
    { model: 'gemini-1.5-flash', messages: commonMessages }
  );

  await testEndpoint(
    'Nvidia NIM',
    'https://integrate.api.nvidia.com/v1/chat/completions',
    env.NVIDIA_API_KEY,
    { model: 'meta/llama3-70b-instruct', messages: commonMessages, max_tokens: 10 }
  );

  await testEndpoint(
    'Ollama Cloud',
    `${env.OLLAMA_ENDPOINT}/api/generate`,
    env.OLLAMA_API_KEY,
    { model: 'llama3', prompt: 'Say "hello"', stream: false }
  );
}

runTests();
