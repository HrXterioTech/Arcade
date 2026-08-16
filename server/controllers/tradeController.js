export function createTradeController(database) {
  return {
    createDemoTrade(request, response) {
      const { side, symbol, amount } = request.body ?? {};
      if (!['buy', 'sell'].includes(side) || typeof symbol !== 'string' || typeof amount !== 'number'
          || !Number.isFinite(amount) || amount <= 0 || amount > 1250) {
        response.status(400).json({ error: 'Provide a valid trade side, asset symbol, and an amount between 0 and 1,250.' });
        return;
      }

      const market = database.prepare('SELECT price FROM market_assets WHERE symbol = ?').get(symbol);
      if (!market) {
        response.status(404).json({ error: 'That market is not available.' });
        return;
      }

      const total = amount * market.price;
      const result = database.prepare(`
        INSERT INTO demo_trades (side, symbol, amount, unit_price, total)
        VALUES (?, ?, ?, ?, ?)
      `).run(side, symbol, amount, market.price, total);

      response.status(201).json({
        id: Number(result.lastInsertRowid),
        side,
        symbol,
        amount,
        price: market.price,
        total,
        mode: 'demo',
      });
    },
  };
}
