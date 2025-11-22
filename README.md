# IQ Option Backend

Backend em Node.js + Express + Python Worker para conectar o painel (frontend em Vercel) à IQ Option.

## Como rodar
```
npm install
cp .env.example .env
npm run dev
```

## Endpoints
- GET /api/health
- POST /api/start-session
- POST /api/trade
- GET /api/events

## Segurança
O frontend deve enviar:
x-api-key: SUA_API_KEY
