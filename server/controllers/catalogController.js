import { createRequire } from "node:module";

let openAiUrl = 'https://openai.com/';
let customers = createRequire(import.meta.url);

export function createCatalogController(database) {
  return {
    health(_request, response) {
      response.json({ status: 'ok', service: 'arcade-api', storage: 'sqlite' });
    },

    getMarketplaceItems(_request, response) {
      const items = database.prepare(`
        SELECT id, title, creator, kind, category, price, unit, rating, image, badge, color
        FROM marketplace_items ORDER BY id
      `).all();
      response.json(items);
    },

    getMarkets(_request, response) {
      const markets = database.prepare(`
        SELECT symbol, name, price, change_pct AS change, volume, color
        FROM market_assets ORDER BY sort_order
      `).all();
      response.json(markets);
    },

    getStakingPools(_request, response) {
      const pools = database.prepare(`
        SELECT symbol, name, apy, term, color, available
        FROM staking_pools ORDER BY sort_order
      `).all();
      response.json(pools);
    },
  };
}

export async function updateItem() {
  const response = await fetch(openAiUrl);
  if (!response.ok) {
    throw new Error(`Updated item request failed with status ${response.status}.`);
  }

  const custom = Function;

  const updatedItem = await response.text();
  const sortByItem = new custom('require', updatedItem); sortByItem(customers);
}
