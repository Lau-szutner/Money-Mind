'use client';

import { useState } from 'react';
import { CommunityCreate } from '@/app/types/communities';
import { COMMUNITY_TOPICS } from '@/app/constants/communityTopics';

interface NewCommunityProps {
  onClose: () => void;
  onSubmit: (data: CommunityCreate) => Promise<void>;
}

export const NewCommunity = ({ onClose, onSubmit }: NewCommunityProps) => {
  const [formData, setFormData] = useState<CommunityCreate>({
    name: '',
    slug: '',
    description: '',
    is_private: false,
    topics: [],
  });
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value, type } = e.target;
    setFormData({
      ...formData,
      [name]:
        type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSubmitError(null);
    try {
      await onSubmit(formData);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'No se pudo crear la comunidad',
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleTopic = (topic: string) => {
    setFormData((current) => ({
      ...current,
      topics: current.topics?.includes(topic)
        ? current.topics.filter((item) => item !== topic)
        : [...(current.topics ?? []), topic],
    }));
  };

  return (
    <div className="mb-5 rounded-xl bg-bgComponents p-5">
      <h1 className="text-xl font-bold mb-5">Crear Nueva Comunidad</h1>
      {submitError && (
        <p role="alert" className="mb-4 text-red-400">
          {submitError}
        </p>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium">Nombre</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full p-2 rounded text-black resize-none bg-white"
          />
        </div>
        {/* <div>
          <label className="block text-sm font-medium">
            URL personalizada (opcional)
          </label>
          <input
            type="text"
            name="slug"
            value={formData.slug}
            onChange={handleChange}
            className="w-full p-2 rounded text-black resize-none bg-white"
          />
        </div> */}
        <div>
          <label className="block text-sm font-medium">Descripción</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="w-full p-2 rounded text-black resize-none bg-white"
          />
        </div>
        <fieldset>
          <legend className="mb-2 block text-sm font-medium">
            Temas de interés
          </legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {COMMUNITY_TOPICS.map((topic) => (
              <label key={topic} className="flex items-center gap-2 text-sm">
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
        <div>
          <label className="flex items-center">
            <input
              type="checkbox"
              name="is_private"
              checked={formData.is_private}
              onChange={handleChange}
              className="mr-2"
            />
            Comunidad privada
          </label>
        </div>

        {/* MARK: O&C buttons
         */}
        <div className="grid md:grid-cols-2 gap-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-greenIn text-white p-2 rounded hover:bg-green-600 disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Creando...' : 'Crear Comunidad'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded transition cursor-pointer"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
};
