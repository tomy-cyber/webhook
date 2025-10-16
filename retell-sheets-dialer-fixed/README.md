# Retell Sheets Dialer — Fixed Build

Includes:
- Auto-quoted Google Sheets tab names (spaces allowed; no quotes needed in env)
- `@types/node` and `google-auth-library`
- Node 20 LTS
- Render-ready `render.yaml`

## Deploy
1) Push to GitHub repo root.
2) Render → New Web Service.
3) Build: `pnpm install && pnpm run build`
4) Start: `node dist/index.js`
5) Env: copy `.env.template` (share sheets with service account).

## Run a batch
Render Shell:
```
pnpm dlx tsx src/dialer.ts
```
