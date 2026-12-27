'use client';

import { useState } from 'react';

import { StocksPanel } from './StocksPanel';

interface EconomicEvent {
  day: number;
  title: string;
  impact: 'alta' | 'media';
  time: string;
}

const MOCK_EVENTS: EconomicEvent[] = [
  {
    day: 10,
    title: 'Índice de Precios al Consumidor (IPC)',
    impact: 'alta',
    time: '10:30',
  },
  {
    day: 18,
    title: 'Decisión de tasas de la Fed',
    impact: 'alta',
    time: '16:00',
  },
  {
    day: 24,
    title: 'Reporte de empleo mensual',
    impact: 'media',
    time: '10:30',
  },
];

const WEEK_DAYS = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];

const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

export function RightPanel() {
  const today = new Date();
  const [selectedDay, setSelectedDay] = useState<number | null>(18);

  const year = today.getFullYear();
  const month = today.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOffset = new Date(year, month, 1).getDay();

  const eventDays = new Set(MOCK_EVENTS.map((e) => e.day));
  const selectedEvents = MOCK_EVENTS.filter((e) => e.day === selectedDay);

  return (
    <aside className="hidden w-72 shrink-0 flex-col gap-4 xl:flex">
      <StocksPanel />
      {/* Widget de Calendario Económico */}
      <section className="rounded-xl border border-white/10 bg-bgComponents p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">
            {MONTH_NAMES[month]} {year}
          </h2>
          <span className="text-[11px] text-gray-400">Eventos</span>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-medium text-gray-400">
          {WEEK_DAYS.map((day) => (
            <span key={day} className="py-1">
              {day}
            </span>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1 text-center text-xs">
          {Array.from({ length: firstDayOffset }).map((_, index) => (
            <span key={`empty-${index}`} />
          ))}

          {Array.from({ length: daysInMonth }).map((_, index) => {
            const day = index + 1;
            const hasEvent = eventDays.has(day);
            const isSelected = selectedDay === day;

            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs transition cursor-pointer ${
                  isSelected
                    ? 'bg-green-600 font-semibold text-white'
                    : hasEvent
                      ? 'border border-green-500/60 text-green-400 hover:bg-green-600/20'
                      : 'text-gray-300 hover:bg-white/10'
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>

        {selectedDay !== null && (
          <div className="mt-3 border-t border-white/10 pt-3">
            {selectedEvents.length > 0 ? (
              <ul className="flex flex-col gap-2">
                {selectedEvents.map((ev) => (
                  <li key={ev.title} className="text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-gray-200">
                        {ev.title}
                      </span>
                      <span className="shrink-0 text-[10px] text-gray-400">
                        {ev.time}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] ${
                        ev.impact === 'alta'
                          ? 'text-amber-400'
                          : 'text-gray-400'
                      }`}
                    >
                      Impacto {ev.impact}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-gray-400">
                Sin eventos destacados el día {selectedDay}.
              </p>
            )}
          </div>
        )}
      </section>
    </aside>
  );
}
