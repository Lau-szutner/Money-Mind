'use client';

import { useState } from 'react';
import Link from 'next/link';
import InputField from '@/app/(auth)/login/components/InputField';

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const response = await fetch(
        `${apiUrl.replace(/\/+$/, '')}/auth/forgot-password`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        },
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'No se pudo enviar el enlace');
      }

      setMessage(data.message);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex h-full w-full items-center justify-center">
      <form
        onSubmit={handleSubmit}
        className="bg-bgComponents rounded-lg  grid items-center w-11/12 p-5 gap-5 lg:w-4/12"
      >
        <h1 className="text-center text-heading font-bold">
          ¿Olvidaste tu contraseña?
        </h1>
        <p className="text-base">
          Ingresá tu correo y te enviaremos un enlace para crear una contraseña
          nueva.
        </p>

        <InputField
          label="Correo electrónico"
          name="email"
          type="email"
          placeholder="Ingresá tu correo electrónico"
          value={email}
          onChange={(_, value) => setEmail(value)}
        />

        {error && (
          <div className="bg-redSpend p-3 rounded-md text-center">{error}</div>
        )}
        {message && (
          <div className="bg-greenIn/20 p-3 rounded-md text-center">
            {message}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="p-2 bg-greenIn text-white rounded w-full cursor-pointer disabled:opacity-60"
        >
          {loading ? 'Enviando...' : 'Enviar enlace'}
        </button>

        <Link href="/login" className="text-center font-bold hover:underline">
          Volver a iniciar sesión
        </Link>
      </form>
    </main>
  );
}
