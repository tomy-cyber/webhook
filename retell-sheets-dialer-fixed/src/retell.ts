import axios from 'axios';
const RETELL_API = 'https://api.retellai.com/v2';

export async function createPhoneCall(params: {
  agentId: string;
  to: string;
  from: string;
  metadata?: Record<string, any>;
  webhookUrl: string;
}) {
  const res = await axios.post(
    `${RETELL_API}/create-phone-call`,
    {
      agent_id: params.agentId,
      phone_number: params.to,
      from_number: params.from,
      voicemail_detection: true,
      record: true,
      metadata: params.metadata ?? {},
      webhook_url: params.webhookUrl
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.RETELL_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 30000
    }
  );
  return res.data;
}
