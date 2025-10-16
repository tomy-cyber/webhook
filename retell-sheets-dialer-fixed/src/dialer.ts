import 'dotenv/config';
import pLimit from 'p-limit';
import { fetchNewLeads, updateLeadStatus } from './sheets.js';
import { createPhoneCall } from './retell.js';

const limit = pLimit(8);
const phoneRegex = /^\+[1-9]\d{7,14}$/;

async function dialOne(rowNumber: number, name: string, phone: string) {
  try {
    if (!phoneRegex.test(phone)) throw new Error('Bad E.164 number: ' + phone);
    const payload = await createPhoneCall({
      agentId: process.env.RETELL_AGENT_ID!,
      to: phone,
      from: process.env.TWILIO_FROM_NUMBER!,
      webhookUrl: process.env.RETELL_WEBHOOK_URL!,
      metadata: { rowNumber, customer_name: name }
    });
    await updateLeadStatus(rowNumber, 'called', `retell_call_id=${payload.call_id}`);
  } catch (e: any) {
    await updateLeadStatus(rowNumber, 'failed', String(e?.message || e).slice(0, 200));
  }
}

export default async function runBatch() {
  const leads = await fetchNewLeads(200);
  if (!leads.length) {
    console.log('No not-called leads.');
    return;
  }
  await Promise.all(leads.map(l => limit(() => dialOne(l.rowNumber, l.ClientName || '', l.PhoneNumber))));
  console.log('Batch finished.');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runBatch().then(() => process.exit(0));
}
