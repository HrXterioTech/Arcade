/// <reference types="vite/client" />

interface EthereumProvider {
  request(args: { method: string; params?: unknown[] }): Promise<unknown>;
  on?(event: string, handler: (...args: unknown[]) => void): void;
  removeListener?(event: string, handler: (...args: unknown[]) => void): void;
  providers?: EthereumProvider[];
  isMetaMask?: boolean;
  isCoinbaseWallet?: boolean;
  isRabby?: boolean;
  isTrust?: boolean;
  isOKXWallet?: boolean;
  isOkxWallet?: boolean;
  isPhantom?: boolean;
  isRainbow?: boolean;
  isExodus?: boolean;
  isZerion?: boolean;
  isFrame?: boolean;
  isBraveWallet?: boolean;
  isBinance?: boolean;
}

interface Eip6963Announcement {
  info: {
    uuid: string;
    name: string;
    rdns: string;
    icon: string;
  };
  provider: EthereumProvider;
}

interface Window {
  ethereum?: EthereumProvider;
  phantom?: { ethereum?: EthereumProvider };
  coinbaseWalletExtension?: EthereumProvider;
  okxwallet?: EthereumProvider & { ethereum?: EthereumProvider };
  trustwallet?: EthereumProvider;
}
