'use client';

import { useState, type FormEvent } from 'react';
import type { Goal, GoalDialogMode } from './goalTypes';

type GoalActionDialogProps = {
  goal: Goal;
  mode: GoalDialogMode;
  month: string;
  onClose: () => void;
  onDeleteGoal: (goalId: number) => Promise<void>;
  onContribute: (
    goalId: number,
    amount: number,
    date: string,
  ) => Promise<void>;
};

const getDefaultContributionDate = (month: string) => {
  const today = new Date();
  const currentMonth = `${today.getFullYear()}-${String(
    today.getMonth() + 1,
  ).padStart(2, '0')}`;
  if (month !== currentMonth) return `${month}-01`;

  return `${currentMonth}-${String(today.getDate()).padStart(2, '0')}`;
};

const getLastDateOfMonth = (month: string) => {
  const [year, selectedMonth] = month.split('-').map(Number);
  const lastDay = new Date(year, selectedMonth, 0).getDate();
  return `${month}-${String(lastDay).padStart(2, '0')}`;
};

export const GoalActionDialog = ({
  goal,
  mode,
  month,
  onClose,
  onDeleteGoal,
  onContribute,
}: GoalActionDialogProps) => {
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => getDefaultContributionDate(month));
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const performAction = async (action: () => Promise<void>) => {
    setIsSubmitting(true);
    setError('');
    try {
      await action();
      onClose();
    } catch (actionError) {
      setError(
        actionError instanceof Error
          ? actionError.message
          : 'No se pudo completar la acción',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleContribution = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('El aporte debe ser mayor a 0');
      return;
    }
    if (!date.startsWith(month)) {
      setError('La fecha debe pertenecer al mes seleccionado');
      return;
    }

    await performAction(() => onContribute(goal.id, parsedAmount, date));
  };

  const handleDelete = () =>
    performAction(() => onDeleteGoal(goal.id));

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="goal-dialog-title"
        className="w-full max-w-sm rounded-lg bg-bgComponents p-5 shadow-xl"
      >
        <h3
          id="goal-dialog-title"
          className="mb-4 text-center text-lg font-bold"
        >
          {mode === 'contribute'
            ? `Aportar a ${goal.title}`
            : `Eliminar ${goal.title}`}
        </h3>

        {mode === 'contribute' ? (
          <form className="flex flex-col gap-3" onSubmit={handleContribution}>
            <p className="text-center text-sm text-gray-300">
              El aporte se registrará en {month} y se descontará del disponible
              de ese mes.
            </p>
            <input
              autoFocus
              className="w-full rounded bg-foreground p-2 text-center text-gray-700"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Monto del aporte"
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value);
                setError('');
              }}
              required
            />
            <input
              className="w-full rounded bg-foreground p-2 text-center text-gray-700"
              type="date"
              min={`${month}-01`}
              max={getLastDateOfMonth(month)}
              value={date}
              onChange={(event) => {
                setDate(event.target.value);
                setError('');
              }}
              required
            />
            {error && (
              <p className="text-center text-sm text-red-400" role="alert">
                {error}
              </p>
            )}
            <div className="flex gap-2">
              <button
                className="flex-1 rounded bg-zinc-600 py-2"
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Cancelar
              </button>
              <button
                className="flex-1 rounded bg-greenIn py-2 font-semibold text-white disabled:opacity-60"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Guardando...' : 'Confirmar aporte'}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col gap-3">
            <p className="text-center text-sm text-gray-300">
              Se eliminarán también los aportes registrados en esta meta.
            </p>
            {error && (
              <p className="text-center text-sm text-red-400" role="alert">
                {error}
              </p>
            )}
            <div className="flex gap-2">
              <button
                className="flex-1 rounded bg-zinc-600 py-2"
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
              >
                Cancelar
              </button>
              <button
                className="flex-1 rounded bg-redSpend py-2 font-semibold text-white disabled:opacity-60"
                type="button"
                onClick={handleDelete}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
