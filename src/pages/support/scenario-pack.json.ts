import pack from '../../data/support.json';
import { AGENDA } from '../../lib/contact';

export function GET() {
  return new Response(JSON.stringify({...pack, contact:{...pack.contact, bookingUrl:AGENDA}}, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
