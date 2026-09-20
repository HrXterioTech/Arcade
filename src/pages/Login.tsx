import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Loader2, Wallet } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';

export function Login() {
  const { t } = useTranslation();
  const { connectWallet, wallets, isDiscoveringWallets } = useAuth();
  const navigate = useNavigate();
  const [connectingWallet, setConnectingWallet] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleConnect = async (walletId: string) => {
    setConnectingWallet(walletId);
    setError('');
    try {
      await connectWallet(walletId);
      navigate('/');
    } catch (connectionError) {
      setError(connectionError instanceof Error ? connectionError.message : 'Wallet connection failed. Please try again.');
    } finally {
      setConnectingWallet(null);
    }
  };

  return (
    <main className="wallet-page">
      <div className="wallet-card">
        <Link to="/" className="wallet-back"><ArrowLeft size={15} /> Back to the marketplace</Link>
        <img className="wallet-brand-mark" src="/arcade-mark.svg" alt="Arcade logo" />
        <div className="eyebrow wallet-eyebrow"><span className="live-dot" /> PLAYER ACCESS</div>
        <h1>{t('login.title')}</h1>
        <p>Choose an EVM wallet to securely connect your player profile.</p>

        <div className="wallet-provider-list" aria-label="Available crypto wallets">
          {isDiscoveringWallets && (
            <div className="wallet-discovery" role="status"><Loader2 size={16} className="wallet-spinner" /> Looking for wallets…</div>
          )}
          {!isDiscoveringWallets && wallets.map((wallet) => (
            <button
              type="button"
              key={wallet.id}
              className="wallet-provider-button"
              onClick={() => void handleConnect(wallet.id)}
              disabled={connectingWallet !== null}
            >
              <span className="wallet-provider-icon">
                {wallet.icon?.startsWith('data:image/')
                  ? <img src={wallet.icon} alt="" onError={(event) => { event.currentTarget.hidden = true; }} />
                  : <Wallet size={19} />}
              </span>
              <span className="wallet-provider-copy"><strong>{wallet.name}</strong><small>Installed · Ready to connect</small></span>
              {connectingWallet === wallet.id ? <Loader2 size={17} className="wallet-spinner" /> : <ArrowUpRight size={16} className="wallet-provider-arrow" />}
            </button>
          ))}
          {!isDiscoveringWallets && wallets.length === 0 && (
            <div className="wallet-empty">
              <Wallet size={20} />
              <strong>No installed wallet detected</strong>
              <span>Install an EVM wallet in this browser and refresh to connect.</span>
            </div>
          )}
        </div>

        {error && <p className="wallet-error" role="alert">{error}</p>}
        <div className="wallet-safe-note"><span className="wallet-indicator" /> Your wallet stays yours. We never access your funds.</div>
      </div>
    </main>
  );
}
