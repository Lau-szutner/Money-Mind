'use client';

import { useEffect, useState } from 'react';

interface EconomicEvent {
  id: number;
  day: number;
  title: string;
  description?: string | null;
  impact: 'alta' | 'media' | 'baja';
  time: string;
}

interface ApiEconomicEvent {
  id: number;
  title: string;
  description?: string | null;
  event_date: string;
  event_time: string;
  impact: 'alta' | 'media' | 'baja';
}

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

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'
).replace(/\/+$/, '');

export function CalendarPanel() {
  const today = new Date();
  const [viewDate, setViewDate] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const [selectedDay, setSelectedDay] = useState<number | null>(
    today.getDate(),
  );
  const [events, setEvents] = useState<EconomicEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handlePrevMonth = () => {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    setSelectedDay(1);
  };

  const handleNextMonth = () => {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    setSelectedDay(1);
  };

  useEffect(() => {
    let active = true;

    const fetchEvents = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `${API_URL}/economic-calendar?month=${month + 1}&year=${year}`,
          { credentials: 'include' },
        );

        if (!res.ok) {
          throw new Error('No se pudieron cargar los eventos');
        }

        const data = await res.json();
        const rows: ApiEconomicEvent[] = Array.isArray(data.events)
          ? data.events
          : [];

        if (!active) return;

        const mapped: EconomicEvent[] = rows.map((ev) => ({
          id: ev.id,
          day: Number(ev.event_date.split('-')[2]),
          title: ev.title,
          description: ev.description,
          impact: ev.impact,
          time: ev.event_time,
        }));

        setEvents(mapped);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : 'Error al cargar eventos',
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchEvents();
    return () => {
      active = false;
    };
  }, [month, year]);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOffset = new Date(year, month, 1).getDay();

  const eventDays = new Set(events.map((e) => e.day));
  const selectedEvents = events.filter((e) => e.day === selectedDay);

  return (
    <section className="rounded-xl border border-white/10 bg-bgComponents p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">
          {MONTH_NAMES[month]} {year}
        </h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Mes anterior"
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-xs text-gray-400 transition hover:bg-white/10 hover:text-white"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Mes siguiente"
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-xs text-gray-400 transition hover:bg-white/10 hover:text-white"
          >
            ›
          </button>
        </div>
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
              className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-xs transition ${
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
          {loading ? (
            <div className="h-4 w-3/4 animate-pulse rounded bg-white/10" />
          ) : error ? (
            <p className="text-xs text-red-400">{error}</p>
          ) : selectedEvents.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {selectedEvents.map((ev) => (
                <li key={ev.id} className="text-xs">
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
                      ev.impact === 'alta' ? 'text-amber-400' : 'text-gray-400'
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
  );
}
