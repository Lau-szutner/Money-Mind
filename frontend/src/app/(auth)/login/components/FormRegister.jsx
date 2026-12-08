'use client';

import React, { useState } from 'react';
import InputField from './InputField';
import TermsAndConditionsModal from '@/app/(auth)/login/components/TermsAndConditionsModal';

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/';

const FormRegister = ({ hasAccount }) => {
  const [showTerms, setShowTerms] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    password: '',
    Rpassword: '',
  });

  const handleChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.Rpassword) {
      return;
    }

    try {
      const response = await fetch(`${apiUrl}auth/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          name: formData.name,
          password: formData.password,
        }),
      });

      if (response.ok) {
        // Llamar a hasAccount para cambiar la pantalla
        hasAccount();
      } else {
        console.error(response.status, response.statusText);
      }
    } catch (error) {
      console.error('Error en la petición:', error);
    }
  };

  return (
    <form
      onSubmit={handleRegister}
      className="rounded-lg flex flex-col w-11/12 p-5 gap-5 lg:w-4/12 bg-bgComponents"
    >
      <h1 className="text-heading-lg text-center">Registro</h1>

      <InputField
        label="Correo electrónico"
        name="email"
        type="email"
        placeholder="Ingresá tu correo electrónico"
        value={formData.email}
        onChange={handleChange}
      />

      <InputField
        label="Nombre"
        name="name"
        type="text"
        placeholder="Ingresá tu nombre"
        value={formData.name}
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

      <InputField
        label="Repetir contraseña"
        name="Rpassword"
        type="password"
        placeholder="Repetí tu contraseña"
        value={formData.Rpassword}
        onChange={handleChange}
      />

      <div className="flex items-center gap-1">
        <label htmlFor="acceptTerms" className="flex items-center gap-2">
          <input id="acceptTerms" type="checkbox" required /> Acepto los
        </label>
        <button
          type="button"
          className="cursor-pointer text-greenIn "
          onClick={() => setShowTerms(true)}
        >
          términos y condiciones
        </button>
      </div>
      <button
        type="submit"
        className="p-2 bg-greenIn text-white rounded w-full"
      >
        Registrarse
      </button>

      <div className="flex gap-3 justify-center">
        <p>¿Ya tenés una cuenta?</p>
        <button
          type="button"
          className="font-bold cursor-pointer"
          onClick={hasAccount}
        >
          Iniciar sesión
        </button>
      </div>

      {showTerms && (
        <TermsAndConditionsModal onClose={() => setShowTerms(false)} />
      )}

      {/* <button
        type="button"
        className="p-2 bg-blue-500 text-white rounded w-full bg-greenIn"
        
      >
        Login
      </button> */}
    </form>
  );
};

export default FormRegister;
