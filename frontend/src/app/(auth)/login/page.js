'use client';

import { React, useState } from 'react';
import FormRegister from './components/FormRegister';
import DoLogin from './components/DoLogin';

export default function Login() {
  const [hasAccount, setHasAccount] = useState(false);

  return (
    <div className="fixed inset-x-0 top-16 bottom-0 grid place-items-center overflow-y-auto px-4 py-6">
      {hasAccount ? (
        <DoLogin hasAccount={() => setHasAccount(false)} />
      ) : (
        <FormRegister hasAccount={() => setHasAccount(true)} />
      )}
    </div>
  );
}
