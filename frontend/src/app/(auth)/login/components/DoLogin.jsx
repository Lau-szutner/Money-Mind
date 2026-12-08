'use client';

import React, { useState } from 'react';
import InputField from './InputField';
import { useRouter } from 'next/navigation';
import { useAuthContext } from '@/context/AuthProvider';

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/';

const DoLogin = ({ hasAccount }) => {
  const [userNotFound, setUserNotFound] = useState(false);
  const [passwordIncorrect, setPasswordIncorrect] = useState(false);
  const router = useRouter();

  const { login } = useAuthContext();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleDoLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${apiUrl}auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        login(data.token, data.user);

        router.push('/user/wallet');
      } else {
        console.log('Server responded with error:', data);

        if (data.error === 'No se encontró el usuario') {
          setUserNotFound(true);
          setTimeout(() => {
            setUserNotFound(false);
          }, 4000);
        } else if (data.error === 'La contraseña es incorrecta') {
          setPasswordIncorrect(true);
          setTimeout(() => {
            setPasswordIncorrect(false);
          }, 4000);
        }

        // console.error('Login error:', data);
      }
    } catch (error) {
      console.error('Error al iniciar sesión:', error);
    }
  };

  return (
    <form
      onSubmit={handleDoLogin}
      className="bg-bgComponents rounded-lg grid items-center w-11/12 p-5 gap-5 lg:w-4/12"
    >
      <h1 className="text-heading-lg text-center">Iniciar sesión</h1>
      <InputField
        label="Correo electrónico"
        name="email"
        type="email"
        placeholder="Ingresá tu correo electrónico"
        value={formData.email}
        onChange={handleChange}
      />
      <InputField
        label="Contraseña"
        name="password"
        type="password"
        placeholder="Ingresá tu contraseña"
        value={formData.password}
        onChange={handleChange}
      />
      <div className="w-full grid place-items-center gap-2 md:grid-cols-2 md">
        <label className="flex items-center gap-2 md:justify-self-start">
          Recordarme
          <input type="checkbox" />
        </label>
        <button
          type="button"
          className="hover:underline md:justify-self-end cursor-pointer"
          onClick={() => router.push('/forgot-password')}
        >
          ¿Olvidaste tu contraseña?
        </button>
      </div>
      {userNotFound && (
        <div className="bg-redSpend p-3 rounded-md text-center">
          No encontramos ese usuario. Ingresá un usuario válido.
        </div>
      )}
      {passwordIncorrect && (
        <div className="bg-redSpend p-3 rounded-md text-center">
          La contraseña es incorrecta. Ingresá una contraseña válida.
        </div>
      )}
      {/* // TODO: Cambiarlo o no a negro? y bold? */}
      <button
        type="submit"
        className="p-2 bg-greenIn text-white rounded w-full cursor-pointer"
      >
        Iniciar sesión
      </button>
      <div className="flex gap-3 justify-center">
        <p>¿No tenés una cuenta?</p>
        <button
          type="button"
          className="font-bold cursor-pointer"
          onClick={hasAccount}
        >
          Registrarse
        </button>
      </div>
    </form>
  );
};

export default DoLogin;
