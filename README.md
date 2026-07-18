# Arcade

Arcade is a game and NFT marketplace demo with simulated trading and staking. Wallet connections are browser-only; the demo backend does not authenticate wallets or move funds.

## Requirements

- Node.js 22.5 or newer
- npm

## Run locally

Install the root-level dependencies and start the frontend and API together:

```bash
npm install
npm start
```

Open the Vite URL printed in the terminal (by default, `http://127.0.0.1:5173`). The Express API runs on port `3001`, and Vite proxies `/api` requests to it. Press Ctrl+C to stop both processes.

The backend uses Node's built-in SQLite module. Node may print an experimental-feature warning for `node:sqlite`. The local database is created at `server/data/arcade.sqlite` and is ignored by Git.

## Backend structure

- `server/index.js` starts the API and handles shutdown.
- `server/app.js` configures Express middleware and mounts API routes.
- `server/config/database.js` initializes SQLite schema and demo seed data.
- `server/routes/` maps API paths to controllers.
- `server/controllers/` contains catalog, trading, and staking handlers.
- `server/middleware/` handles API errors and unknown routes.

## API

- `GET /api/health` — API and database status
- `GET /api/marketplace` — game and NFT listings
- `GET /api/markets` — sample market prices
- `POST /api/demo/trades` — record a simulated order
- `GET /api/staking/pools` — sample staking pools
- `GET /api/staking/positions/:clientId` — read a browser's demo positions
- `POST /api/staking/positions` — add to a simulated position
- `DELETE /api/staking/positions/:clientId/:symbol` — remove a simulated position

Trading and staking endpoints are for local demo data only. They are not connected to a blockchain, real wallet balances, or real funds.

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```
