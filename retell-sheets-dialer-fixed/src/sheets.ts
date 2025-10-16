import { google } from 'googleapis';
import { JWT } from 'google-auth-library';

const LEADS_SPREADSHEET_ID = process.env.LEADS_SPREADSHEET_ID!;
const RESULTS_SPREADSHEET_ID = process.env.RESULTS_SPREADSHEET_ID!;
const LEADS_SHEET = process.env.LEADS_SHEET || 'Leads';
const RESULTS_SHEET = process.env.RESULTS_SHEET || 'Results';

function getClient() {
  const email = process.env.GOOGLE_CLIENT_EMAIL!;
  let key = process.env.GOOGLE_PRIVATE_KEY!;
  key = key.replace(/\\n/g, '\n');
  const auth = new JWT({
    email,
    key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets']
  });
  return google.sheets({ version: 'v4', auth });
}

export type LeadRow = {
  rowNumber: number;
  PhoneNumber: string;
  ClientName?: string;
  ClientEmail?: string;
  called?: string;
};

function parseTable(values: any[][]): { headers: string[], rows: any[][] } {
  const headers = (values?.[0] || []).map(String);
  const rows = (values || []).slice(1);
  return { headers, rows };
}

// always quote sheet names for A1 notation
const quote = (s: string) => `'${(s || '').replace(/'/g, "''")}'`;

export async function fetchNewLeads(limit = 200): Promise<LeadRow[]> {
  const sheets = getClient();
  const range = `${quote(LEADS_SHEET)}!A:Z`;
  const res = await sheets.spreadsheets.values.get({ spreadsheetId: LEADS_SPREADSHEET_ID, range });
  const { headers, rows } = parseTable(res.data.values || []);
  const idx = (h: string) => headers.indexOf(h);
  const out: LeadRow[] = [];
  rows.forEach((r, i) => {
    const rowNumber = i + 2;
    const status = String(r[idx('called')] || '').toLowerCase();
    if (status === 'not-called' || status === '') {
      out.push({
        rowNumber,
        PhoneNumber: String(r[idx('PhoneNumber')] || ''),
        ClientName: String(r[idx('Client Name')] || r[idx('Client_Name')] || ''),
        ClientEmail: String(r[idx('Client Email')] || r[idx('Client_Email')] || ''),
        called: status || 'not-called'
      });
    }
  });
  return out.slice(0, limit);
}

export async function updateLeadStatus(rowNumber: number, newStatus: string, note: string = '') {
  const sheets = getClient();
  const rowRange = `${quote(LEADS_SHEET)}!A${rowNumber}:Z${rowNumber}`;
  const hdrRes = await sheets.spreadsheets.values.get({ spreadsheetId: LEADS_SPREADSHEET_ID, range: `${quote(LEADS_SHEET)}!A1:Z1` });
  const headers = (hdrRes.data.values?.[0] || []).map(String);
  const idx = (h: string) => headers.indexOf(h);

  const rowRes = await sheets.spreadsheets.values.get({ spreadsheetId: LEADS_SPREADSHEET_ID, range: rowRange });
  const rowVals = rowRes.data.values?.[0] || [];
  const row = [...rowVals];
  const set = (h: string, v: any) => { const i = idx(h); if (i >= 0) row[i] = v ?? ''; };

  set('called', newStatus);
  if (idx('notes') >= 0) set('notes', note);
  if (idx('updated_at') >= 0) set('updated_at', new Date().toISOString());

  await sheets.spreadsheets.values.update({
    spreadsheetId: LEADS_SPREADSHEET_ID,
    range: rowRange,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: [row] }
  });
}

export async function appendResultRow(values: any[]) {
  const sheets = getClient();
  const range = `${quote(RESULTS_SHEET)}!A:Z`;
  await sheets.spreadsheets.values.append({
    spreadsheetId: RESULTS_SPREADSHEET_ID,
    range,
    valueInputOption: 'USER_ENTERED',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: [values] }
  });
}
