'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  fetchCommunityJoinRequests,
  getCommunityBySlug,
  reviewCommunityJoinRequest,
} from '@/app/services/communityServices';
import {
  Community,
  CommunityJoinRequest,
} from '@/app/types/communities';
import { useAuthContext } from '@/context/AuthProvider';

export default function CommunityModerationPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user, isChecking } = useAuthContext();
  const [community, setCommunity] = useState<Community | null>(null);
  const [requests, setRequests] = useState<CommunityJoinRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyUserId, setBusyUserId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [accessDenied, setAccessDenied] = useState(false);

  const loadDashboard = useCallback(async () => {
    if (isChecking) return;
    if (!user) {
      setError('Inicia sesión para administrar esta comunidad.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setAccessDenied(false);
    try {
      const communityData = await getCommunityBySlug(slug);
      if (Number(communityData.owner_id) !== Number(user.id)) {
        setCommunity(communityData);
        setAccessDenied(true);
        return;
      }

      const pendingRequests = await fetchCommunityJoinRequests(
        communityData.id,
      );
      setCommunity(communityData);
      setRequests(pendingRequests);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo cargar el panel de moderación.',
      );
    } finally {
      setLoading(false);
    }
  }, [isChecking, slug, user]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const handleRequest = async (
    request: CommunityJoinRequest,
    action: 'approve' | 'reject',
  ) => {
    if (!community || busyUserId !== null) return;
    if (
      action === 'reject' &&
      !window.confirm(
        `¿Rechazar la solicitud de ${request.User?.name ?? 'este usuario'}?`,
      )
    ) {
      return;
    }

    setBusyUserId(request.user_id);
    setError(null);
    setNotice(null);
    try {
      const result = await reviewCommunityJoinRequest(
        community.id,
        request.user_id,
        action,
      );
      setRequests((current) =>
        current.filter((item) => item.user_id !== request.user_id),
      );
      setNotice(result.message);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo revisar la solicitud.',
      );
    } finally {
      setBusyUserId(null);
    }
  };

  if (loading || isChecking) {
    return <p>Cargando solicitudes...</p>;
  }

  return (
    <main className="space-y-5">
      <Link
        href={`/user/community/${encodeURIComponent(slug)}`}
        className="inline-flex text-greenIn hover:underline"
      >
        ← Volver a la comunidad
      </Link>

      {accessDenied ? (
        <section className="rounded-xl bg-bgComponents p-6">
          <h1 className="mb-2 text-2xl font-bold">Acceso restringido</h1>
          <p>Solo el propietario puede revisar solicitudes de ingreso.</p>
        </section>
      ) : (
        <section className="rounded-xl bg-bgComponents p-6">
          <h1 className="mb-2 text-2xl font-bold">
            Solicitudes de {community?.name ?? 'la comunidad'}
          </h1>
          <p className="mb-5 text-sm text-gray-300">
            Acepta a quienes podrán participar o rechaza las solicitudes que no
            correspondan.
          </p>

          {error && (
            <p role="alert" className="mb-4 text-red-400">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="mb-4 text-greenIn">
              {notice}
            </p>
          )}

          {requests.length === 0 ? (
            <p className="text-gray-300">
              No hay solicitudes pendientes en este momento.
            </p>
          ) : (
            <ul className="space-y-3">
              {requests.map((request) => (
                <li
                  key={request.user_id}
                  className="flex flex-col gap-3 rounded-lg border border-neutral-700 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold">
                      {request.User?.name ?? `Usuario ${request.user_id}`}
                    </p>
                    <p className="text-sm text-gray-400">
                      Solicitó acceso el{' '}
                      {new Date(request.joined_at).toLocaleDateString('es-AR')}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={busyUserId !== null}
                      onClick={() => void handleRequest(request, 'approve')}
                      className="rounded bg-greenIn px-4 py-2 font-semibold text-black disabled:opacity-50"
                    >
                      {busyUserId === request.user_id
                        ? 'Procesando...'
                        : 'Aceptar'}
                    </button>
                    <button
                      type="button"
                      disabled={busyUserId !== null}
                      onClick={() => void handleRequest(request, 'reject')}
                      className="rounded bg-red-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
                    >
                      Rechazar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={() => void loadDashboard()}
            className="mt-5 rounded bg-neutral-700 px-4 py-2 hover:bg-neutral-600"
          >
            Actualizar solicitudes
          </button>
        </section>
      )}
    </main>
  );
}
