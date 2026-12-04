// Vercel entry for netlify/functions/create-razorpay-order.ts. The function code is unchanged; see vercel/adapter.ts.
import { netlifyToVercel } from '../vercel/adapter';
import { handler } from '../netlify/functions/create-razorpay-order';

// Read the body raw (not parsed by the platform).
export const config = { api: { bodyParser: false } };

export default netlifyToVercel(handler);
