import { useEffect, useState } from 'react';
import { ArrowDownToLine, ArrowUpRight, Coins, Info, LockKeyhole, ShieldCheck, Sparkles, TimerReset, Wallet } from 'lucide-react';
import { apiRequest } from '../lib/api';

type Pool = {
  symbol: string;
  name: string;
  apy: number;
  term: string;
  color: string;
  available: number;
};

function getDemoClientId() {
  const storageKey = 'arcade-demo-client-id';
  const existingId = window.localStorage.getItem(storageKey);
  if (existingId) return existingId;

  const clientId = window.crypto.randomUUID();
  window.localStorage.setItem(storageKey, clientId);
  return clientId;
}

export function Staking() {
  const [clientId] = useState(getDemoClientId);
  const [pools, setPools] = useState<Pool[]>([]);
  const [selectedSymbol, setSelectedSymbol] = useState('ETH');
  const [amount, setAmount] = useState('');
  const [staked, setStaked] = useState<Record<string, number>>({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<Pool[]>('/api/staking/pools'),
      apiRequest<Record<string, number>>(`/api/staking/positions/${encodeURIComponent(clientId)}`),
    ])
      .then(([availablePools, positions]) => {
        if (!active) return;
        setPools(availablePools);
        setStaked(positions);
      })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Could not load staking data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [clientId]);

  const pool = pools.find((item) => item.symbol === selectedSymbol) ?? pools[0];
  if (!pool) {
    return (
      <main className="finance-page">
        <div className="empty-state" role={loadError ? 'alert' : 'status'}>
          {loadError ? `Staking data unavailable: ${loadError}` : loading ? 'Loading staking pools...' : 'No staking pools are currently available.'}
        </div>
      </main>
    );
  }

  const parsedAmount = Number(amount);
  const currentStaked = staked[selectedSymbol] ?? 0;
  const availableBalance = Math.max(0, pool.available - currentStaked);
  const validAmount = Number.isFinite(parsedAmount) && parsedAmount > 0 && parsedAmount <= availableBalance;
  const dailyEstimate = (currentStaked * pool.apy) / 100 / 365;

  const addStake = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validAmount) {
      setMessage(`Enter an amount above zero, up to ${availableBalance} ${pool.symbol}.`);
      return;
    }
    setSubmitting(true);
    try {
      const position = await apiRequest<{ symbol: string; amount: number }>('/api/staking/positions', {
        method: 'POST',
        body: JSON.stringify({ clientId, symbol: selectedSymbol, amount: parsedAmount }),
      });
      setStaked((current) => ({ ...current, [position.symbol]: position.amount }));
      setMessage(`Demo stake added: ${parsedAmount} ${pool.symbol}. No tokens were transferred or locked.`);
      setAmount('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not save the demo stake.');
    } finally {
      setSubmitting(false);
    }
  };

  const unstake = async () => {
    if (currentStaked <= 0) return;
    setSubmitting(true);
    try {
      await apiRequest<{ ok: boolean }>(`/api/staking/positions/${encodeURIComponent(clientId)}/${encodeURIComponent(selectedSymbol)}`, {
        method: 'DELETE',
      });
      setStaked((current) => ({ ...current, [selectedSymbol]: 0 }));
      setMessage(`Demo ${pool.symbol} stake removed. No wallet transaction was made.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not remove the demo stake.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="finance-page staking-page">
      <section className="finance-heading">
        <div>
          <div className="eyebrow"><span className="live-dot" /> ARCADE REWARDS</div>
          <h1>Put your tokens <span>to play.</span></h1>
          <p>Explore sample staking pools and preview how rewards could add up.</p>
        </div>
        <div className="demo-notice"><Info size={15} /><span><strong>Demo mode</strong> · No real staking or rewards</span></div>
      </section>

      <div className="demo-banner"><ShieldCheck size={16} /><span>Simulated staking preview. Nothing is deposited, locked, or sent to a smart contract.</span></div>
      {loadError && <p className="order-notice" role="alert">Staking data refresh failed: {loadError}</p>}

      <section className="staking-stats" aria-label="Staking overview">
        <div className="staking-stat-card"><span className="stat-icon mint"><Coins size={17} /></span><div><small>YOUR DEMO STAKE · {pool.symbol}</small><strong>{currentStaked.toLocaleString('en-US', { maximumFractionDigits: 4 })} <span>{pool.symbol}</span></strong></div></div>
        <div className="staking-stat-card"><span className="stat-icon purple"><Sparkles size={17} /></span><div><small>EST. DAILY REWARDS</small><strong>{dailyEstimate.toFixed(5)} <span>{pool.symbol}</span></strong></div></div>
        <div className="staking-stat-card"><span className="stat-icon blue"><TimerReset size={17} /></span><div><small>ACTIVE POOLS</small><strong>{String(pools.length).padStart(2, '0')} <span>sample pools</span></strong></div></div>
      </section>

      <section className="staking-content">
        <div className="pools-panel">
          <div className="panel-title-row"><div><h2>Choose a pool</h2><p>Illustrative rates for this product demo</p></div><span className="sample-tag">SAMPLE</span></div>
          <div className="pool-list">
            {pools.map((item) => (
              <button type="button" aria-pressed={selectedSymbol === item.symbol} className={`pool-row ${selectedSymbol === item.symbol ? 'pool-row-selected' : ''}`} key={item.symbol} onClick={() => { setSelectedSymbol(item.symbol); setMessage(''); }}>
                <span className={`coin-avatar ${item.color}`}>{item.symbol.slice(0, 1)}</span>
                <span className="pool-asset"><strong>{item.symbol}</strong><small>{item.name}</small></span>
                <span className="pool-term"><strong>{item.term}</strong><small>Lock period</small></span>
                <span className="pool-apy"><strong>{item.apy.toFixed(1)}%</strong><small>Sample APY</small></span>
                <span className="pool-chevron"><ArrowUpRight size={15} /></span>
              </button>
            ))}
          </div>
          <div className="pool-details">
            <div className="pool-detail-heading"><div className={`coin-avatar ${pool.color}`}>{pool.symbol.slice(0, 1)}</div><div><strong>{pool.name} pool</strong><small>{pool.term} · Demo pool</small></div><span className="apy-highlight">{pool.apy.toFixed(1)}% APY</span></div>
            <div className="pool-facts">
              <div><span>Sample rate</span><strong>{pool.apy.toFixed(1)}% APY</strong></div>
              <div><span>Estimated daily rewards</span><strong>{dailyEstimate.toFixed(5)} {pool.symbol}</strong></div>
              <div><span>Demo wallet balance</span><strong>{Math.max(0, pool.available - currentStaked).toLocaleString('en-US', { maximumFractionDigits: 4 })} {pool.symbol}</strong></div>
            </div>
            <div className="pool-security"><LockKeyhole size={14} /><span>Preview only · No actual smart contract or token lock</span></div>
          </div>
        </div>

        <aside className="stake-action-panel">
          <div className="panel-title-row"><div><h2>Stake {pool.symbol}</h2><p>Add to your simulated position</p></div><Wallet size={17} className="panel-muted-icon" /></div>
          <form onSubmit={addStake}>
            <label htmlFor="stake-amount" className="order-label">Amount to stake</label>
            <div className="amount-input"><input id="stake-amount" type="number" min="0" max={availableBalance} step="any" inputMode="decimal" placeholder="0.00" value={amount} onChange={(event) => { setAmount(event.target.value); setMessage(''); }} /><span>{pool.symbol}</span></div>
            <div className="amount-helper"><span>Available demo balance</span><span>{availableBalance.toLocaleString('en-US', { maximumFractionDigits: 4 })} {pool.symbol} <button type="button" onClick={() => { setAmount(String(availableBalance)); setMessage(''); }}>MAX</button></span></div>
            <div className="order-summary"><span>Est. yearly rewards</span><strong>{(validAmount ? (parsedAmount * pool.apy) / 100 : 0).toFixed(4)} {pool.symbol}</strong></div>
            <button type="submit" className="order-submit" disabled={submitting}><ArrowDownToLine size={15} /> {submitting ? 'Saving...' : 'Preview stake'}</button>
            {message && <p className="order-notice" role="status">{message}</p>}
          </form>
          {currentStaked > 0 && <div className="active-position"><div><span>YOUR DEMO POSITION</span><strong>{currentStaked.toLocaleString('en-US', { maximumFractionDigits: 4 })} {pool.symbol}</strong></div><button type="button" onClick={unstake} disabled={submitting}>Remove demo stake</button></div>}
          <div className="order-disclaimer"><Info size={13} /> Estimates are examples, not promised returns.</div>
        </aside>
      </section>
    </main>
  );
}
