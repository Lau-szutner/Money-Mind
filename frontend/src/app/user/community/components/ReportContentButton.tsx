'use client';

import { FormEvent, useId, useState } from 'react';
import { useAuthContext } from '@/context/AuthProvider';
import { submitContentReport } from '@/app/services/communityModerationService';
import { ReportReason } from '@/app/types/moderation';

const reasons: { value: ReportReason; label: string }[] = [
  { value: 'spam', label: 'Spam' },
  { value: 'harassment', label: 'Acoso o insultos' },
  { value: 'scam', label: 'Estafa' },
  {
    value: 'misleading_financial_advice',
    label: 'Consejo financiero engañoso',
  },
  { value: 'other', label: 'Otro' },
];

interface ReportContentButtonProps {
  targetType: 'post' | 'comment';
  targetId: number;
  authorId: number;
}

export const ReportContentButton = ({
  targetType,
  targetId,
  authorId,
}: ReportContentButtonProps) => {
  const { user } = useAuthContext();
  const formId = useId();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason>('spam');
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (Number(user?.id) === authorId || submitted) {
    return submitted ? (
      <span className="text-xs text-gray-400">Reporte enviado</span>
    ) : null;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      await submitContentReport(targetType, targetId, reason, details.trim());
      setSubmitted(true);
      setOpen(false);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo enviar el reporte.',
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-controls={formId}
        className="rounded-lg px-3 py-2 text-gray-300 hover:text-white text-caption"
      >
        Reportar
      </button>
      {open && (
        <form
          id={formId}
          onSubmit={handleSubmit}
          className="absolute left-0 z-20 mt-2 w-72 space-y-3 rounded-lg border border-neutral-700 bg-neutral-900 p-4 shadow-xl"
        >
          <label className="block space-y-1 text-sm">
            <span>Motivo</span>
            <select
              value={reason}
              onChange={(event) =>
                setReason(event.target.value as ReportReason)
              }
              className="w-full rounded bg-neutral-800 p-2 text-white"
            >
              {reasons.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1 text-sm">
            <span>Detalles (opcional)</span>
            <textarea
              value={details}
              onChange={(event) => setDetails(event.target.value)}
              maxLength={1000}
              rows={3}
              className="w-full rounded bg-neutral-800 p-2 text-white"
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              disabled={busy}
              className="rounded px-3 py-1.5 text-sm text-gray-300 hover:bg-neutral-700"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded bg-red-600 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {busy ? 'Enviando...' : 'Enviar reporte'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
