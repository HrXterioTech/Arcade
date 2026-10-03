import { useEffect, useMemo, useState } from 'react';
import { Activity, ArrowDownLeft, ArrowUpRight, BarChart3, ChevronDown, Clock3, Info, RefreshCw, Search, ShieldCheck, TrendingUp } from 'lucide-react';
import { apiRequest } from '../lib/api';

type ChartRange = '1H' | '24H' | '7D' | '1M';

type Market = {
  symbol: string;
  name: string;
  price: number;
  change: number;
  volume: string;
  color: string;
};

type RecentOrder = {
  id: number;
  side: 'buy' | 'sell';
  symbol: string;
  amount: number;
  total: number;
  createdAt: string;
};

const demoBalance = 1250;
const chartPointsByRange: Record<ChartRange, string> = {
  '1H': '0,107 20,111 38,99 55,104 72,88 89,94 108,81 126,87 143,69 160,73 179,58 196,66 215,53 232,55 250,42 267,49 285,37 302,44 321,25 339,31 356,19 375,24 400,12',
  '24H': '0,130 20,119 38,124 55,101 72,109 89,92 108,99 126,74 143,86 160,66 179,78 196,54 215,61 232,46 250,57 267,36 285,43 302,27 321,38 339,17 356,26 375,10 400,16',
  '7D': '0,125 20,112 38,119 55,93 72,101 89,107 108,83 126,89 143,73 160,81 179,68 196,71 215,48 232,58 250,43 267,51 285,31 302,41 321,34 339,22 356,31 375,15 400,20',
  '1M': '0,135 20,128 38,112 55,118 72,104 89,111 108,93 126,101 143,83 160,90 179,77 196,59 215,68 232,53 250,62 267,42 285,49 302,34 321,40 339,24 356,33 375,18 400,11',
};
const chartLabelsByRange: Record<ChartRange, [string, string, string, string, string]> = {
  '1H': ['-60m', '-45m', '-30m', '-15m', 'Now'],
  '24H': ['00:00', '06:00', '12:00', '18:00', 'Now'],
  '7D': ['Mon', 'Tue', 'Wed', 'Thu', 'Now'],
  '1M': ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Now'],
};
const depthLevels = [
  { bid: 8.42, ask: 6.15 },
  { bid: 6.78, ask: 4.93 },
  { bid: 4.15, ask: 3.28 },
  { bid: 2.76, ask: 2.05 },
  { bid: 1.42, ask: 1.18 },
];

