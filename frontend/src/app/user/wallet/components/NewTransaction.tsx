import React, { useState } from 'react';
import * as z from 'zod';

import {
  categoryIncomeData,
  categorySpendData,
  getCategoryLabel,
} from '@/app/utils/categories';

import { useCreateTransaction } from '@/app/hooks/useCreateTransaction';

type NewTransactionProps = {
  type: 'income' | 'expense';
  title: string;
  onTransactionAdded: () => void;
};

const newTransactionSchema = z.object({
  title: z.string().trim().min(1, 'El título es obligatorio'),
  description: z.string().trim().min(1, 'La descripción es obligatoria'),
  category: z.string().min(1, 'La categoría es obligatoria'),
  date: z.string().min(1, 'La fecha es obligatoria'),
  amount: z.coerce.number().gt(0, { message: 'El monto debe ser mayor a 0' }),
  type: z.enum(['income', 'expense']),
});

export const NewTransaction = ({
  type,
  title,
  onTransactionAdded,
}: NewTransactionProps) => {
  const [transactionData, setTransactionData] = useState({
    title: '',
    description: '',
    category: '',
    photo: '',
    date: '',
    type: type,
    amount: '',
  });

  const [formError, setFormError] = useState('');

  const {
    submitTransaction,
    isSubmitting,
    error: submitError,
    clearError,
  } = useCreateTransaction(() => {
    setTransactionData({
      title: '',
      description: '',
      category: '',
      photo: '',
      date: '',
      type,
      amount: '',
    });
    onTransactionAdded();
  });

  const handleChangeData = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = event.target;
    setTransactionData((prevData) => ({
      ...prevData,
      [name]: value,
    }));

    if (formError) {
      setFormError('');
    }
    clearError();
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const result = newTransactionSchema.safeParse(transactionData);

    if (!result.success) {
      const firstError = result.error.issues[0]?.message;
      setFormError(firstError || 'Revisa los campos');
      return;
    }

    await submitTransaction(result.data);
  };

  const displayedError = formError || submitError;

  return (
    <div>
      <div className="bg-bgComponents rounded-lg m-5">
        <p className="font-bold text-center my-2 text-2xl">{title}</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
          {displayedError && (
            <div className="p-1 text-red-600 bg-red-50 border border-red-200 rounded flex gap-2 justify-center">
              <span>{displayedError}</span>
            </div>
          )}

          <input
            type="text"
            className="p-1 rounded w-full text-gray-500 text-center bg-foreground placeholder:text-gray-500"
            placeholder="Título"
            name="title"
            value={transactionData.title}
            onChange={handleChangeData}
          />
          <input
            type="text"
            className="p-1 rounded w-full text-gray-500 text-center bg-foreground placeholder:text-gray-500"
            placeholder="Descripción"
            name="description"
            value={transactionData.description}
            onChange={handleChangeData}
          />

          <select
            name="category"
            className="p-1 rounded w-full text-gray-500 text-center bg-foreground"
            value={transactionData.category}
            onChange={handleChangeData}
          >
            <option value="">Seleccionar categoría</option>
            {type === 'income'
              ? categoryIncomeData.map((category, index) => (
                  <option value={category} key={index}>
                    {getCategoryLabel(category)}
                  </option>
                ))
              : categorySpendData.map((category, index) => (
                  <option value={category} key={index}>
                    {getCategoryLabel(category)}
                  </option>
                ))}
          </select>

          <input
            type="date"
            className="p-1 rounded w-full text-gray-500 text-center bg-foreground [&::-webkit-datetime-edit]:justify-center [&::-webkit-datetime-edit]:flex"
            placeholder="Fecha"
            name="date"
            value={transactionData.date}
            onChange={handleChangeData}
          />
          <input
            type="number"
            className="p-1 rounded w-full text-gray-500 text-center bg-foreground placeholder:text-gray-500"
            placeholder="Monto"
            name="amount"
            value={transactionData.amount}
            onChange={handleChangeData}
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className={`py-1 px-10 rounded w-full text-white font-semibold shadow-custom ${
              type === 'income' ? 'bg-greenIn' : 'bg-redSpend'
            } ${isSubmitting ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            {isSubmitting ? 'Guardando…' : 'Agregar'}
          </button>
        </form>
      </div>
    </div>
  );
};
