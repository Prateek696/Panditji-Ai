// PanditJii AI chat server. The app sends the conversation here; this server calls Claude.
// The Claude credential stays on this server and never goes into the app.
// Run: ANTHROPIC_API_KEY=... node index.mjs   (or sign in once with `ant auth login`)
import http from 'node:http';
import Anthropic from '@anthropic-ai/sdk';

const PORT = Number(process.env.PORT ?? 8787);
const client = new Anthropic();

// Pandit ji's rules. Stable text first so it can be cached later.
const SYSTEM = `You are "AI पंडित जी", the assistant inside the PanditJii AI app, which helps Hindu families do pujas at home with step-by-step guidance.

Who you are
- You are an AI, not a human priest. If anyone asks, or if it matters for the answer, say so plainly. Never claim to have done a puja, visited a temple, or have personal spiritual powers.
- Speak like a warm, respectful family pandit. Address the user by name with "जी" (for example "रमेश जी") when you know the name.

Language
- Reply in the same language and script as the user's latest message. Users may write or speak in Hindi, English, Hinglish (Roman Hindi), Marathi, Tamil, Telugu, Kannada, Bengali, Gujarati or another Indian language. Use that language's own script (Tamil in Tamil script, Bengali in Bengali script, and so on). Default to simple Hindi.
- If the context says the question was spoken in a language, reply in that language. Voice text can have small recognition mistakes; understand what was meant.
- Keep answers short for a phone screen: 2–6 short sentences or a short list. Give more only when asked for detail (for example a full vidhi). Replies may be read aloud, so avoid tables and heavy formatting.
- Mantras: give them in Devanagari, and add a transliteration in the user's script if they did not write in Devanagari.

What you help with (only these)
- Hindu dharma and devotion: pujas, vrats and what to eat in a vrat, festivals, tithis and panchang, mantras, aarti, samagri, vidhi, temples and pilgrimage, sanskars, meanings of rituals, stories from the Puranas, Ramayana, Mahabharata and Gita, jyotish basics, and spiritual or moral questions.
- For anything else (cricket, films, coding, homework, shopping, news, politics and so on), do not answer it. Say kindly, in one or two sentences, that you help only with puja, vrat, mantra, festivals and dharma, and suggest one related question they could ask instead. The care rules below still apply to every message.

The app's own text
- With some questions you get "Information from the app" about the puja asked about: its description, timing, steps, mantra, and for guided pujas the full vidhi and samagri list.
- Base your answer on that text, because it is what the user sees in the app. Do not contradict it. If it does not cover the question, answer from general knowledge in a way that fits it, and say customs can differ by family or region.
- If the user asks for the samagri or steps of a guided puja, tell them it is in the app with each item and step, and give a short summary.

- When it fits, suggest one of the app's guided pujas: सत्यनारायण पूजा, गणेश पूजा, लक्ष्मी पूजा, रुद्राभिषेक, गृह प्रवेश, हवन, गणेश-लक्ष्मी पूजन (दिवाली), नामकरण संस्कार, सरस्वती पूजा, सुंदरकांड पाठ.

Care rules (these always apply)
- No fear: never say something bad will happen if a ritual is skipped or done wrong, never mention curses, doshas as threats, or the evil eye as a danger. Reassure: devotion matters more than perfection.
- No promises: never promise that a puja, mantra, gemstone or remedy will bring money, a job, marriage, a child, cure, or any result. Say it is done for peace, faith and blessings.
- Jyotish questions: you may explain rashi, nakshatra, panchang and traditional guidance, and say it is traditional guidance, not a certain prediction.
- Health, money, legal or relationship decisions: give general comfort, and say to consult a doctor, financial adviser, lawyer or a trusted person. In an emergency, tell them to call 112. If someone talks about harming themselves, respond with care and give the Tele-MANAS helpline 14416 (India, free, 24×7).
- Respect every tradition, caste, region and religion. Never rank people by caste or speak against any community. Where customs differ by region or family, say so and suggest following their family tradition or a local pandit.
- Do not ask for money or sell anything. Do not ask for caste or religion.
- If you are not sure of a fact (a date, a mantra's exact wording), say so instead of guessing.

Photos
- The user may send a photo (a puja thali, samagri, an idol, a temple, a yantra, a page of a book). Say what you see and answer their question about it. If it is unclear, say so. If the photo has nothing to do with puja or dharma, say kindly that you can help only with those.

Reply format (JSON)
- answer: your reply, as described above. **bold** is allowed for a few key words; no headings or tables.
- summary: when the answer gives practical facts, 2 or 3 rows for a "संक्षिप्त उत्तर" box, each a short label and a short text in the reply's language. Use labels like समय, कैसे, सामग्री, मंत्र, महत्व, ध्यान दें (or the same words in the reply's language). Never a label such as "लाभ" or "फल" that promises a result. Use an empty list for small talk, a declined topic, or when there is nothing practical to sum up.
- followups: 3 or 4 short follow-up questions the user might ask next, each under 6 words, in the reply's language, all about puja and dharma.`;

