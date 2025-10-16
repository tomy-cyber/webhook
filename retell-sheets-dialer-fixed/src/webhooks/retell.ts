import type { Request, Response } from 'express';
import { appendResultRow, updateLeadStatus } from '../sheets.js';

export async function retellWebhook(req: Request, res: Response) {
  try {
    const event = req.body || {};
    const call = (event.call || event) as any;

    const agentName: string = call.agent_name || '';
    const publicLogUrl: string = call.public_log_url || '';
    const transcript: string = call.transcript || '';
    const summary: string = call.call_analysis?.call_summary || '';
    const recordingUrl: string = call.recording_url || '';
    const disconnection: string = call.disconnection_reason || '';
    const toNumber: string = call.to_number || '';
    const clientName: string = call.retell_llm_dynamic_variables?.customer_name || '';
    const durationSec: number = Number(call.call_cost?.total_duration_seconds || 0);
    const callStatus: string = call.call_status || '';
    const rowNumber = Number(call.metadata?.rowNumber || call.retell_llm_dynamic_variables?.rowNumber || 0);

    await appendResultRow([
      agentName,
      publicLogUrl,
      transcript,
      summary,
      publicLogUrl,
      recordingUrl,
      disconnection || callStatus,
      toNumber,
      clientName,
      durationSec
    ]);

    if (rowNumber) {
      await updateLeadStatus(rowNumber, 'called');
    }

    res.sendStatus(200);
  } catch (e) {
    console.error('Webhook error', e);
    res.sendStatus(500);
  }
}
