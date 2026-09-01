import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

export interface WalletOption {
  id: string;
  name: string;
  rdns: string;
  icon?: string;
  provider: EthereumProvider;
}

interface AuthContextType {
  isAuthenticated: boolean;
  account: string | null;
  wallets: WalletOption[];
  isDiscoveringWallets: boolean;
  activeWalletName: string | null;
  connectWallet: (walletId: string) => Promise<void>;
  disconnect: () => Promise<void>;
  userProfile: UserProfile | null;
  updateProfile: (profile: UserProfile) => void;
}

export interface UserProfile {
  name: string;
  farmName: string;
  location: string;
  farmSize: string;
  primaryCrops: string[];
  phoneNumber: string;
  email: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getLegacyWalletName(provider: EthereumProvider, index: number) {
  if (provider.isRabby) return { name: 'Rabby Wallet', rdns: 'io.rabby' };
  if (provider.isCoinbaseWallet) return { name: 'Coinbase Wallet', rdns: 'com.coinbase.wallet' };
  if (provider.isTrust) return { name: 'Trust Wallet', rdns: 'com.trustwallet.app' };
  if (provider.isOKXWallet || provider.isOkxWallet) return { name: 'OKX Wallet', rdns: 'com.okex.wallet' };
  if (provider.isPhantom) return { name: 'Phantom', rdns: 'app.phantom' };
  if (provider.isRainbow) return { name: 'Rainbow', rdns: 'me.rainbow' };
  if (provider.isExodus) return { name: 'Exodus', rdns: 'io.exodus' };
  if (provider.isZerion) return { name: 'Zerion', rdns: 'io.zerion.wallet' };
  if (provider.isFrame) return { name: 'Frame', rdns: 'sh.frame' };
  if (provider.isBraveWallet) return { name: 'Brave Wallet', rdns: 'com.brave.wallet' };
  if (provider.isBinance) return { name: 'Binance Wallet', rdns: 'com.binance.wallet' };
  if (provider.isMetaMask) return { name: 'MetaMask', rdns: 'io.metamask' };
  return { name: index === 0 ? 'Browser wallet' : `Browser wallet ${index + 1}`, rdns: `injected.wallet.${index}` };
}

function getErrorMessage(error: unknown) {
  if (typeof error === 'object' && error !== null && 'code' in error && error.code === 4001) {
    return 'Connection request was declined in your wallet.';
  }
  return error instanceof Error ? error.message : 'Wallet connection failed. Please try again.';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [account, setAccount] = useState<string | null>(null);
  const [wallets, setWallets] = useState<WalletOption[]>([]);
  const [isDiscoveringWallets, setIsDiscoveringWallets] = useState(true);
  const [activeWalletName, setActiveWalletName] = useState<string | null>(null);
  const [activeProvider, setActiveProvider] = useState<EthereumProvider | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const restoredWallet = useRef(false);

  useEffect(() => {
    let disposed = false;
    const discovered = new Map<string, WalletOption>();
    const publish = () => {
      if (!disposed) setWallets([...discovered.values()]);
    };

    const addProvider = (wallet: WalletOption) => {
      const existing = [...discovered.values()].find((item) => item.provider === wallet.provider);
      if (existing && !existing.id.startsWith('injected:') && wallet.id.startsWith('injected:')) return;
      if (existing) discovered.delete(existing.id);
      discovered.set(wallet.id, wallet);
      publish();
    };

    const announceProvider = (event: Event) => {
      const announcement = (event as CustomEvent<Eip6963Announcement>).detail;
      if (!announcement?.provider || !announcement.info?.uuid || !announcement.info.name || !announcement.info.rdns) return;
      addProvider({
        id: announcement.info.uuid,
        name: announcement.info.name,
        rdns: announcement.info.rdns,
        icon: announcement.info.icon,
        provider: announcement.provider,
      });
    };

    window.addEventListener('eip6963:announceProvider', announceProvider);
    window.dispatchEvent(new Event('eip6963:requestProvider'));

    const injectedProviders = window.ethereum?.providers?.length
      ? [...new Set(window.ethereum.providers)]
      : window.ethereum ? [window.ethereum] : [];
    const auxiliaryProviders = [
      window.phantom?.ethereum,
      window.coinbaseWalletExtension,
      window.okxwallet?.ethereum,
      window.okxwallet,
      window.trustwallet,
    ].filter((provider): provider is EthereumProvider => Boolean(provider?.request));

    [...injectedProviders, ...auxiliaryProviders].forEach((provider, index) => {
      if (!provider?.request) return;
      const wallet = getLegacyWalletName(provider, index);
      addProvider({
        id: `injected:${wallet.rdns}`,
        name: wallet.name,
        rdns: wallet.rdns,
        provider,
      });
    });

    const finishDiscovery = window.setTimeout(() => {
      setIsDiscoveringWallets(false);
      publish();
    }, 300);

    return () => {
      disposed = true;
      window.clearTimeout(finishDiscovery);
      window.removeEventListener('eip6963:announceProvider', announceProvider);
    };
  }, []);

  useEffect(() => {
    const savedProfile = localStorage.getItem('userProfile');
    if (!savedProfile) return;
    try {
      setUserProfile(JSON.parse(savedProfile));
    } catch {
      localStorage.removeItem('userProfile');
    }
  }, []);

  useEffect(() => {
    if (isDiscoveringWallets || restoredWallet.current) return;
    const savedWalletId = localStorage.getItem('connectedWalletId');
    const savedWalletRdns = localStorage.getItem('connectedWalletRdns');
    const savedWallet = wallets.find((wallet) => wallet.rdns === savedWalletRdns)
      ?? wallets.find((wallet) => wallet.id === savedWalletId);
    if (!savedWallet) return;
    restoredWallet.current = true;

    void savedWallet.provider.request({ method: 'eth_accounts' })
      .then((result) => {
        if (!Array.isArray(result) || typeof result[0] !== 'string') return;
        setAccount(result[0]);
        setIsAuthenticated(true);
        setActiveProvider(savedWallet.provider);
        setActiveWalletName(savedWallet.name);
      })
      .catch((error: unknown) => {
        console.error('Unable to restore wallet connection:', getErrorMessage(error));
      });
  }, [isDiscoveringWallets, wallets]);

  useEffect(() => {
    if (!activeProvider) return;
    const onAccountsChanged = (...args: unknown[]) => {
      const accounts = Array.isArray(args[0]) ? args[0] as string[] : [];
      setAccount(accounts[0] ?? null);
      setIsAuthenticated(accounts.length > 0);
    };
    activeProvider.on?.('accountsChanged', onAccountsChanged);
    return () => activeProvider.removeListener?.('accountsChanged', onAccountsChanged);
  }, [activeProvider]);

  const connectWallet = useCallback(async (walletId: string) => {
    const wallet = wallets.find((item) => item.id === walletId);
    if (!wallet) throw new Error('That wallet is no longer available. Refresh the page and try again.');

    try {
      const result = await wallet.provider.request({ method: 'eth_requestAccounts' });
      if (!Array.isArray(result) || typeof result[0] !== 'string') {
        throw new Error('The wallet did not return an account. Check the wallet and try again.');
      }
      setAccount(result[0]);
      setIsAuthenticated(true);
      setActiveProvider(wallet.provider);
      setActiveWalletName(wallet.name);
      localStorage.setItem('connectedWalletId', wallet.id);
      localStorage.setItem('connectedWalletRdns', wallet.rdns);
    } catch (error) {
      throw new Error(getErrorMessage(error));
    }
  }, [wallets]);

  const disconnect = async () => {
    setAccount(null);
    setIsAuthenticated(false);
    setActiveProvider(null);
    setActiveWalletName(null);
    localStorage.removeItem('connectedWalletId');
    localStorage.removeItem('connectedWalletRdns');
    localStorage.removeItem('userProfile');
    setUserProfile(null);
  };

  const updateProfile = (profile: UserProfile) => {
    setUserProfile(profile);
    localStorage.setItem('userProfile', JSON.stringify(profile));
  };

  return (
    <AuthContext.Provider value={{
      isAuthenticated,
      account,
      wallets,
      isDiscoveringWallets,
      activeWalletName,
      connectWallet,
      disconnect,
      userProfile,
      updateProfile,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