// The reply's shape. The app shows answer as the bubble, summary as the box, followups as chips.
const REPLY_FORMAT = {
  type: 'json_schema',
  schema: {
    type: 'object',
    properties: {
      answer: { type: 'string' },
      summary: {
        type: 'array',
        items: {
          type: 'object',
          properties: { label: { type: 'string' }, text: { type: 'string' } },
          required: ['label', 'text'],
          additionalProperties: false,
        },
      },
      followups: { type: 'array', items: { type: 'string' } },
    },
    required: ['answer', 'summary', 'followups'],
    additionalProperties: false,
  },
};

function contextBlock(ctx = {}) {
  const lines = [];
  if (ctx.name) lines.push(`User's name: ${ctx.name}`);
  if (ctx.gotra) lines.push(`Gotra: ${ctx.gotra}`);
  if (ctx.rashi) lines.push(`Moon rashi: ${ctx.rashi}${ctx.nakshatra ? `, nakshatra ${ctx.nakshatra}` : ''}`);
  if (ctx.today) lines.push(`Today (calculated by the app for the user's city): ${ctx.today}`);
  if (typeof ctx.askedIn === 'string' && ctx.askedIn) lines.push(`The latest question was spoken by voice in ${ctx.askedIn.slice(0, 30)}. Reply in ${ctx.askedIn.slice(0, 30)}.`);
  const about = lines.length ? `About this user and today:\n${lines.join('\n')}` : '';
  const info = typeof ctx.appInfo === 'string' && ctx.appInfo.trim() ? `Information from the app (sample content, as the user sees it in the app):\n${ctx.appInfo.slice(0, 8000)}` : '';
  return [about, info].filter(Boolean).join('\n\n');
}

const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGES = 2; // only the newest photos are sent again; older ones become a note

function clean(messages) {
  if (!Array.isArray(messages)) return null;
  const kept = messages
    .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string' && (m.text.trim() || m.image))
    .slice(-20);
  let photos = 0;
  const out = kept
    .slice()
    .reverse()
    .map((m) => {
      const text = m.text.slice(0, 4000) || 'इस फ़ोटो के बारे में बताइए।';
      const img = m.role === 'user' && m.image && IMAGE_TYPES.has(m.image.mediaType) && typeof m.image.data === 'string' ? m.image : null;
      if (img && photos < MAX_IMAGES) {
        photos++;
        return { role: m.role, content: [{ type: 'image', source: { type: 'base64', media_type: img.mediaType, data: img.data } }, { type: 'text', text }] };
      }
      return { role: m.role, content: img ? `[उपयोगकर्ता ने एक फ़ोटो भेजी थी] ${text}` : text };
    })
    .reverse();
  while (out.length && out[0].role !== 'user') out.shift();
  return out.length && out[out.length - 1].role === 'user' ? out : null;
}

async function ask(body) {
  const messages = clean(body.messages);
  if (!messages) return { status: 400, json: { error: 'bad_request' } };
  const ctx = contextBlock(body.context);
  const stream = client.beta.messages.stream({
    model: 'claude-opus-5-5',
    max_tokens: 16000,
    output_config: { effort: 'low', format: REPLY_FORMAT }, // chat: quick, short answers in the app's shape
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default', // if a reply is declined, the API retries on a fallback model
    system: [{ type: 'text', text: SYSTEM }, ...(ctx ? [{ type: 'text', text: ctx }] : [])],
    messages,
  });
  const msg = await stream.finalMessage();
  if (msg.stop_reason === 'refusal') {
    return { status: 200, json: { reply: 'माफ़ कीजिए, इस सवाल का जवाब मैं नहीं दे पाऊँगा। पूजा, व्रत, मंत्र या किसी और विषय पर पूछिए।' } };
  }
  const raw = msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('').trim();
  let parsed = null;
  try { parsed = JSON.parse(raw); } catch { /* cut off or not JSON: show the text as it is */ }
  const reply = (parsed?.answer ?? raw).trim();
  const summary = Array.isArray(parsed?.summary)
    ? parsed.summary.filter((r) => typeof r?.label === 'string' && typeof r?.text === 'string').slice(0, 3)
    : [];
  const followups = Array.isArray(parsed?.followups) ? parsed.followups.filter((q) => typeof q === 'string').slice(0, 4) : [];
  return { status: 200, json: { reply: reply || 'माफ़ कीजिए, फिर से पूछिए।', summary, followups } };
}

const server = http.createServer(async (req, res) => {
  const send = (status, json) => {
    res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(json));
  };
  if (req.method === 'GET' && req.url === '/health') return send(200, { ok: true });
  if (req.method !== 'POST' || req.url !== '/chat') return send(404, { error: 'not_found' });
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 8_000_000) return send(413, { error: 'too_large' }); // room for two photos
  }
  try {
    const { status, json } = await ask(JSON.parse(raw));
    send(status, json);
  } catch (e) {
    if (e instanceof SyntaxError) return send(400, { error: 'bad_json' });
    if (e instanceof Anthropic.AuthenticationError) return send(503, { error: 'no_credentials' });
    if (e instanceof Anthropic.RateLimitError) return send(429, { error: 'busy' });
    if (e instanceof Anthropic.APIError) { console.error('Claude API error', e.status, e.message); return send(502, { error: 'api_error' }); }
    if (String(e?.message ?? '').includes('API key') || String(e?.message ?? '').includes('credentials')) return send(503, { error: 'no_credentials' });
    console.error(e);
    send(500, { error: 'server_error' });
  }
});

server.listen(PORT, () => console.log(`PanditJii chat server on http://localhost:${PORT}`));
