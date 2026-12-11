'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import InputField from '../login/components/InputField';

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!token) {
      setError('El enlace de restablecimiento no es válido');
      return;
    }
    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres');
      return;
    }
    if (password !== confirmation) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${apiUrl.replace(/\/+$/, '')}/auth/reset-password`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token, password }),
        },
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'No se pudo restablecer la contraseña');
      }

      setMessage(data.message);
      setTimeout(() => router.push('/login'), 1500);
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
        className="bg-bgComponents rounded-lg text-xl grid items-center w-11/12 p-5 gap-5 lg:w-4/12"
      >
        <h1 className="loginFormTitle">Crear contraseña nueva</h1>

        <InputField
          label="Contraseña nueva"
          name="password"
          type="password"
          placeholder="Mínimo 8 caracteres"
          value={password}
          onChange={(_, value) => setPassword(value)}
        />
        <InputField
          label="Confirmar contraseña"
          name="confirmation"
          type="password"
          placeholder="Repetí la contraseña"
          value={confirmation}
          onChange={(_, value) => setConfirmation(value)}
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
          {loading ? 'Actualizando...' : 'Actualizar contraseña'}
        </button>

        <Link href="/login" className="text-center font-bold hover:underline">
          Volver a iniciar sesión
        </Link>
      </form>
    </main>
  );
}

export default function ResetPassword() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  );
}
