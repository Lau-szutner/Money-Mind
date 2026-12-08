'use client';

import { React, useState } from 'react';
import FormRegister from './components/FormRegister';
import DoLogin from './components/DoLogin';

export default function Login() {
  const [hasAccount, setHasAccount] = useState(false);

  return (
    <div className="flex flex-col h-full w-full items-center justify-center">
      {hasAccount ? (
        <DoLogin hasAccount={() => setHasAccount(false)}></DoLogin>
      ) : (
        <FormRegister hasAccount={() => setHasAccount(true)}></FormRegister>
      )}
    </div>
  );
}
