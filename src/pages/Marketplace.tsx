import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowDownUp, ArrowUpRight, Check, Gamepad2, Heart, Image, Search, ShoppingBag, Sparkles, X } from 'lucide-react';
import { apiRequest } from '../lib/api';

type Listing = {
  id: number;
  title: string;
  creator: string;
  kind: 'game' | 'nft';
  category: string;
  price: number;
  unit: 'USD' | 'ETH';
  rating?: string;
  image: string;
  badge?: string;
  color: string;
};

const gameCategories = ['All games', 'Action', 'Adventure', 'Racing', 'Strategy', 'RPG'];
const nftCategories = ['All NFTs', 'Avatars', 'Items', 'Art'];

export function Marketplace() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeType = searchParams.get('type') === 'nfts' ? 'nfts' : 'games';
  const [category, setCategory] = useState('All games');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('featured');
  const [favorites, setFavorites] = useState<number[]>([]);
  const [cartCount, setCartCount] = useState(0);
  const [toast, setToast] = useState('');
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const categories = activeType === 'nfts' ? nftCategories : gameCategories;
  const gameCount = listings.filter((item) => item.kind === 'game').length;
  const nftCount = listings.length - gameCount;

  useEffect(() => {
    let active = true;
    apiRequest<Listing[]>('/api/marketplace')
      .then((items) => {
        if (active) setListings(items);
      })
      .catch((error: unknown) => {
        if (active) setLoadError(error instanceof Error ? error.message : 'Could not load marketplace items.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    setCategory(activeType === 'nfts' ? 'All NFTs' : 'All games');
  }, [activeType]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const visibleListings = useMemo(() => {
    const filtered = listings.filter((item) => {
      const matchesType = activeType === 'nfts' ? item.kind === 'nft' : item.kind === 'game';
      const matchesCategory = category.startsWith('All') || item.category === category;
      const matchesSearch = `${item.title} ${item.creator} ${item.category}`.toLowerCase().includes(search.toLowerCase());
      return matchesType && matchesCategory && matchesSearch;
    });

    if (sort === 'price-low') return [...filtered].sort((a, b) => a.price - b.price);
    if (sort === 'price-high') return [...filtered].sort((a, b) => b.price - a.price);
    if (sort === 'rating') return [...filtered].sort((a, b) => Number(b.rating ?? 0) - Number(a.rating ?? 0));
    return filtered;
  }, [activeType, category, listings, search, sort]);

  const changeType = (type: 'games' | 'nfts') => {
    setSearchParams(type === 'nfts' ? { type: 'nfts' } : {});
  };

  const addToCart = (listing: Listing) => {
    setCartCount((count) => count + 1);
    setToast(`${listing.title} added to your bag`);
  };

  const toggleFavorite = (id: number) => {
    setFavorites((current) => current.includes(id) ? current.filter((favorite) => favorite !== id) : [...current, id]);
  };

  return (
    <main className="marketplace-page">
      <section className="marketplace-intro">
        <div className="marketplace-intro-inner">
          <div className="eyebrow"><span className="live-dot" /> YOUR NEXT FAVORITE THING IS HERE</div>
          <div className="marketplace-title-row">
            <div>
              <h1>Find your <span>next level.</span></h1>
              <p>Indie gems, legendary releases, and collectibles worth showing off.</p>
            </div>
            <div className="marketplace-total"><Sparkles size={16} /><span><strong>{listings.length.toLocaleString('en-US')}</strong> demo items to explore</span></div>
          </div>
          <div className="marketplace-tools">
            <div className="marketplace-tabs" role="tablist" aria-label="Marketplace type">
              <button type="button" role="tab" aria-selected={activeType === 'games'} className={activeType === 'games' ? 'market-tab selected' : 'market-tab'} onClick={() => changeType('games')}>
                <Gamepad2 size={16} /> Games <span>{gameCount}</span>
              </button>
              <button type="button" role="tab" aria-selected={activeType === 'nfts'} className={activeType === 'nfts' ? 'market-tab selected' : 'market-tab'} onClick={() => changeType('nfts')}>
                <Image size={16} /> NFTs <span>{nftCount}</span>
              </button>
            </div>
            <label className="market-search">
              <Search size={17} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={activeType === 'nfts' ? 'Search collectibles, creators...' : 'Search games, studios...'} />
              {search && <button type="button" onClick={() => setSearch('')} aria-label="Clear search"><X size={15} /></button>}
              <kbd>/</kbd>
            </label>
            <label className="sort-select">
              <ArrowDownUp size={15} />
              <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort listings">
                <option value="featured">Featured</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="rating">Top rated</option>
              </select>
            </label>
            <button type="button" className="cart-button" onClick={() => setToast(cartCount ? `You have ${cartCount} item${cartCount === 1 ? '' : 's'} in your bag` : 'Your bag is looking a little empty')}>
              <ShoppingBag size={17} /> Bag <span>{cartCount}</span>
            </button>
          </div>
        </div>
      </section>

      <section className="listing-section">
        <div className="listing-toolbar">
          <div className="category-list" aria-label="Filter by category">
            {categories.map((item) => (
              <button type="button" key={item} className={category === item ? 'category-chip selected' : 'category-chip'} onClick={() => setCategory(item)}>{item}</button>
            ))}
          </div>
          <span className="results-count">{visibleListings.length} RESULTS</span>
        </div>

        {loading ? (
          <div className="empty-state" role="status">Loading marketplace items...</div>
        ) : loadError ? (
          <div className="empty-state" role="alert">
            <h2>Marketplace unavailable.</h2>
            <p>{loadError}</p>
          </div>
        ) : visibleListings.length ? (
          <div className="listing-grid">
            {visibleListings.map((item) => (
              <article className={`listing-card ${item.color}`} key={item.id}>
                <div className="listing-image-wrap">
                  <img src={item.image} alt={item.title} className="listing-image" />
                  <div className="image-shade" />
                  {item.badge && <span className="listing-badge">{item.badge}</span>}
                  <button type="button" className={`favorite-button ${favorites.includes(item.id) ? 'is-favorite' : ''}`} onClick={() => toggleFavorite(item.id)} aria-label={favorites.includes(item.id) ? `Remove ${item.title} from favorites` : `Add ${item.title} to favorites`}>
                    <Heart size={17} fill={favorites.includes(item.id) ? 'currentColor' : 'none'} />
                  </button>
                  <span className="kind-label">{item.kind === 'game' ? <Gamepad2 size={13} /> : <Sparkles size={13} />}{item.kind === 'game' ? 'GAME' : 'COLLECTIBLE'}</span>
                  <button type="button" className="card-open-button" onClick={() => setToast(`${item.title} by ${item.creator}`)} aria-label={`More about ${item.title}`}><ArrowUpRight size={17} /></button>
                </div>
                <div className="listing-card-content">
                  <div className="listing-meta"><span>{item.category}</span>{item.rating && <span className="rating"><span>★</span> {item.rating}</span>}</div>
                  <h2>{item.title}</h2>
                  <p className="creator-line">by <span>{item.creator}</span></p>
                  <div className="listing-card-bottom">
                    <div className="listing-price"><small>{item.kind === 'nft' ? 'CURRENT PRICE' : 'STARTING AT'}</small><strong>{item.unit === 'USD' ? '$' : ''}{item.price.toFixed(item.unit === 'USD' ? 2 : 2)}{item.unit === 'ETH' ? ' ETH' : ''}</strong></div>
                    <button type="button" className="add-button" onClick={() => addToCart(item)}>{item.kind === 'nft' ? 'Collect' : 'Add to bag'} <ArrowUpRight size={14} /></button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <Search size={25} />
            <h2>No matches this time.</h2>
            <p>Try a different search or pick another category.</p>
            <button type="button" className="button button-quiet" onClick={() => { setSearch(''); setCategory(activeType === 'nfts' ? 'All NFTs' : 'All games'); }}>Clear filters <X size={15} /></button>
          </div>
        )}
      </section>

      {toast && <div className="toast-message" role="status"><Check size={17} />{toast}<button type="button" onClick={() => setToast('')} aria-label="Dismiss message"><X size={15} /></button></div>}
    </main>
  );
}
