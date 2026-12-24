'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

type ConfirmationOptions = {
  title?: string;
  confirmLabel?: string;
  destructive?: boolean;
  inputLabel?: string;
};

type DialogRequest = Required<
  Pick<ConfirmationOptions, 'title' | 'confirmLabel' | 'destructive'>
> & {
  message: string;
  inputLabel?: string;
};

export const useConfirmation = () => {
  const [request, setRequest] = useState<DialogRequest | null>(null);
  const [inputValue, setInputValue] = useState('');
  const resolveRequest = useRef<((value: string | null) => void) | null>(null);

  const ask = (
    message: string,
    options: ConfirmationOptions = {},
  ): Promise<string | null> => {
    setInputValue('');
    setRequest({
      message,
      title: options.title ?? 'Confirmar acción',
      confirmLabel:
        options.confirmLabel ?? (options.inputLabel ? 'Continuar' : 'Confirmar'),
      destructive: options.destructive ?? false,
      inputLabel: options.inputLabel,
    });
    return new Promise((resolve) => {
      resolveRequest.current = resolve;
    });
  };

  const confirm = async (
    message: string,
    options: ConfirmationOptions = {},
  ) => (await ask(message, options)) !== null;

  const prompt = (message: string, options: ConfirmationOptions) =>
    ask(message, options);

  const finish = useCallback((value: string | null) => {
    resolveRequest.current?.(value);
    resolveRequest.current = null;
    setRequest(null);
  }, []);

  useEffect(() => {
    if (!request) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finish(null);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [finish, request]);

  const dialog = request ? (
    <div
      className="fixed inset-0 z-[100] grid place-items-center bg-black/70 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) finish(null);
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirmation-dialog-title"
        aria-describedby="confirmation-dialog-message"
        className="w-full max-w-md rounded-xl border border-neutral-700 bg-bgComponents p-5 text-white shadow-2xl"
      >
        <h2 id="confirmation-dialog-title" className="mb-2 text-lg font-bold">
          {request.title}
        </h2>
        <p id="confirmation-dialog-message" className="text-sm text-gray-300">
          {request.message}
        </p>
        {request.inputLabel && (
          <label className="mt-4 block text-sm">
            <span className="mb-1 block">{request.inputLabel}</span>
            <input
              autoFocus
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              className="w-full rounded-md border border-neutral-600 bg-neutral-900 px-3 py-2 text-white focus:border-greenIn focus:outline-none"
            />
          </label>
        )}
        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            autoFocus={!request.inputLabel}
            onClick={() => finish(null)}
            className="rounded-md bg-neutral-700 px-4 py-2 text-sm font-semibold hover:bg-neutral-600"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => finish(inputValue)}
            className={`rounded-md px-4 py-2 text-sm font-semibold text-white ${
              request.destructive
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-greenIn hover:brightness-110'
            }`}
          >
            {request.confirmLabel}
          </button>
        </div>
      </section>
    </div>
  ) : null;

  return { confirm, prompt, dialog };
};
