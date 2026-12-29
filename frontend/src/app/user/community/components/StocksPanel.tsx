'use client';

import { useCallback, useEffect, useState } from 'react';

interface StockItem {
  symbol: string;
  price: number;
  changePercent: number;
  up: boolean;
  cached?: boolean;
  stale?: boolean;
}

const DEFAULT_SYMBOLS = ['AAPL', 'MSFT', 'NVDA', 'BABA', 'AMZN', 'AMD'];
const STORAGE_KEY = 'moneymind_watched_stocks';
const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4001'
).replace(/\/+$/, '');

export function StocksPanel() {
  const [symbols, setSymbols] = useState<string[]>(DEFAULT_SYMBOLS);
  const [stocks, setStocks] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [newSymbol, setNewSymbol] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSymbols(parsed);
        }
      }
    } catch {
      // Ignore invalid localStorage data
    }
  }, []);

  const fetchStocks = useCallback(async (targetSymbols: string[]) => {
    if (targetSymbols.length === 0) {
      setStocks([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `${API_URL}/stocks?symbols=${encodeURIComponent(targetSymbols.join(','))}`,
        { credentials: 'include' },
      );

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'No se pudieron cargar los stocks');
      }

      const data = await res.json();
      setStocks(Array.isArray(data.stocks) ? data.stocks : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error al consultar stocks',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStocks(symbols);
  }, [symbols, fetchStocks]);

  const handleAddSymbol = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newSymbol.trim().toUpperCase();
    if (!cleaned) return;

    if (!symbols.includes(cleaned)) {
      const updated = [...symbols, cleaned];
      setSymbols(updated);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage quota errors
      }
    }

    setNewSymbol('');
    setIsAdding(false);
  };

  const handleRemoveSymbol = (targetSymbol: string) => {
    const updated = symbols.filter((s) => s !== targetSymbol);
    setSymbols(updated);
    setStocks((prev) => prev.filter((s) => s.symbol !== targetSymbol));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
  };

  return (
    <section className="rounded-xl border border-white/10 bg-bgComponents p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-white">Stocks</h2>
        <button
          type="button"
          onClick={() => setIsAdding((prev) => !prev)}
          title="Agregar activo"
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-gray-300 transition hover:bg-white/10 hover:text-white"
        >
          {isAdding ? '×' : '+'}
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleAddSymbol} className="mb-3 flex gap-2">
          <input
            type="text"
            value={newSymbol}
            onChange={(e) => setNewSymbol(e.target.value)}
            placeholder="Ej: TSLA"
            maxLength={10}
            className="w-full rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-white placeholder-gray-500 outline-none focus:border-green-500"
          />
          <button
            type="submit"
            className="cursor-pointer rounded-md bg-green-600 px-2.5 py-1 text-xs font-medium text-white transition hover:bg-green-500"
          >
            Agregar
          </button>
        </form>
      )}

      {loading ? (
        <ul className="flex flex-col gap-2.5">
          {symbols.map((sym) => (
            <li key={sym} className="flex items-center justify-between text-sm">
              <span className="font-medium text-gray-400">{sym}</span>
              <span className="h-3 w-24 animate-pulse rounded bg-white/10" />
            </li>
          ))}
        </ul>
      ) : error ? (
        <div className="text-xs text-red-400">
          <p>{error}</p>
          <button
            type="button"
            onClick={() => fetchStocks(symbols)}
            className="mt-2 cursor-pointer text-gray-300 underline hover:text-white"
          >
            Reintentar
          </button>
        </div>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {stocks.map((stock) => {
            const formattedPrice = `$${stock.price.toFixed(2)}`;
            const sign = stock.changePercent >= 0 ? '+' : '';
            const formattedChange = `${sign}${stock.changePercent.toFixed(2)}%`;

            return (
              <li
                key={stock.symbol}
                className="group flex items-center justify-between text-sm"
              >
                <span className="font-medium text-gray-200">
                  {stock.symbol}
                </span>
                <div className="flex items-center gap-2.5">
                  <span className="text-xs text-gray-400">
                    {formattedPrice}
                  </span>
                  <span
                    className={`flex items-center gap-1 text-xs font-medium ${
                      stock.up ? 'text-green-400' : 'text-red-400'
                    }`}
                  >
                    {formattedChange}
                    <svg
                      className="h-3.5 w-3.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      {stock.up ? (
                        <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                      ) : (
                        <polyline points="22 17 13.5 8.5 8.5 13.5 2 7" />
                      )}
                    </svg>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSymbol(stock.symbol)}
                    title={`Dejar de seguir ${stock.symbol}`}
                    aria-label={`Eliminar ${stock.symbol}`}
                    className="cursor-pointer text-xs text-gray-500 opacity-0 transition hover:text-red-400 group-hover:opacity-100"
                  >
                    ×
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
