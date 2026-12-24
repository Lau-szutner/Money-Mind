'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  deleteCommunity,
  fetchCommunityMembers,
  getCommunityBySlug,
  transferCommunityOwnership,
  updateCommunity,
} from '@/app/services/communityServices';
import {
  Community,
  CommunityUpdate,
  UserCommunity,
} from '@/app/types/communities';
import { COMMUNITY_TOPICS } from '@/app/constants/communityTopics';
import { useAuthContext } from '@/context/AuthProvider';
import { useCommunityLayout } from '@/app/user/community/CommunityLayoutContext';
import { useConfirmation } from '@/app/hooks/useConfirmation';

export default function CommunitySettingsPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { user, isChecking } = useAuthContext();
  const { onCommunityUpdated, onCommunityDeleted } = useCommunityLayout();
  const { confirm, dialog } = useConfirmation();
  const [community, setCommunity] = useState<Community | null>(null);
  const [formData, setFormData] = useState<CommunityUpdate>({});
  const [members, setMembers] = useState<UserCommunity[]>([]);
  const [selectedOwnerId, setSelectedOwnerId] = useState('');
  const [transferOpen, setTransferOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [membersLoading, setMembersLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadCommunity = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getCommunityBySlug(slug);
        if (!cancelled) {
          setCommunity(data);
          setFormData({
            name: data.name,
            description: data.description ?? '',
            is_private: data.is_private,
            topics: data.topics ?? [],
          });
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'No se pudo cargar la comunidad',
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadCommunity();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const isOwner = Boolean(community && user && community.owner_id === user.id);

  const toggleTopic = (topic: string) => {
    setFormData((current) => ({
      ...current,
      topics: current.topics?.includes(topic)
        ? current.topics.filter((item) => item !== topic)
        : [...(current.topics ?? []), topic],
    }));
  };

  const saveSettings = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!community || !isOwner || saving) return;

    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await updateCommunity(community.id, formData);
      const updatedCommunity = { ...community, ...formData };
      setCommunity(updatedCommunity);
      onCommunityUpdated(updatedCommunity);
      setSuccess('Los ajustes se guardaron correctamente.');
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudieron guardar los ajustes',
      );
    } finally {
      setSaving(false);
    }
  };

  const removeCommunity = async () => {
    if (!community || !isOwner || saving) return;
    if (
      !(await confirm(
        `¿Seguro que quieres eliminar "${community.name}"? Esta acción no se puede deshacer.`,
        { destructive: true, confirmLabel: 'Eliminar comunidad' },
      ))
    ) return;

    setSaving(true);
    setError(null);
    try {
      await deleteCommunity(community.id);
      onCommunityDeleted(community.id);
      router.push('/user/community');
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo eliminar la comunidad',
      );
    } finally {
      setSaving(false);
    }
  };

  const openTransfer = async () => {
    if (!community || !isOwner || membersLoading) return;
    if (transferOpen) {
      setTransferOpen(false);
      return;
    }

    setTransferOpen(true);
    setMembersLoading(true);
    setError(null);
    try {
      const communityMembers = await fetchCommunityMembers(community.id);
      setMembers(
        communityMembers.filter((member) => member.user_id !== user?.id),
      );
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudieron cargar los miembros',
      );
    } finally {
      setMembersLoading(false);
    }
  };

  const transferOwnership = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!community || !isOwner || !selectedOwnerId || saving) return;

    const newOwnerId = Number(selectedOwnerId);
    const selectedMember = members.find(
      (member) => member.user_id === newOwnerId,
    );
    if (!selectedMember) {
      setError('Selecciona un miembro válido');
      return;
    }
    if (
      !(await confirm(
        `¿Transferir la propiedad a ${selectedMember.User?.name ?? 'este miembro'}? Dejarás de ser propietario.`,
        { confirmLabel: 'Transferir' },
      ))
    ) {
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await transferCommunityOwnership(community.id, newOwnerId);
      onCommunityUpdated({ ...community, owner_id: newOwnerId });
      router.push(`/user/community/${encodeURIComponent(slug)}`);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo transferir la propiedad',
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading || isChecking) {
    return <p>Cargando ajustes de la comunidad...</p>;
  }

  if (!community || (error && !isOwner)) {
    return (
      <div className="rounded-xl bg-bgComponents p-6">
        <p role="alert" className="text-red-400">
          {error ?? 'Comunidad no encontrada'}
        </p>
        <Link
          href="/user/community"
          className="mt-4 inline-flex text-greenIn hover:underline"
        >
          Volver a comunidades
        </Link>
      </div>
    );
  }

  if (!isOwner) {
    return (
      <div className="rounded-xl bg-bgComponents p-6">
        <p role="alert" className="text-red-400">
          Solo el propietario puede configurar esta comunidad.
        </p>
        <Link
          href={`/user/community/${encodeURIComponent(slug)}`}
          className="mt-4 inline-flex text-greenIn hover:underline"
        >
          Volver al dashboard
        </Link>
      </div>
    );
  }

  return (
    <main className="space-y-5">
      <Link
        href={`/user/community/${encodeURIComponent(slug)}`}
        className="inline-flex text-sm text-greenIn hover:underline"
      >
        ← Volver a la comunidad
      </Link>

      <section className="rounded-xl border border-red-900/40 bg-bgComponents p-6">
        <h1 className="mb-5 text-2xl font-bold">Ajustes de {community.name}</h1>
        <form onSubmit={saveSettings} className="space-y-5">
          <div>
            <label
              htmlFor="community-name"
              className="mb-1 block text-sm font-medium"
            >
              Nombre
            </label>
            <input
              id="community-name"
              value={formData.name ?? ''}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
              required
              className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-white placeholder-gray-400 focus:border-greenIn focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="community-description"
              className="mb-1 block text-sm font-medium"
            >
              Descripción
            </label>
            <textarea
              id="community-description"
              value={formData.description ?? ''}
              onChange={(event) =>
                setFormData((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              rows={4}
              className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-white placeholder-gray-400 focus:border-greenIn focus:outline-none"
            />
          </div>
          <div className="flex items-center justify-between gap-4 rounded-lg border border-neutral-800 bg-neutral-900/50 p-4">
            <div>
              <label
                htmlFor="community-private"
                className="block text-sm font-medium text-white"
              >
                Comunidad privada
              </label>
              <p className="text-xs text-gray-400">
                Solo los miembros aprobados pueden ver y publicar.
              </p>
            </div>
            <button
              id="community-private"
              type="button"
              role="switch"
              aria-checked={formData.is_private ?? false}
              onClick={() =>
                setFormData((current) => ({
                  ...current,
                  is_private: !(current.is_private ?? false),
                }))
              }
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none ${
                formData.is_private ? 'bg-greenIn' : 'bg-neutral-700'
              }`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                  formData.is_private ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
          <fieldset>
            <legend className="mb-2.5 block text-sm font-medium">
              Temas de interés
            </legend>
            <div className="flex flex-wrap gap-2">
              {COMMUNITY_TOPICS.map((topic) => {
                const selected = formData.topics?.includes(topic) ?? false;
                return (
                  <button
                    key={topic}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleTopic(topic)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                      selected
                        ? 'border-greenIn bg-greenIn/15 text-greenIn'
                        : 'border-neutral-700 bg-neutral-900 text-gray-300 hover:border-neutral-500 hover:text-white'
                    }`}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <button
            type="submit"
            disabled={saving}
            className="rounded bg-greenIn px-4 py-2 font-semibold text-white disabled:opacity-50"
          >
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </button>
        </form>
        {success && (
          <p role="status" className="mt-3 text-greenIn">
            {success}
          </p>
        )}
      </section>

      <section className="rounded-xl border border-red-900/40 bg-bgComponents p-6">
        <h2 className="mb-3 text-xl font-bold">Propiedad y eliminación</h2>
        <p className="mb-4 text-sm text-gray-300">
          La transferencia asigna el control a otro miembro activo. La
          eliminación no se puede deshacer.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={openTransfer}
            disabled={saving || membersLoading}
            className="rounded bg-neutral-700 px-4 py-2 font-semibold text-white hover:bg-neutral-600 disabled:opacity-50"
          >
            Cambiar propietario
          </button>
          <button
            type="button"
            onClick={removeCommunity}
            disabled={saving}
            className="rounded bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
          >
            Eliminar comunidad
          </button>
        </div>
        {transferOpen && (
          <form
            onSubmit={transferOwnership}
            className="mt-4 space-y-3 rounded-lg border border-neutral-600 p-4"
          >
            <label
              htmlFor="community-new-owner"
              className="block text-sm font-medium"
            >
              Nuevo propietario
            </label>
            {membersLoading ? (
              <p className="text-sm text-gray-300">Cargando miembros...</p>
            ) : members.length === 0 ? (
              <p className="text-sm text-gray-300">
                No hay otros miembros activos a quienes transferir la propiedad.
              </p>
            ) : (
              <>
                <select
                  id="community-new-owner"
                  value={selectedOwnerId}
                  onChange={(event) => setSelectedOwnerId(event.target.value)}
                  required
                  className="w-full rounded bg-white p-2 text-black"
                >
                  <option value="">Selecciona un miembro...</option>
                  {members.map((member) => (
                    <option key={member.user_id} value={member.user_id}>
                      {member.User?.name ?? `Miembro ${member.user_id}`}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded bg-greenIn px-4 py-2 font-semibold text-white disabled:opacity-50"
                >
                  {saving ? 'Transfiriendo...' : 'Confirmar transferencia'}
                </button>
              </>
            )}
          </form>
        )}
      </section>

      {error && (
        <p role="alert" className="text-red-400">
          {error}
        </p>
      )}
      {dialog}
    </main>
  );
}
