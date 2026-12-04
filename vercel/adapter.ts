// Runs a Netlify-style function (event in, { statusCode, headers, body } out) as a Vercel Node function.
// The code in netlify/functions/ is unchanged: this file only translates the request and the response, so the same
// functions work on Netlify and on Vercel.
import type { IncomingMessage, ServerResponse } from 'node:http';

type NetlifyLikeHandler = (event: any, context: any) => Promise<any>;

/** Raw request body as text. Read straight from the stream so the Razorpay signature is checked against the exact bytes. */
async function readBody(req: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  const streamed = Buffer.concat(chunks).toString('utf8');
  if (streamed) return streamed;
  // Fallback: a platform helper may already have read the body (parsed JSON, string or buffer).
  const pre = (req as IncomingMessage & { body?: unknown }).body;
  if (typeof pre === 'string') return pre;
  if (Buffer.isBuffer(pre)) return pre.toString('utf8');
  if (pre && typeof pre === 'object') return JSON.stringify(pre);
  return '';
}

export function netlifyToVercel(handler: NetlifyLikeHandler) {
  return async function vercelFunction(req: IncomingMessage, res: ServerResponse): Promise<void> {
    try {
      const body = await readBody(req);
      const url = new URL(req.url || '/', 'https://functions.local');
      const headers: Record<string, string> = {};
      for (const [key, value] of Object.entries(req.headers)) {
        if (value !== undefined) headers[key.toLowerCase()] = Array.isArray(value) ? value.join(', ') : value;
      }
      const query: Record<string, string> = {};
      url.searchParams.forEach((value, key) => { query[key] = value; });

      const event = {
        httpMethod: req.method || 'GET',
        path: url.pathname,
        rawUrl: url.toString(),
        rawQuery: url.search.slice(1),
        headers,
        multiValueHeaders: {},
        queryStringParameters: Object.keys(query).length ? query : null,
        body: body || null,
        isBase64Encoded: false,
      };

      const out = await handler(event, {});
      res.statusCode = out?.statusCode ?? 200;
      for (const [key, value] of Object.entries<string>(out?.headers ?? {})) res.setHeader(key, value);
      const payload: string = out?.body ?? '';
      res.end(out?.isBase64Encoded ? Buffer.from(payload, 'base64') : payload);
    } catch (err) {
      console.error('function failed', err);
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Server error.' }));
    }
  };
}
