import { ArrowDown, ArrowRight, ArrowUpRight, Flame, Sparkles, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';

const trendingGames = [
  {
    name: 'Eclipse Protocol',
    genre: 'ACTION · SCI-FI',
    price: '24.99',
    image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=900&q=85',
    color: 'violet',
  },
  {
    name: 'Mythos: The Wilds',
    genre: 'ADVENTURE · RPG',
    price: '19.50',
    image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=900&q=85',
    color: 'blue',
  },
  {
    name: 'Velocity Zero',
    genre: 'RACING · MULTIPLAYER',
    price: '14.00',
    image: 'https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?auto=format&fit=crop&w=900&q=85',
    color: 'pink',
  },
];

export function Dashboard() {
  return (
    <main>
      <section className="hero-section">
        <div className="hero-grid" />
        <div className="hero-content">
          <div className="hero-copy">
            <div className="eyebrow"><span className="live-dot" /> THE NEXT LEVEL STARTS HERE</div>
            <h1>Play beyond<br />the <span>ordinary.</span></h1>
            <p className="hero-description">
              Discover your next obsession. Shop games, collect rare digital items, and take your player identity everywhere.
            </p>
            <div className="hero-buttons">
              <Link to="/marketplace" className="button button-primary">Explore marketplace <ArrowRight size={17} /></Link>
              <Link to="/marketplace?type=nfts" className="button button-quiet">Explore NFTs <ArrowUpRight size={16} /></Link>
            </div>
            <div className="hero-stats">
              <div><strong>12K<span>+</span></strong><small>GAMES & COLLECTIBLES</small></div>
              <div><strong>84K<span>+</span></strong><small>PLAYERS ONLINE</small></div>
              <div><strong>4.9<span>/5</span></strong><small>PLAYER RATING</small></div>
            </div>
          </div>

          <div className="hero-art-wrap">
            <div className="hero-orbit orbit-one" />
            <div className="hero-orbit orbit-two" />
            <img
              className="hero-art"
              src="https://images.unsplash.com/photo-1600861194942-f883de0dfe96?auto=format&fit=crop&w=1100&q=90"
              alt="A vivid fantasy game world"
            />
            <div className="floating-card">
              <div className="floating-icon"><Sparkles size={17} /></div>
              <div><strong>Genesis drop</strong><span>Limited · 1 of 250</span></div>
              <span className="floating-price">0.08 ETH</span>
            </div>
            <div className="hero-sticker"><span>LEVEL</span><strong>UP</strong><ArrowDown size={18} /></div>
          </div>
        </div>
        <div className="hero-bottom-note"><span>SCROLL TO EXPLORE</span><ArrowDown size={14} /></div>
      </section>

      <section className="content-section">
        <div className="section-heading">
          <div>
            <div className="eyebrow section-eyebrow"><Flame size={14} /> PLAYERS ARE INTO</div>
            <h2>Trending this week<span className="heading-period">.</span></h2>
          </div>
          <Link to="/marketplace" className="text-link">View all games <ArrowRight size={16} /></Link>
        </div>

        <div className="trending-grid">
          {trendingGames.map((game, index) => (
            <Link to="/marketplace" className={`trending-card ${game.color}`} key={game.name}>
              <div className="trending-image-wrap">
                <img src={game.image} alt="" className="trending-image" />
                <span className="rank-badge">0{index + 1}</span>
                <span className="trending-arrow"><ArrowUpRight size={17} /></span>
              </div>
              <div className="trending-info">
                <div><span className="game-genre">{game.genre}</span><h3>{game.name}</h3></div>
                <div className="game-price"><small>FROM</small><strong>${game.price}</strong></div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="drop-banner">
        <div className="drop-banner-art" />
        <div className="drop-banner-copy">
          <span className="drop-kicker"><Trophy size={14} /> THE COLLECTOR'S CORNER</span>
          <h2>Own a piece<br />of the game.</h2>
          <p>Rare skins, iconic gear, and on-chain collectibles. Your next legendary drop is waiting.</p>
          <Link to="/marketplace?type=nfts" className="button button-primary">Discover collectibles <ArrowRight size={17} /></Link>
        </div>
        <div className="drop-counter"><span>NEW DROP IN</span><strong>02<span>:</span>18<span>:</span>44</strong><small>LIMITED COLLECTION · 250 ITEMS</small></div>
      </section>

      <footer className="site-footer">
        <Link to="/" className="brand footer-brand"><img className="brand-image" src="/arcade-mark.svg" alt="" /><span>arcade<span className="brand-dot">.</span></span></Link>
        <span>Made for players. Built for what's next.</span>
        <span className="footer-copy">© 2026 ARCADE MARKET</span>
      </footer>
    </main>
  );
}
