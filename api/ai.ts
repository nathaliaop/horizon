import { env, guarded, json, refuse } from './_lib.js';

export const config = { maxDuration: 120 };
const MODEL = 'anthropic/claude-opus-5.6';
const PICTURE = /^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/;

/** Meals and body reports, read through OpenRouter. The key never leaves the server. */
export const POST = (request: Request): Promise<Response> => guarded(async () => {
  const no = await refuse(request);
  if (no) return no;
  const key = env('OPENROUTER_API_KEY');
  if (!key) return json({ error: 'not set up' }, 503);
  const body = await request.json().catch(() => null) as { input?: unknown; images?: unknown; schema?: unknown } | null;
  const images: unknown[] = Array.isArray(body?.images) ? body.images : [];
  if (typeof body?.input !== 'string' || !body.input || body.input.length > 40_000 || images.length > 8 || !images.every((x) => typeof x === 'string' && PICTURE.test(x))) return json({ error: 'bad question' }, 400);
  const answer = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      model: env('OPENROUTER_MODEL') || MODEL, max_tokens: 16_000,
      ...(body.schema ? { response_format: { type: 'json_schema', json_schema: { name: 'answer', strict: true, schema: body.schema } } } : {}),
      messages: [{ role: 'user', content: [...images.map((url) => ({ type: 'image_url', image_url: { url } })), { type: 'text', text: body.input }] }],
    }),
  });
  if (!answer.ok) throw new Error(`OpenRouter answered ${answer.status}`);
  const said = await answer.json() as { choices?: { finish_reason?: string; message?: { content?: string } }[] };
  const [first] = said.choices ?? [];
  if (first?.finish_reason !== 'stop' || !first.message?.content) throw new Error(`OpenRouter stopped early: ${first?.finish_reason}`);
  // Some models wrap the answer in a code block even when asked not to.
  return json({ answer: JSON.parse(first.message.content.replace(/^\s*```(?:json)?\s*|\s*```\s*$/g, '')) as unknown });
});
