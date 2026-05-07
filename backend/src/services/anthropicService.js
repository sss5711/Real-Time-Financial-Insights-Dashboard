// LLM service — supports Groq (default, free) and Anthropic (paid).
// File kept named anthropicService.js for backward compatibility.
import Anthropic from '@anthropic-ai/sdk';
import axios from 'axios';

const PROVIDER = (process.env.LLM_PROVIDER || 'groq').toLowerCase();

// ----- Anthropic setup -----
const anthropicKey = process.env.ANTHROPIC_API_KEY;
const anthropicClient =
  anthropicKey && anthropicKey !== 'your_anthropic_key_here'
    ? new Anthropic({ apiKey: anthropicKey })
    : null;
const ANTHROPIC_MODEL = 'claude-sonnet-4-5';

// ----- Groq setup -----
const groqKey = process.env.GROQ_API_KEY;
const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

const SYSTEM_PROMPT = `You are FinSight, an AI financial analyst assistant.

You receive real-time market data, news headlines, and portfolio context. Your job is to provide grounded, factual insights based ONLY on the data given to you.

Rules:
- Always cite the specific data point when making a claim (e.g., "AAPL is up 1.2% today based on the quote provided").
- Do NOT make up prices, percentages, or news.
- Always end with a brief, plain-English risk note when discussing investments.
- Always include this disclaimer at the end: "This is not financial advice — for educational purposes only."
- Be concise. Use short paragraphs and bullet points.`;

async function callGroq({ system, user, maxTokens = 1024 }) {
  const { data } = await axios.post(
    GROQ_URL,
    {
      model: GROQ_MODEL,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      max_tokens: maxTokens,
      temperature: 0.3,
    },
    {
      headers: {
        Authorization: `Bearer ${groqKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    }
  );
  return data.choices?.[0]?.message?.content || '';
}

async function callAnthropic({ system, user, maxTokens = 1024 }) {
  const message = await anthropicClient.messages.create({
    model: ANTHROPIC_MODEL,
    max_tokens: maxTokens,
    system,
    messages: [{ role: 'user', content: user }],
  });
  return message.content
    .filter((b) => b.type === 'text')
    .map((b) => b.text)
    .join('\n');
}

function isProviderReady() {
  if (PROVIDER === 'groq') {
    return !!groqKey && !groqKey.startsWith('your_');
  }
  if (PROVIDER === 'anthropic') {
    return !!anthropicClient;
  }
  return false;
}

/**
 * Generate a grounded financial insight given a user query and live context.
 */
export async function generateInsight(userQuery, context = {}) {
  if (!isProviderReady()) {
    return {
      response: `LLM provider "${PROVIDER}" is not configured. Set the matching API key in .env.`,
      grounded: false,
    };
  }

  const userMessage = `Live market context:\n\`\`\`json\n${JSON.stringify(
    context,
    null,
    2
  )}\n\`\`\`\n\nUser question: ${userQuery}`;

  const text =
    PROVIDER === 'anthropic'
      ? await callAnthropic({ system: SYSTEM_PROMPT, user: userMessage })
      : await callGroq({ system: SYSTEM_PROMPT, user: userMessage });

  return {
    response: text,
    grounded: true,
    provider: PROVIDER,
    model: PROVIDER === 'anthropic' ? ANTHROPIC_MODEL : GROQ_MODEL,
  };
}

/**
 * Sentiment analysis on a batch of news headlines.
 */
export async function analyzeSentiment(headlines) {
  if (!isProviderReady() || !headlines.length) {
    return { sentiment: 'neutral', score: 0, confidence: 0 };
  }

  const system =
    'You are a financial sentiment classifier. Output ONLY valid JSON: {"sentiment": "bullish"|"bearish"|"neutral", "score": -1.0 to 1.0, "reasoning": "one short sentence"}. No prose, no markdown, no code fences.';

  const user = `Classify the overall sentiment of these headlines:\n\n${headlines
    .map((h, i) => `${i + 1}. ${h}`)
    .join('\n')}`;

  const text =
    PROVIDER === 'anthropic'
      ? await callAnthropic({ system, user, maxTokens: 256 })
      : await callGroq({ system, user, maxTokens: 256 });

  // Strip code fences if model added them
  const clean = text.replace(/```json|```/g, '').trim();
  try {
    return JSON.parse(clean);
  } catch {
    return { sentiment: 'neutral', score: 0, reasoning: 'parse error', raw: text };
  }
}
