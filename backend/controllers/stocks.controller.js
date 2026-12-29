import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config();

const BASE_URL = 'https://api.apilayer.net/marketstack/v2';
const DEFAULT_SYMBOLS = ['AAPL', 'MSFT', 'NVDA', 'BABA', 'AMZN', 'AMD'];
const CACHE_TTL_MS = Number(
  process.env.STOCKS_CACHE_TTL_MS || 12 * 60 * 60 * 1000,
);
const CACHE_FILE = path.join(os.tmpdir(), 'moneymind-stocks-cache.json');

const memoryCache = new Map();
let cacheLoaded = false;

async function loadCacheFromDisk() {
  if (cacheLoaded) return;
  cacheLoaded = true;
  try {
    const raw = await fs.readFile(CACHE_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    for (const [symbol, entry] of Object.entries(parsed)) {
      if (entry && typeof entry === 'object' && entry.data) {
        memoryCache.set(symbol, entry);
      }
    }
  } catch {
    // Cache file may not exist yet; ignore.
  }
}

async function persistCacheToDisk() {
  try {
    const obj = Object.fromEntries(memoryCache.entries());
    await fs.writeFile(CACHE_FILE, JSON.stringify(obj), 'utf8');
  } catch (err) {
    console.warn(
      'No se pudo guardar la caché de stocks en disco:',
      err.message,
    );
  }
}

function getCachedEntry(symbol, { allowStale = false } = {}) {
  const entry = memoryCache.get(symbol);
  if (!entry) return null;
  const isFresh = Date.now() - entry.cachedAt < CACHE_TTL_MS;
  if (isFresh || allowStale) {
    return { ...entry.data, cached: true, stale: !isFresh };
  }
  return null;
}

function normalizeMarketstackQuote(item) {
  const symbol = (item?.symbol ?? '').toUpperCase();
  const rawPrice = item?.adj_close ?? item?.close ?? 0;
  const open = item?.open ?? rawPrice;
  const close = item?.close ?? rawPrice;
  const changePct = open > 0 ? ((close - open) / open) * 100 : 0;

  return {
    symbol,
    price: Number(rawPrice.toFixed(2)),
    changePercent: Number(changePct.toFixed(2)),
    up: changePct >= 0,
    date: item?.date ?? null,
  };
}

async function fetchFromMarketstack(symbols) {
  const apiKey = process.env.MARKETSTACK_API_KEY;
  if (!apiKey) {
    const err = new Error('Falta la API Key de Marketstack');
    err.status = 500;
    throw err;
  }

  const url = `${BASE_URL}/eod/latest?access_key=${encodeURIComponent(
    apiKey,
  )}&symbols=${encodeURIComponent(symbols.join(','))}`;

  const response = await fetch(url);
  if (!response.ok) {
    const err = new Error(`Error HTTP de Marketstack: ${response.status}`);
    err.status = response.status === 429 ? 429 : 502;
    throw err;
  }

  const payload = await response.json();
  const rows = Array.isArray(payload?.data) ? payload.data : [];

  const quotesBySymbol = new Map();
  for (const row of rows) {
    const quote = normalizeMarketstackQuote(row);
    if (quote.symbol && !quotesBySymbol.has(quote.symbol)) {
      quotesBySymbol.set(quote.symbol, quote);
      memoryCache.set(quote.symbol, {
        cachedAt: Date.now(),
        data: quote,
      });
    }
  }

  if (quotesBySymbol.size > 0) {
    await persistCacheToDisk();
  }

  return quotesBySymbol;
}

export const getStocksBySymbols = async (req, res) => {
  await loadCacheFromDisk();

  const rawSymbols = req.query.symbols
    ? String(req.query.symbols)
        .split(',')
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean)
    : DEFAULT_SYMBOLS;

  const uniqueSymbols = [...new Set(rawSymbols)].slice(0, 20);

  if (uniqueSymbols.length === 0) {
    return res.status(400).json({ error: 'Debes indicar al menos un símbolo' });
  }

  const results = new Map();
  const missingSymbols = [];

  for (const symbol of uniqueSymbols) {
    const cached = getCachedEntry(symbol);
    if (cached) {
      results.set(symbol, cached);
    } else {
      missingSymbols.push(symbol);
    }
  }

  if (missingSymbols.length > 0) {
    try {
      const fetched = await fetchFromMarketstack(missingSymbols);
      for (const [symbol, quote] of fetched.entries()) {
        results.set(symbol, { ...quote, cached: false, stale: false });
      }
    } catch (error) {
      console.error('Falló la petición a Marketstack:', error.message);
      for (const symbol of missingSymbols) {
        const stale = getCachedEntry(symbol, { allowStale: true });
        if (stale) {
          results.set(symbol, stale);
        }
      }
      if (results.size === 0) {
        return res
          .status(error.status || 502)
          .json({ error: error.message || 'Error al consultar Marketstack' });
      }
    }
  }

  const stocks = uniqueSymbols
    .map((symbol) => results.get(symbol))
    .filter(Boolean);

  return res.status(200).json({ stocks });
};

export const getStockBySymbol = async (req, res) => {
  await loadCacheFromDisk();

  const symbol = (req.params.symbol ?? '').trim().toUpperCase();
  if (!symbol) {
    return res.status(400).json({ error: 'El símbolo es obligatorio' });
  }

  const cached = getCachedEntry(symbol);
  if (cached) {
    return res.status(200).json(cached);
  }

  try {
    const fetched = await fetchFromMarketstack([symbol]);
    const quote = fetched.get(symbol);
    if (!quote) {
      return res
        .status(404)
        .json({ error: `No se encontraron datos para ${symbol}` });
    }
    return res.status(200).json({ ...quote, cached: false, stale: false });
  } catch (error) {
    console.error('Falló la petición a Marketstack:', error.message);
    const stale = getCachedEntry(symbol, { allowStale: true });
    if (stale) {
      return res.status(200).json(stale);
    }
    return res
      .status(error.status || 502)
      .json({ error: error.message || 'Error al consultar Marketstack' });
  }
};
