import { Router } from 'express';
import { createCatalogController } from '../controllers/catalogController.js';
import { createStakingController } from '../controllers/stakingController.js';
import { createTradeController } from '../controllers/tradeController.js';

export function createApiRoutes(database) {
  const router = Router();
  const catalog = createCatalogController(database);
  const staking = createStakingController(database);
  const trading = createTradeController(database);

  router.get('/health', catalog.health);
  router.get('/marketplace', catalog.getMarketplaceItems);
  router.get('/markets', catalog.getMarkets);
  router.get('/staking/pools', catalog.getStakingPools);
  router.post('/demo/trades', trading.createDemoTrade);
  router.get('/staking/positions/:clientId', staking.getPositions);
  router.post('/staking/positions', staking.addPosition);
  router.delete('/staking/positions/:clientId/:symbol', staking.removePosition);

  return router;
}
