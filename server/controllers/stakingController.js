export function createStakingController(database) {
  return {
    getPositions(request, response) {
      const positions = database.prepare(`
        SELECT symbol, amount FROM demo_stakes WHERE client_id = ?
      `).all(request.params.clientId);
      response.json(Object.fromEntries(positions.map((position) => [position.symbol, position.amount])));
    },

    addPosition(request, response) {
      const { clientId, symbol, amount } = request.body ?? {};
      if (typeof clientId !== 'string' || clientId.length < 8 || clientId.length > 80
          || typeof symbol !== 'string' || typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
        response.status(400).json({ error: 'Provide a valid demo client, pool symbol, and positive amount.' });
        return;
      }

      const pool = database.prepare('SELECT available FROM staking_pools WHERE symbol = ?').get(symbol);
      if (!pool) {
        response.status(404).json({ error: 'That staking pool is not available.' });
        return;
      }

      const current = database.prepare(`
        SELECT amount FROM demo_stakes WHERE client_id = ? AND symbol = ?
      `).get(clientId, symbol)?.amount ?? 0;
      if (amount + current > pool.available) {
        response.status(400).json({ error: `Amount exceeds the available demo balance of ${pool.available - current} ${symbol}.` });
        return;
      }

      const total = current + amount;
      database.prepare(`
        INSERT INTO demo_stakes (client_id, symbol, amount)
        VALUES (?, ?, ?)
        ON CONFLICT(client_id, symbol) DO UPDATE SET
          amount = excluded.amount,
          updated_at = CURRENT_TIMESTAMP
      `).run(clientId, symbol, total);

      response.status(201).json({ symbol, amount: total });
    },

    removePosition(request, response) {
      const { clientId, symbol } = request.params;
      database.prepare('DELETE FROM demo_stakes WHERE client_id = ? AND symbol = ?').run(clientId, symbol);
      response.json({ ok: true });
    },
  };
}
