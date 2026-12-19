'use client';

import { useEffect } from 'react';

const TermsAndConditionsModal = ({ onClose }) => {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="terms-title"
        className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-bgComponents p-6 text-textMain shadow-xl"
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id="terms-title" className="text-heading-lg">
            Términos y condiciones
          </h2>
          <button
            type="button"
            aria-label="Cerrar términos y condiciones"
            onClick={onClose}
            className="cursor-pointer rounded px-2 text-2xl leading-none hover:bg-black/10"
          >
            &times;
          </button>
        </div>

        <p className="mb-4 text-sm text-gray-600">
          Este texto es un ejemplo informativo y debe revisarse antes de
          publicarse como documento legal.
        </p>

        <div className="space-y-4">
          <section>
            <h3 className="font-bold">1. Uso de Money Mind</h3>
            <p>
              Money Mind te ayuda a organizar tus ingresos, gastos y
              presupuestos personales. Al crear una cuenta, aceptás usar la
              aplicación de forma responsable y brindar información correcta
              sobre tu cuenta.
            </p>
          </section>

          <section>
            <h3 className="font-bold">2. Tus datos y tu cuenta</h3>
            <p>
              Sos responsable de mantener la confidencialidad de tus
              credenciales y de la actividad realizada desde tu cuenta. Usamos
              la información que ingresás para ofrecer las funciones de gestión
              financiera de la aplicación.
            </p>
          </section>

          <section>
            <h3 className="font-bold">3. Información financiera</h3>
            <p>
              Los registros y resúmenes de Money Mind son herramientas de
              organización personal y dependen de los datos que cargues. No
              constituyen asesoramiento financiero, contable ni impositivo.
            </p>
          </section>

          <section>
            <h3 className="font-bold">4. Uso responsable y cambios</h3>
            <p>
              No uses la aplicación para actividades ilegales ni intentes
              afectar su funcionamiento. Podemos actualizar estas condiciones;
              si los cambios son relevantes, procuraremos comunicarlos dentro de
              la aplicación.
            </p>
          </section>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 rounded bg-greenIn px-4 py-2 text-white"
        >
          Cerrar
        </button>
      </section>
    </div>
  );
};

export default TermsAndConditionsModal;
