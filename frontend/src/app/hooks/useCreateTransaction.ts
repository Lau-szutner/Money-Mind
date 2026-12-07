import { useRef, useState } from 'react';
import { useAuthContext } from '@/context/AuthProvider';

export type NewTransactionData = {
  title: string;
  description: string;
  category: string;
  date: string;
  amount: number;
  type: 'income' | 'expense';
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL;

export const useCreateTransaction = (onSuccess: () => void) => {
  const { token } = useAuthContext();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const isSubmittingRef = useRef(false);

  const submitTransaction = async (data: NewTransactionData) => {
    if (isSubmittingRef.current) {
      return;
    }

    if (!token) {
      setError('No se encontró el token');
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setError('');

    try {
      const response = await fetch(`${apiUrl}transactions/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Error al enviar los datos');
      }

      onSuccess();
    } catch (error) {
      console.error('Error al enviar la transacción:', error);
      setError('No se pudo guardar la transacción. Intentá nuevamente.');
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return {
    submitTransaction,
    isSubmitting,
    error,
    clearError: () => setError(''),
  };
};
