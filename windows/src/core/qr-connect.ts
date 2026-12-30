// Day QR API Connect — temporary QR & pair-code session generator for
// authorizing Android phones and multiple devices to access Day's AI API.

export interface ApiConnectSession {
  code: string;
  token: string;
  link: string;
  host: string;
  port: number;
  name: string;
  providers: string[];
  createdAt: number;
  expiresAt: number;
}

export interface AuthorizedDevice {
  id: string;
  name: string;
  platform: string;
  code: string;
  status: "pending" | "authorized" | "revoked";
  connectedAt: number;
}

export const QR_CONNECT_TTL_MS = 5 * 60 * 1000;

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomChars(len: number): string {
  const bytes = new Uint8Array(len);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < len; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  let out = "";
  for (let i = 0; i < len; i++) out += CODE_CHARS[bytes[i] % CODE_CHARS.length];
  return out;
}

/** Generates a human-friendly temporary pair code like "K8M-4P2". */
export function generatePairCode(): string {
  return `${randomChars(3)}-${randomChars(3)}`;
}

/** Generates a URL-safe temporary session token. */
export function generateSessionToken(): string {
  return randomChars(24).toLowerCase();
}

export function createApiConnectSession(opts: {
  host?: string;
  port?: number;
  name?: string;
  providers?: string[];
  baseLink?: string;
  ttlMs?: number;
} = {}): ApiConnectSession {
  const now = Date.now();
  const code = generatePairCode();
  const token = generateSessionToken();
  const host = (opts.host || "127.0.0.1").trim();
  const port = opts.port && opts.port > 0 ? opts.port : 38420;
  const name = (opts.name || "Day PC").trim().slice(0, 48);
  const providers = (opts.providers && opts.providers.length > 0 ? opts.providers : ["anthropic", "google", "openai"]);
  const expiresAt = now + (opts.ttlMs ?? QR_CONNECT_TTL_MS);
  const expSec = Math.floor(expiresAt / 1000);

  const params = new URLSearchParams({
    v: "1",
    code,
    token,
    host,
    port: String(port),
    name,
    providers: providers.join(","),
    exp: String(expSec),
  });
  const link = opts.baseLink
    ? `${opts.baseLink}${opts.baseLink.includes("?") ? "&" : "?"}api_code=${encodeURIComponent(code)}&api_exp=${expSec}`
    : `Day://api-connect?${params.toString()}`;

  return { code, token, link, host, port, name, providers, createdAt: now, expiresAt };
}

export function formatCountdown(remainingMs: number): string {
  const s = Math.max(0, Math.ceil(remainingMs / 1000));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

/**
 * Deterministic visual QR-style SVG matrix fallback when the native Rust
 * `qrcode` SVG isn't running (e.g. browser preview or Phone Link stopped).
 */
export function renderQrFallbackSvg(data: string, size = 168): string {
  const modules = 21;
  const cell = size / modules;
  let hash = 2166136261;
  for (let i = 0; i < data.length; i++) {
    hash ^= data.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const finder = (ox: number, oy: number) =>
    `<rect x="${ox * cell}" y="${oy * cell}" width="${7 * cell}" height="${7 * cell}" rx="${cell * 0.8}" fill="#0b0c0e"/>` +
    `<rect x="${(ox + 1) * cell}" y="${(oy + 1) * cell}" width="${5 * cell}" height="${5 * cell}" rx="${cell * 0.5}" fill="#fff"/>` +
    `<rect x="${(ox + 2) * cell}" y="${(oy + 2) * cell}" width="${3 * cell}" height="${3 * cell}" rx="${cell * 0.3}" fill="#0b0c0e"/>`;

  const inFinder = (x: number, y: number) =>
    (x < 8 && y < 8) || (x >= modules - 8 && y < 8) || (x < 8 && y >= modules - 8);

  const rects: string[] = [];
  for (let y = 0; y < modules; y++) {
    for (let x = 0; x < modules; x++) {
      if (inFinder(x, y)) continue;
      hash ^= (x * 73856093) ^ (y * 19349663) ^ data.charCodeAt((x + y) % Math.max(1, data.length));
      hash = Math.imul(hash, 16777619);
      if ((hash >>> 0) % 2 === 0) {
        rects.push(`<rect x="${(x * cell).toFixed(1)}" y="${(y * cell).toFixed(1)}" width="${(cell - 0.3).toFixed(1)}" height="${(cell - 0.3).toFixed(1)}" rx="1" fill="#0b0c0e"/>`);
      }
    }
  }
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="QR Connect code">` +
    `<rect width="${size}" height="${size}" rx="8" fill="#fff"/>` +
    finder(0, 0) +
    finder(modules - 7, 0) +
    finder(0, modules - 7) +
    rects.join("") +
    `</svg>`;
}
