'use client';

import { useState, type FormEvent } from 'react';
import type { NewGoalInput } from '@/app/types/goalTypes';

type GoalFormProps = {
  onCreateGoal: (goal: NewGoalInput) => Promise<void>;
};

export const GoalForm = ({ onCreateGoal }: GoalFormProps) => {
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  // const [targetDate, setTargetDate] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedAmount = Number(targetAmount);

    if (!title.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Completá un nombre y un monto objetivo válido');
      return;
    }

    setIsSubmitting(true);
    setError('');
    try {
      await onCreateGoal({
        title: title.trim(),
        targetAmount: parsedAmount,
        // targetDate,
      });
      setTitle('');
      setTargetAmount('');
      // setTargetDate('');
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'No se pudo crear la meta',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      className="mx-auto mt-4 flex max-w-md flex-col gap-2"
      onSubmit={handleSubmit}
    >
      <input
        className="w-full rounded bg-foreground p-2 text-center text-gray-600 placeholder:text-gray-500"
        placeholder="Nombre de la meta"
        value={title}
        onChange={(event) => {
          setTitle(event.target.value);
          setError('');
        }}
        required
      />
      <input
        className="w-full rounded bg-foreground p-2 text-center text-gray-600 placeholder:text-gray-500"
        type="number"
        min="0.01"
        step="0.01"
        placeholder="Monto objetivo"
        value={targetAmount}
        onChange={(event) => {
          setTargetAmount(event.target.value);
          setError('');
        }}
        required
      />
      {/* <input
        className="w-full rounded bg-foreground p-2 text-center text-gray-600"
        type="date"
        value={targetDate}
        onChange={(event) => setTargetDate(event.target.value)}
      /> */}
      {error && (
        <p className="text-center text-sm text-red-400" role="alert">
          {error}
        </p>
      )}
      <button
        className="w-full rounded bg-greenIn py-2 font-semibold text-white shadow-custom disabled:opacity-60"
        type="submit"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Guardando...' : 'Agregar meta'}
      </button>
    </form>
  );
};
