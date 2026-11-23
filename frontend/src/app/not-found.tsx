import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="grid min-h-[50vh] place-items-center p-6 text-center text-white">
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">Página no encontrada</h1>
        <p>La página que buscás no existe o fue movida.</p>
        <Link
          href="/"
          className="inline-block rounded-md bg-greenIn px-4 py-2 font-semibold text-black"
        >
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