function formatPrice(price: number) {
  return price < 2 ? `$${price.toFixed(3)}` : `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function Trading() {
  const [markets, setMarkets] = useState<Market[]>([]);
  const [selectedSymbol, setSelectedSymbol] = useState('ETH');
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const [amount, setAmount] = useState('');
  const [notice, setNotice] = useState('');
  const [filter, setFilter] = useState('');
  const [chartRange, setChartRange] = useState<ChartRange>('24H');
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([]);
  const [quoteCurrency, setQuoteCurrency] = useState('USD');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest<Market[]>('/api/markets')
      .then((items) => {
        if (active) setMarkets(items);
      })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Could not load market data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const market = markets.find((item) => item.symbol === selectedSymbol) ?? markets[0];
  const visibleMarkets = useMemo(
    () => markets.filter((item) => `${item.symbol} ${item.name}`.toLowerCase().includes(filter.toLowerCase())),
    [filter, markets],
  );

  if (!market) {
    return (
      <main className="finance-page">
        <div className="empty-state" role={loadError ? 'alert' : 'status'}>
          {loadError ? `Market data unavailable: ${loadError}` : loading ? 'Loading market data...' : 'No markets are currently available.'}
        </div>
      </main>
    );
  }

  const parsedAmount = Number(amount);
  const isAmountValid = Number.isFinite(parsedAmount) && parsedAmount > 0;
  const estimatedTotal = isAmountValid ? parsedAmount * market.price : 0;
  const depthRows = depthLevels.map((level, index) => {
    const offset = (depthLevels.length - index) * 0.0007;
    return {
      bidPrice: market.price * (1 - offset),
      bidSize: level.bid,
      askPrice: market.price * (1 + offset),
      askSize: level.ask,
    };
  });
  const maxDepth = Math.max(...depthLevels.flatMap((level) => [level.bid, level.ask]));
  const spreadPercent = (depthRows[depthRows.length - 1].askPrice - depthRows[depthRows.length - 1].bidPrice) / market.price * 100;

  const submitOrder = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isAmountValid) {
      setNotice('Enter an amount greater than zero to preview this demo order.');
      return;
    }
    setSubmitting(true);
    try {
      const order = await apiRequest<{ id: number; total: number }>('/api/demo/trades', {
        method: 'POST',
        body: JSON.stringify({ side, symbol: market.symbol, amount: parsedAmount }),
      });
      setRecentOrders((current) => [{
        id: order.id,
        side,
        symbol: market.symbol,
        amount: parsedAmount,
        total: order.total,
        createdAt: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      }, ...current].slice(0, 5));
      setNotice(`Demo ${side} order recorded: ${parsedAmount} ${market.symbol} · $${order.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}. No real trade was placed.`);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not record the demo order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="finance-page">
      <section className="finance-heading">
        <div>
          <div className="eyebrow"><span className="live-dot" /> ARCADE EXCHANGE</div>
          <h1>Trade the <span>next big thing.</span></h1>
          <p>Explore game tokens and digital assets in one player-first market.</p>
        </div>
        <div className="demo-notice"><Info size={15} /><span><strong>Demo mode</strong> · Simulated prices and orders only</span></div>
      </section>

      <div className="demo-banner"><ShieldCheck size={16} /><span>This is a product preview. No real funds, trades, or wallet transactions are used.</span></div>
      {loadError && <p className="order-notice" role="alert">Market refresh failed: {loadError}</p>}

      <section className="trading-overview" aria-label="Market overview">
        <div className="overview-item"><span>MARKET SENTIMENT</span><strong className="sentiment-positive"><TrendingUp size={17} /> Bullish</strong><small>Based on sample market data</small></div>
        <div className="overview-item"><span>24H VOLUME</span><strong>$32.9M</strong><small className="positive-change">↑ 12.8% <span>vs. previous day</span></small></div>
        <div className="overview-item"><span>MARKETS</span><strong>{String(markets.length).padStart(2, '0')}</strong><small>Curated digital assets</small></div>
      </section>

      <section className="trading-layout">
        <div className="market-panel">
          <div className="panel-title-row">
            <div><h2>Markets</h2><p>Explore available pairs</p></div>
            <button type="button" className="icon-action" aria-label="Refresh market data" onClick={async () => {
              setLoading(true);
              setLoadError('');
              try {
                setMarkets(await apiRequest<Market[]>('/api/markets'));
              } catch (error) {
                setLoadError(error instanceof Error ? error.message : 'Could not refresh market data.');
              } finally {
                setLoading(false);
              }
            }}><RefreshCw size={15} /></button>
          </div>
          <label className="market-filter"><Search size={15} /><input value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Search tokens" /></label>
          <div className="market-list-heading"><span>ASSET</span><span>PRICE</span><span>24H</span></div>
          <div className="market-rows">
            {visibleMarkets.map((item) => (
              <button type="button" key={item.symbol} className={`market-row ${selectedSymbol === item.symbol ? 'market-row-selected' : ''}`} onClick={() => setSelectedSymbol(item.symbol)}>
                <span className={`coin-avatar ${item.color}`}>{item.symbol.slice(0, 1)}</span>
                <span className="market-asset"><strong>{item.symbol}</strong><small>{item.name}</small></span>
                <strong className="market-row-price">{formatPrice(item.price)}</strong>
                <span className={item.change >= 0 ? 'change-pill positive-change' : 'change-pill negative-change'}>{item.change > 0 ? '+' : ''}{item.change.toFixed(2)}%</span>
              </button>
            ))}
            {visibleMarkets.length === 0 && <p className="market-empty">No matching assets.</p>}
          </div>
          <div className="market-volume"><span>Selected market volume</span><strong>{market.volume}</strong></div>
        </div>

        <div className="chart-panel">
          <div className="chart-title-row">
            <div className="selected-asset">
              <span className={`coin-avatar ${market.color}`}>{market.symbol.slice(0, 1)}</span>
              <div><h2>{market.symbol}<span> / {quoteCurrency}</span></h2><small>{market.name}</small></div>
              <button type="button" className="pair-select" aria-label="Change quote currency" onClick={() => setQuoteCurrency((current) => current === 'USD' ? 'USDC' : 'USD')}><ChevronDown size={14} /></button>
            </div>
            <div className="chart-current-price"><strong>{formatPrice(market.price)}</strong><span className={market.change >= 0 ? 'positive-change' : 'negative-change'}>{market.change > 0 ? '+' : ''}{market.change.toFixed(2)}%</span></div>
          </div>
          <div className="chart-toolbar">
            <div><BarChart3 size={15} /><span>PRICE CHART</span></div>
            <div className="chart-range" role="group" aria-label="Sample chart range">
              {(['1H', '24H', '7D', '1M'] as const).map((range) => (
                <button type="button" key={range} aria-pressed={chartRange === range} className={chartRange === range ? 'range-selected' : ''} onClick={() => setChartRange(range)}>{range}</button>
              ))}
            </div>
          </div>
          <div className="chart-area" aria-label={`Illustrative ${chartRange} price chart`}>
            <div className="chart-y-labels"><span>{formatPrice(market.price * 1.04)}</span><span>{formatPrice(market.price * 1.02)}</span><span>{formatPrice(market.price * 0.98)}</span><span>{formatPrice(market.price * 0.96)}</span></div>
            <svg viewBox="0 0 400 150" preserveAspectRatio="none" role="img" aria-label="Sample upward price chart">
              <defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#a7f5d2" stopOpacity=".2" /><stop offset="100%" stopColor="#a7f5d2" stopOpacity="0" /></linearGradient></defs>
              <path d={`M ${chartPointsByRange[chartRange].split(' ').join(' L ')} L 400 150 L 0 150 Z`} fill="url(#chartFill)" />
              <polyline points={chartPointsByRange[chartRange]} fill="none" stroke="#a7f5d2" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            </svg>
            <div className="chart-x-labels">{chartLabelsByRange[chartRange].map((label) => <span key={label}>{label}</span>)}</div>
          </div>
          <div className="chart-summary">
            <div><span>24H HIGH</span><strong>{formatPrice(market.price * 1.04)}</strong></div>
            <div><span>24H LOW</span><strong>{formatPrice(market.price * 0.96)}</strong></div>
            <div><span>DEMO SPREAD</span><strong>{spreadPercent.toFixed(3)}%</strong></div>
          </div>
          <div className="chart-footnote"><Clock3 size={13} /> Illustrative {chartRange} chart · Sample data, not a live feed</div>
        </div>

        <aside className="order-panel">
          <div className="panel-title-row"><div><h2>Quick trade</h2><p>Preview a sample order</p></div></div>
          <div className="order-side-switch">
            <button type="button" className={side === 'buy' ? 'buy-selected' : ''} onClick={() => { setSide('buy'); setNotice(''); }}><ArrowDownLeft size={15} /> Buy</button>
            <button type="button" className={side === 'sell' ? 'sell-selected' : ''} onClick={() => { setSide('sell'); setNotice(''); }}><ArrowUpRight size={15} /> Sell</button>
          </div>
          <form onSubmit={submitOrder}>
            <label className="order-label" htmlFor="trade-amount">You {side}</label>
            <div className="amount-input"><input id="trade-amount" type="number" min="0" step="any" inputMode="decimal" placeholder="0.00" value={amount} onChange={(event) => { setAmount(event.target.value); setNotice(''); }} /><span>{market.symbol}</span></div>
            <div className="amount-helper"><span>Demo wallet balance</span><span>{demoBalance.toLocaleString('en-US')} {market.symbol}</span></div>
            <div className="trade-presets" role="group" aria-label="Set trade size from demo balance">
              {[25, 50, 75, 100].map((percentage) => (
                <button type="button" key={percentage} onClick={() => { setAmount(String(demoBalance * percentage / 100)); setNotice(''); }}>{percentage}%</button>
              ))}
            </div>
            <div className="order-summary"><span>Approx. total</span><strong>${estimatedTotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></div>
            <button type="submit" className={`order-submit ${side === 'sell' ? 'order-submit-sell' : ''}`} disabled={submitting}>{submitting ? 'Recording...' : side === 'buy' ? 'Preview buy' : 'Preview sell'} <ArrowUpRight size={15} /></button>
            {notice && <p className="order-notice" role="status">{notice}</p>}
          </form>
          <div className="order-disclaimer"><Info size={13} /> Preview only. This will not place a trade.</div>
        </aside>
      </section>

      <section className="trading-detail-grid" aria-label="Simulated market details">
        <div className="trading-detail-panel">
          <div className="panel-title-row">
            <div><h2>Order book</h2><p>{market.symbol} · Simulated depth</p></div>
            <span className="sample-tag">DEMO</span>
          </div>
          <div className="orderbook-heading"><span>BID SIZE</span><span>BID PRICE</span><span>ASK PRICE</span><span>ASK SIZE</span></div>
          <div className="orderbook-rows">
            {depthRows.map((row, index) => (
              <div className="orderbook-row" key={index}>
                <span className="book-depth bid-depth"><i style={{ width: `${row.bidSize / maxDepth * 100}%` }} />{row.bidSize.toFixed(2)}</span>
                <strong className="book-bid">{formatPrice(row.bidPrice)}</strong>
                <strong className="book-ask">{formatPrice(row.askPrice)}</strong>
                <span className="book-depth ask-depth"><i style={{ width: `${row.askSize / maxDepth * 100}%` }} />{row.askSize.toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="orderbook-mid"><span>Mid price</span><strong>{formatPrice(market.price)}</strong><span>Spread</span><strong>{spreadPercent.toFixed(3)}%</strong></div>
        </div>

        <div className="trading-detail-panel">
          <div className="panel-title-row">
            <div><h2>Recent activity</h2><p>Your demo orders in this session</p></div>
            <Activity size={16} className="panel-muted-icon" />
          </div>
          {recentOrders.length ? (
            <div className="recent-order-list">
              {recentOrders.map((order) => (
                <div className="recent-order-row" key={order.id}>
                  <span className={`recent-order-side ${order.side}`}>{order.side === 'buy' ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}</span>
                  <div className="recent-order-detail"><strong>{order.side.toUpperCase()} {order.symbol}</strong><small>{order.amount} {order.symbol} · {order.createdAt}</small></div>
                  <strong className="recent-order-total">${order.total.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                </div>
              ))}
            </div>
          ) : (
            <div className="activity-empty"><Clock3 size={18} /><span>Submit a demo order to see it here.</span></div>
          )}
        </div>
      </section>
    </main>
  );
}
