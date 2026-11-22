'use client';

import Cookies from 'js-cookie';
import { useCallback, useEffect, useState } from 'react';
import { GoalActionDialog } from './GoalActionDialog';
import { GoalCard } from './GoalCard';
import { GoalForm } from './GoalForm';
import type { Goal, GoalDialogMode, NewGoalInput } from './goalTypes';

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

type GoalsProps = {
  month: string;
  onMonthlyContributionsChange: (amount: number) => void;
};

type ActiveDialog = {
  mode: GoalDialogMode;
  goal: Goal;
};

export const Goals = ({ month, onMonthlyContributionsChange }: GoalsProps) => {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [activeDialog, setActiveDialog] = useState<ActiveDialog | null>(null);
  const [error, setError] = useState('');

  const loadGoals = useCallback(async () => {
    const token = Cookies.get('authToken');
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
      const monthlyContributions = loadedGoals.reduce(
        (total, goal) =>
          total +
          goal.contributions.reduce(
            (goalTotal, contribution) =>
              goalTotal +
              (contribution.date.startsWith(month)
                ? Number(contribution.amount)
                : 0),
            0,
          ),
        0,
      );

      setGoals(loadedGoals);
      onMonthlyContributionsChange(monthlyContributions);
      setError('');
    } catch {
      setError('No se pudieron cargar las metas');
    }
  }, [month, onMonthlyContributionsChange]);

  useEffect(() => {
    loadGoals();
  }, [loadGoals]);

  const createGoal = async (goal: NewGoalInput) => {
    const token = Cookies.get('authToken');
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
    const token = Cookies.get('authToken');
    const response = await fetch(`${apiUrl}wallet/goals/${goalId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      throw new Error('No se pudo eliminar la meta');
    }

    await loadGoals();
  };

  const contributeToGoal = async (
    goalId: number,
    amount: number,
    date: string,
  ) => {
    const token = Cookies.get('authToken');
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
