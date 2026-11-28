import React, { useRef, useState } from 'react';
import { useAuthContext } from '@/context/AuthProvider';
import * as z from 'zod';

import {
  categoryIncomeData,
  categorySpendData,
  getCategoryLabel,
} from '@/app/utils/categories';

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

type NewTransactionProps = {
  type: string;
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);

  const { token } = useAuthContext();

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
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (isSubmittingRef.current) {
      return;
    }

    if (!token) {
      console.error('No se encontró el token');
      return;
    }

    const result = newTransactionSchema.safeParse(transactionData);
    if (!result.success) {
      const firstError = result.error.issues[0]?.message;
      setFormError(firstError || 'Revisa los campos');
      return;
    } else {
      result.data;
    }

    const validData = result.data;

    const parsedAmount = Number(transactionData.amount);

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormError('El monto debe ser mayor a 0');
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);

    try {
      const response = await fetch(`${apiUrl}transactions/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ...validData, amount: parsedAmount }),
      });

      if (!response.ok) {
        throw new Error('Error al enviar los datos');
      }

      await response.json();

      if (onTransactionAdded) {
        onTransactionAdded();
      }

      setTransactionData({
        title: '',
        description: '',
        category: '',
        photo: '',
        date: '',
        type: type,
        amount: '',
      });
    } catch (error) {
      console.error('Error al enviar el formulario:', error);
      setFormError('No se pudo guardar la transacción. Intentá nuevamente.');
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div className="bg-bgComponents rounded-lg m-5">
        <p className="font-bold text-center my-2 text-2xl">{title}</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
          {formError && (
            <div className="p-1 text-red-600 bg-red-50 border border-red-200 rounded flex gap-2 justify-center">
              <span>{formError}</span>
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
