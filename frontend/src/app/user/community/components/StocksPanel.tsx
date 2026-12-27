export function StocksPanel() {
  interface StockItem {
    symbol: string;
    price: string;
    change: string;
    up: boolean;
  }

  const MOCK_STOCKS: StockItem[] = [
    { symbol: 'AAPL', price: '$228.40', change: '+1.24%', up: true },
    { symbol: 'MSFT', price: '$415.10', change: '-0.58%', up: false },
    { symbol: 'NVDA', price: '$138.75', change: '+2.91%', up: true },
    { symbol: 'BABA', price: '$89.30', change: '+0.85%', up: true },
    { symbol: 'AMZN', price: '$210.15', change: '-0.32%', up: false },
    { symbol: 'AMD', price: '$142.60', change: '+1.47%', up: true },
  ];

  return (
    <div>
      <section className="rounded-xl border border-white/10 bg-bgComponents p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">Stocks</h2>
          <button
            type="button"
            title="Agregar activo (próximamente)"
            className="flex h-7 w-7 items-center justify-center rounded-md text-gray-300 transition hover:bg-white/10 hover:text-white cursor-pointer"
          >
            +
          </button>
        </div>

        <ul className="flex flex-col gap-2.5">
          {MOCK_STOCKS.map((stock) => (
            <li
              key={stock.symbol}
              className="flex items-center justify-between text-sm"
            >
              <span className="font-medium text-gray-200">{stock.symbol}</span>
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-400">{stock.price}</span>
                <span
                  className={`flex items-center gap-1 text-xs font-medium ${
                    stock.up ? 'text-green-400' : 'text-red-400'
                  }`}
                >
                  {stock.change}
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
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
