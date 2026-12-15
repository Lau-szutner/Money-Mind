'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  discoverCommunities,
  joinCommunity,
} from '@/app/services/communityServices';
import {
  CommunityDiscoveryResponse,
  DiscoverableCommunity,
} from '@/app/types/communities';
import { useCommunityLayout } from '@/app/user/community/CommunityLayoutContext';

const PAGE_SIZE = 12;

export default function DiscoverCommunitiesPage() {
  const { onMembershipChange } = useCommunityLayout();
  const [communities, setCommunities] = useState<DiscoverableCommunity[]>([]);
  const [topics, setTopics] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [topic, setTopic] = useState('');
  const [sort, setSort] = useState<
    'members' | 'posts' | 'active' | 'recent'
  >('members');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [nextOffset, setNextOffset] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [busyCommunityId, setBusyCommunityId] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data: CommunityDiscoveryResponse = await discoverCommunities({
          search: appliedSearch,
          topic,
          sort,
          limit: PAGE_SIZE,
          offset: 0,
        });
        if (!cancelled) {
          setCommunities(data.communities);
          setTopics(data.topics);
          setHasMore(data.hasMore);
          setNextOffset(data.nextOffset);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'No se pudieron explorar comunidades',
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [appliedSearch, topic, sort, retry]);

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAppliedSearch(search.trim());
  };

  const loadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    setError(null);
    try {
      const data = await discoverCommunities({
        search: appliedSearch,
        topic,
        sort,
        limit: PAGE_SIZE,
        offset: nextOffset,
      });
      setCommunities((current) => [
        ...current,
        ...data.communities.filter(
          (community) => !current.some((item) => item.id === community.id),
        ),
      ]);
      setHasMore(data.hasMore);
      setNextOffset(data.nextOffset);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : 'No se pudieron cargar más comunidades',
      );
    } finally {
      setLoadingMore(false);
    }
  };

  const handleJoin = async (community: DiscoverableCommunity) => {
    if (busyCommunityId !== null) return;
    setBusyCommunityId(community.id);
    setError(null);
    try {
      const result = await joinCommunity(community.id);
      setCommunities((current) =>
        current.map((item) =>
          item.id === community.id
            ? { ...item, membershipStatus: result.status }
            : item,
        ),
      );
      onMembershipChange(community.id, result.status, community);
    } catch (joinError) {
      setError(
        joinError instanceof Error
          ? joinError.message
          : 'No se pudo unir a la comunidad',
      );
    } finally {
      setBusyCommunityId(null);
    }
  };

  return (
    <main className="min-w-0 space-y-5 rounded-xl bg-bgComponents p-5">
      <header>
        <h1 className="text-2xl font-bold">Explorar comunidades</h1>
        <p className="mt-1 text-sm text-gray-300">
          Encuentra espacios financieros por tema, tamaño y actividad.
          Las comunidades privadas no aparecen en el directorio; puedes
          acceder a ellas mediante un enlace de invitación.
        </p>
      </header>

      <form onSubmit={submitSearch} className="grid gap-3 md:grid-cols-[1fr_auto]">
        <label className="sr-only" htmlFor="community-search">
          Buscar comunidades
        </label>
        <input
          id="community-search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          maxLength={100}
          placeholder="Buscar por nombre o descripción"
          className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-white"
        />
        <button
          type="submit"
          className="rounded-md bg-greenIn px-4 py-2 font-semibold text-black hover:opacity-90"
        >
          Buscar
        </button>
      </form>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-sm text-gray-300">
          Tema
          <select
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-white"
          >
            <option value="">Todos los temas</option>
            {topics.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm text-gray-300">
          Ordenar por
          <select
            value={sort}
            onChange={(event) =>
              setSort(
                event.target.value as
                  | 'members'
                  | 'posts'
                  | 'active'
                  | 'recent',
              )
            }
            className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-white"
          >
            <option value="members">Más miembros</option>
            <option value="posts">Más publicaciones</option>
            <option value="active">Actividad reciente</option>
            <option value="recent">Nuevas</option>
          </select>
        </label>
      </div>

      {error && (
        <div className="space-y-2" role="alert">
          <p className="text-sm text-red-400">{error}</p>
          {!loading && communities.length === 0 && (
            <button
              type="button"
              onClick={() => setRetry((current) => current + 1)}
              className="text-sm font-semibold text-greenIn hover:underline"
            >
              Reintentar
            </button>
          )}
        </div>
      )}

      {loading ? (
        <p className="py-5 text-gray-300">Cargando comunidades...</p>
      ) : communities.length === 0 ? (
        <p className="py-5 text-gray-300">
          No encontramos comunidades con esos filtros.
        </p>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {communities.map((community) => {
            const isMember = community.membershipStatus === 'active';
            const isPending = community.membershipStatus === 'pending';
            const isBanned = community.membershipStatus === 'banned';
            return (
              <li
                key={community.id}
                className="flex flex-col gap-3 rounded-lg border border-neutral-700 bg-neutral-900 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/user/community/${encodeURIComponent(community.slug)}`}
                      className="text-lg font-semibold text-greenIn hover:underline"
                    >
                      {community.name}
                    </Link>
                    <p className="mt-1 line-clamp-3 text-sm text-gray-300">
                      {community.description || 'Sin descripción.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isMember || isPending || isBanned || busyCommunityId !== null}
                    onClick={() => void handleJoin(community)}
                    className="shrink-0 rounded-md bg-greenIn px-3 py-2 text-sm font-semibold text-black disabled:bg-neutral-700 disabled:text-gray-300"
                  >
                    {busyCommunityId === community.id
                      ? 'Uniéndote...'
                      : isMember
                        ? 'Siguiendo'
                        : isPending
                          ? 'Pendiente'
                          : isBanned
                            ? 'No disponible'
                            : 'Unirme'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-3 text-xs text-gray-300">
                  <span>{community.memberCount} miembros</span>
                  <span>{community.postCount} publicaciones</span>
                </div>
                {community.topics.length > 0 && (
                  <ul className="flex flex-wrap gap-2" aria-label="Temas">
                    {community.topics.map((item) => (
                      <li
                        key={item}
                        className="rounded-full bg-neutral-800 px-3 py-1 text-xs"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {hasMore && (
        <button
          type="button"
          onClick={() => void loadMore()}
          disabled={loadingMore || loading}
          className="w-full rounded-md border border-neutral-700 px-4 py-2 text-sm hover:bg-neutral-800 disabled:opacity-50"
        >
          {loadingMore ? 'Cargando...' : 'Cargar más comunidades'}
        </button>
      )}
    </main>
  );
}
