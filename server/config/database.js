import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const serverDirectory = fileURLToPath(new URL('../', import.meta.url));
const dataDirectory = join(serverDirectory, 'data');
const databasePath = process.env.DB_PATH ?? join(dataDirectory, 'arcade.sqlite');

export function createDatabase() {
  mkdirSync(dataDirectory, { recursive: true });

  const database = new DatabaseSync(databasePath);
  database.exec(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS marketplace_items (
      id INTEGER PRIMARY KEY,
      title TEXT NOT NULL,
      creator TEXT NOT NULL,
      kind TEXT NOT NULL CHECK (kind IN ('game', 'nft')),
      category TEXT NOT NULL,
      price REAL NOT NULL CHECK (price >= 0),
      unit TEXT NOT NULL CHECK (unit IN ('USD', 'ETH')),
      rating TEXT,
      image TEXT NOT NULL,
      badge TEXT,
      color TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS market_assets (
      symbol TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      price REAL NOT NULL CHECK (price > 0),
      change_pct REAL NOT NULL,
      volume TEXT NOT NULL,
      color TEXT NOT NULL,
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS staking_pools (
      symbol TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      apy REAL NOT NULL CHECK (apy >= 0),
      term TEXT NOT NULL,
      color TEXT NOT NULL,
      available REAL NOT NULL CHECK (available >= 0),
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS demo_trades (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      side TEXT NOT NULL CHECK (side IN ('buy', 'sell')),
      symbol TEXT NOT NULL,
      amount REAL NOT NULL CHECK (amount > 0),
      unit_price REAL NOT NULL,
      total REAL NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS demo_stakes (
      client_id TEXT NOT NULL,
      symbol TEXT NOT NULL,
      amount REAL NOT NULL CHECK (amount >= 0),
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (client_id, symbol)
    );
  `);

  seedDatabase(database);
  return database;
}

function seedDatabase(database) {
  const items = [
    [1, 'Eclipse Protocol', 'NOVA Interactive', 'game', 'Action', 24.99, 'USD', '4.9', 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=900&q=85', 'BEST SELLER', 'violet'],
    [2, 'Mythos: The Wilds', 'Wildflower Studio', 'game', 'Adventure', 19.5, 'USD', '4.8', 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=900&q=85', 'NEW', 'blue'],
    [3, 'Voidwalker #084', 'Void Collective', 'nft', 'Avatars', 0.18, 'ETH', null, 'https://images.unsplash.com/photo-1618005198919-d3d4b5a92ead?auto=format&fit=crop&w=900&q=85', 'RARE', 'pink'],
    [4, 'Velocity Zero', 'Overdrive Labs', 'game', 'Racing', 14, 'USD', '4.7', 'https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?auto=format&fit=crop&w=900&q=85', null, 'orange'],
    [5, 'Neon Ronin — Katana', 'Yuki Digital', 'nft', 'Items', 0.07, 'ETH', null, 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=900&q=85', 'LIMITED', 'green'],
    [9, 'Chromatic Drift #031', 'Afterimage', 'nft', 'Art', 0.09, 'ETH', null, 'https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=900&q=85', '1 OF 1', 'violet'],
    [6, 'Ironhaven Tactics', 'Northstar Games', 'game', 'Strategy', 17.99, 'USD', '4.6', 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=900&q=85', null, 'blue'],
    [7, 'Dream Eater #212', 'Sleepyhead Studio', 'nft', 'Avatars', 0.12, 'ETH', null, 'https://images.unsplash.com/photo-1634986666676-ec8fd927c23d?auto=format&fit=crop&w=900&q=85', null, 'violet'],
    [8, 'Starfall: First Light', 'Orbit Foundry', 'game', 'RPG', 29.99, 'USD', '4.9', 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=900&q=85', 'TOP RATED', 'pink'],
  ];
  const insertItem = database.prepare(`
    INSERT OR IGNORE INTO marketplace_items
    (id, title, creator, kind, category, price, unit, rating, image, badge, color)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  for (const item of items) insertItem.run(...item);

  const markets = [
    ['ETH', 'Ethereum', 3248.72, 2.16, '$18.6M', 'blue', 1],
    ['SOL', 'Solana', 148.36, -1.32, '$8.2M', 'violet', 2],
    ['USDC', 'USD Coin', 1, 0.02, '$6.1M', 'sky', 3],
  ];
  const insertMarket = database.prepare(`
    INSERT OR IGNORE INTO market_assets (symbol, name, price, change_pct, volume, color, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  for (const market of markets) insertMarket.run(...market);

  const pools = [
    ['ETH', 'Ethereum', 4.2, 'Flexible', 'blue', 2.45, 1],
    ['USDC', 'USD Coin', 6.8, '30 days', 'sky', 1250, 2],
  ];
  const insertPool = database.prepare(`
    INSERT OR IGNORE INTO staking_pools (symbol, name, apy, term, color, available, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  for (const pool of pools) insertPool.run(...pool);
}
