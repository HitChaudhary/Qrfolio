/// <reference types="vite/client" />

interface Window {
  QRfolioLoader?: {
    ready: () => void;
    fail: () => void;
    finish?: (reason?: string) => void;
  };
  __qrfolioReady?: boolean;
  __QF_MIN_SHOW?: number;
}
