'use client';

import { useCallback, useEffect, useState } from 'react';
import { useAuthContext } from '@/context/AuthProvider';
import { GoalActionDialog } from './GoalActionDialog';
import { GoalCard } from './GoalCard';
import { GoalForm } from './GoalForm';
import type { Goal, GoalDialogMode, NewGoalInput } from '@/app/types/goalTypes';

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

type GoalsProps = {
  month: string;
  onTransactionsChanged: () => void;
};

type ActiveDialog = {
  mode: GoalDialogMode;
  goal: Goal;
};

export const Goals = ({ month, onTransactionsChanged }: GoalsProps) => {
  const { token } = useAuthContext();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeDialog, setActiveDialog] = useState<ActiveDialog | null>(null);
  const [error, setError] = useState('');

  const loadGoals = useCallback(async () => {
    if (!token) return;

    try {
      const response = await fetch(`${apiUrl}wallet/goals`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        setError('No se pudieron cargar las metas');
        return;
      }

      const loadedGoals: Goal[] = await response.json();
      setGoals(loadedGoals);
      setError('');
    } catch {
      setError('No se pudieron cargar las metas');
    }
  }, [token]);

  useEffect(() => {
    loadGoals();
  }, [loadGoals]);

  const createGoal = async (goal: NewGoalInput) => {
    if (!token) throw new Error('No hay una sesión activa');

    const response = await fetch(`${apiUrl}wallet/goals`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(goal),
    });

    if (!response.ok) {
      const data = await response.json().catch(() => null);
      throw new Error(data?.error || 'No se pudo crear la meta');
    }

    setIsFormOpen(false);
    await loadGoals();
  };

  const deleteGoal = async (goalId: number) => {
    if (!token) throw new Error('No hay una sesión activa');

    const response = await fetch(`${apiUrl}wallet/goals/${goalId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      throw new Error('No se pudo eliminar la meta');
    }

    await loadGoals();
    onTransactionsChanged();
  };

  const contributeToGoal = async (
    goalId: number,
    amount: number,
    date: string,
  ) => {
    if (!token) throw new Error('No hay una sesión activa');

    const response = await fetch(
      `${apiUrl}wallet/goals/${goalId}/contributions`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ amount, date }),
      },
    );

    if (!response.ok) {
      throw new Error('No se pudo registrar el aporte');
    }

    await loadGoals();
    onTransactionsChanged();
  };

  const showDialog = (mode: GoalDialogMode, goal: Goal) => {
    setActiveDialog({ mode, goal });
  };

  return (
    <section className="component-container col-span-full h-fit w-full">
      <header className="flex items-center justify-between border-b-2 pb-1">
        <h2 className="text-heading-sm font-bold">Metas</h2>
        <button
          type="button"
          aria-label={isFormOpen ? 'Cerrar formulario de meta' : 'Agregar meta'}
          className="cursor-pointer px-1 text-3xl leading-none"
          onClick={() => setIsFormOpen((isOpen) => !isOpen)}
        >
          {isFormOpen ? '−' : '+'}
        </button>
      </header>

      {error && (
        <p
          className="mt-3 rounded border border-red-300 bg-red-50 p-2 text-center text-sm text-red-700"
          role="alert"
        >
          {error}
        </p>
      )}

      {isFormOpen && <GoalForm onCreateGoal={createGoal} />}

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {goals.map((goal) => (
          <GoalCard
            key={goal.id}
            goal={goal}
            onDelete={() => showDialog('delete', goal)}
            onContribute={() => showDialog('contribute', goal)}
          />
        ))}
        {goals.length === 0 && (
          <p className="col-span-full py-2 text-center text-sm text-gray-300">
            Todavía no tenés metas.
          </p>
        )}
      </div>

      {activeDialog && (
        <GoalActionDialog
          key={`${activeDialog.mode}-${activeDialog.goal.id}-${month}`}
          mode={activeDialog.mode}
          goal={activeDialog.goal}
          month={month}
          onClose={() => setActiveDialog(null)}
          onDeleteGoal={deleteGoal}
          onContribute={contributeToGoal}
        />
      )}
    </section>
  );
};
