'use client';

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="grid min-h-[50vh] place-items-center p-6 text-center text-white">
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Algo salió mal</h1>
        <p>No se pudo cargar esta pantalla. Intentá nuevamente.</p>
        <button
          type="button"
          onClick={reset}
          className="rounded-md bg-greenIn px-4 py-2 font-semibold text-black"
        >
          Reintentar
        </button>
      </div>
    </main>
  );
}
