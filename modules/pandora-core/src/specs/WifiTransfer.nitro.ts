import type { HybridObject } from 'react-native-nitro-modules';

/** A browser connected to Wi-Fi transfer. */
export interface WifiClient {
  ip: string;
  /** Raw User-Agent header ("…Chrome/130… Macintosh…"). */
  agent: string;
  /** First request (ms). */
  sinceMs: number;
  /** Latest request (ms). */
  lastSeenMs: number;
}

/** One upload or download in this session. */
export interface WifiLogItem {
  id: string;
  name: string;
  /** Where the file is on the phone. */
  path: string;
  /** True: browser → phone. */
  upload: boolean;
  bytes: number;
  total: number;
  /** "active", "done" or "failed". */
  state: string;
  atMs: number;
}

/** Wi-Fi transfer as of the call. */
export interface WifiTransferStatus {
  running: boolean;
  /** "http://192.168.1.24:8080", '' when stopped. */
  url: string;
  /** 6 digits, asked once per browser; '' when stopped. */
  pin: string;
  /** Wi-Fi network name when Android shares it, else ''. */
  network: string;
  clients: WifiClient[];
  log: WifiLogItem[];
  /** Why it couldn't start: "noWifi", "port" or ''. */
  error: string;
}

/** Serves shared storage to a browser on the same Wi-Fi (Kotlin HTTP server in a foreground service). */
export interface WifiTransfer extends HybridObject<{ android: 'kotlin' }> {
  /** Starts the server (keeps the running one); returns the new status. */
  start(): WifiTransferStatus;
  stop(): void;
  status(): WifiTransferStatus;
  /** QR code modules for `text`, one string of '1' / '0' per row. */
  qrRows(text: string): string[];
}
