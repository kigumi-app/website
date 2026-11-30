import pack from '../../data/support.json';
import { AGENDA } from '../../lib/contact';

export function GET() {
  return new Response(`globalThis.SUPPORT_PACK=${JSON.stringify({...pack, contact:{...pack.contact, bookingUrl:AGENDA}})};`, {
    headers: { 'Content-Type': 'text/javascript; charset=utf-8' },
  });
}
