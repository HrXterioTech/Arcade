import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export function Header() {
  const { isAuthenticated, account, activeWalletName } = useAuth();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const isMarketplace = location.pathname === '/marketplace';
  const isNftPage = isMarketplace && new URLSearchParams(location.search).get('type') === 'nfts';

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link to="/" className="brand" onClick={closeMenu} aria-label="Arcade home">
          <img className="brand-image" src="/arcade-mark.svg" alt="" />
          <span>arcade<span className="brand-dot">.</span></span>
        </Link>

        <button
          type="button"
          className="mobile-menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>

        <nav className={`main-nav ${menuOpen ? 'main-nav-open' : ''}`} aria-label="Main navigation">
          <Link to="/" onClick={closeMenu} className={location.pathname === '/' ? 'nav-link active' : 'nav-link'}>Discover</Link>
          <Link to="/marketplace" onClick={closeMenu} className={isMarketplace && !isNftPage ? 'nav-link active' : 'nav-link'}>Games</Link>
          <Link to="/marketplace?type=nfts" onClick={closeMenu} className={isNftPage ? 'nav-link active' : 'nav-link'}>NFTs</Link>
          <Link to="/trading" onClick={closeMenu} className={location.pathname === '/trading' ? 'nav-link active' : 'nav-link'}>Trade</Link>
          <Link to="/staking" onClick={closeMenu} className={location.pathname === '/staking' ? 'nav-link active' : 'nav-link'}>Earn</Link>
        </nav>

        <div className="header-actions">
          <Link to={isAuthenticated ? '/settings' : '/login'} className="wallet-button" title={isAuthenticated ? `Connected with ${activeWalletName ?? 'wallet'}` : 'Connect an EVM wallet'}>
            <span className="wallet-indicator" />
            {isAuthenticated && account ? `${account.slice(0, 5)}…${account.slice(-4)}` : 'Connect wallet'}
          </Link>
        </div>
      </div>
    </header>
  );
}
