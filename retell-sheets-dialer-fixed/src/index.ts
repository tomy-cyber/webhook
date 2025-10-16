import 'dotenv/config';
import express from 'express';
import { retellWebhook } from './webhooks/retell.js';

const app = express();
app.use(express.json({ limit: '2mb' }));

app.get('/health', (_, res) => res.json({ ok: true }));
app.post('/retell/webhook', retellWebhook);

const port = Number(process.env.PORT || 3000);
app.listen(port, () => console.log(`Server listening on :${port}`));
