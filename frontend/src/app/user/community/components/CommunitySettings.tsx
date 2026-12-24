'use client';

import { useState } from 'react';
import {
  updateCommunity,
  deleteCommunity,
} from '@/app/services/communityServices';
import { CommunityBasic, CommunityUpdate } from '@/app/types/communities';
import { COMMUNITY_TOPICS } from '@/app/constants/communityTopics';
import { useConfirmation } from '@/app/hooks/useConfirmation';

interface CommunitySettingsProps {
  communities: CommunityBasic[];
  onUpdated: (community: CommunityBasic) => void;
  onDeleted: (communityId: number) => void;
}

export default function CommunitySettings({
  communities,
  onUpdated,
  onDeleted,
}: CommunitySettingsProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [formData, setFormData] = useState<CommunityUpdate>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const { confirm, dialog } = useConfirmation();

  const selectedCommunity = communities.find(
    (community) => community.id === selectedId,
  );

  const openSettings = (community: CommunityBasic) => {
    setSelectedId(community.id);
    setFormData({
      name: community.name,
      description: community.description ?? '',
      is_private: community.is_private ?? false,
      topics: community.topics ?? [],
    });
    setError(null);
    setSuccess(null);
  };

  const toggleTopic = (topic: string) => {
    setFormData((current) => ({
      ...current,
      topics: current.topics?.includes(topic)
        ? current.topics.filter((item) => item !== topic)
        : [...(current.topics ?? []), topic],
    }));
  };

  const saveSettings = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedCommunity || loading) return;

    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const updated = await updateCommunity(selectedCommunity.id, formData);
      onUpdated(updated);
      setSuccess('Los ajustes se guardaron correctamente.');
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudieron guardar los ajustes.',
      );
    } finally {
      setLoading(false);
    }
  };

  const removeCommunity = async () => {
    if (!selectedCommunity || loading) return;
    if (
      !(await confirm(
        `¿Seguro que quieres eliminar "${selectedCommunity.name}"? Esta acción no se puede deshacer.`,
        { destructive: true, confirmLabel: 'Eliminar comunidad' },
      ))
    ) return;

    setLoading(true);
    setError(null);
    try {
      await deleteCommunity(selectedCommunity.id);
      onDeleted(selectedCommunity.id);
      setSelectedId(null);
      setSuccess('La comunidad se eliminó correctamente.');
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo eliminar la comunidad.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mb-5 rounded-xl bg-bgComponents p-5">
      <h2 className="mb-3 text-xl font-bold">Ajustes de tus comunidades</h2>
      {communities.length === 0 ? (
        <p className="text-sm text-gray-300">
          Todavía no has creado comunidades.
        </p>
      ) : (
        <div className="space-y-3">
          <label
            className="block text-sm font-medium"
            htmlFor="community-settings"
          >
            Selecciona una comunidad
          </label>
          <select
            id="community-settings"
            value={selectedId ?? ''}
            onChange={(event) => {
              const community = communities.find(
                (item) => item.id === Number(event.target.value),
              );
              if (community) openSettings(community);
              else setSelectedId(null);
            }}
            className="w-full rounded bg-white p-2 text-black"
          >
            <option value="">Seleccionar...</option>
            {communities.map((community) => (
              <option key={community.id} value={community.id}>
                {community.name}
              </option>
            ))}
          </select>

          {selectedCommunity && (
            <form onSubmit={saveSettings} className="space-y-4">
              <div>
                <label
                  className="mb-1 block text-sm font-medium"
                  htmlFor="community-name"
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
                  className="w-full rounded bg-white p-2 text-black"
                />
              </div>
              <div>
                <label
                  className="mb-1 block text-sm font-medium"
                  htmlFor="community-description"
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
                  className="w-full rounded bg-white p-2 text-black"
                  rows={3}
                />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={formData.is_private ?? false}
                  onChange={(event) =>
                    setFormData((current) => ({
                      ...current,
                      is_private: event.target.checked,
                    }))
                  }
                />
                Comunidad privada
              </label>
              <fieldset>
                <legend className="mb-2 block text-sm font-medium">
                  Temas de interés
                </legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {COMMUNITY_TOPICS.map((topic) => (
                    <label
                      key={topic}
                      className="flex items-center gap-2 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={formData.topics?.includes(topic) ?? false}
                        onChange={() => toggleTopic(topic)}
                      />
                      {topic}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded bg-greenIn px-4 py-2 font-semibold text-white disabled:opacity-50"
                >
                  {loading ? 'Guardando...' : 'Guardar cambios'}
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={removeCommunity}
                  className="rounded bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  Eliminar comunidad
                </button>
              </div>
            </form>
          )}
        </div>
      )}
      {error && (
        <p role="alert" className="mt-3 text-red-400">
          {error}
        </p>
      )}
      {success && (
        <p role="status" className="mt-3 text-greenIn">
          {success}
        </p>
      )}
      {dialog}
    </section>
  );
}
