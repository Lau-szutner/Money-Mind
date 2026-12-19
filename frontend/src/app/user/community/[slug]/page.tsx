'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  getCommunityBySlug,
  joinCommunity,
  leaveCommunity,
} from '@/app/services/communityServices';
import { getCommunityPosts } from '@/app/services/postsService';
import { Community, PostType } from '@/app/types/communities';
import { formatDate } from '@/app/utils/formatters';
import { sortPostsByScore } from '@/app/utils/posts';
import Post from '@/app/user/community/components/Post';
import { useCommunityLayout } from '@/app/user/community/CommunityLayoutContext';
import { useAuthContext } from '@/context/AuthProvider';
import { FaBirthdayCake, FaLock, FaLockOpen } from 'react-icons/fa';
import { IoMdPerson } from 'react-icons/io';
import { FiMoreHorizontal } from 'react-icons/fi';
import Link from 'next/link';

export default function CommunityDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { memberships, membershipsLoaded, onMembershipChange } =
    useCommunityLayout();
  const { user } = useAuthContext();
  const [community, setCommunity] = useState<Community | null>(null);
  const [posts, setPosts] = useState<PostType[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadRetry, setLoadRetry] = useState(0);
  const [membershipLoading, setMembershipLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [postSort, setPostSort] = useState<'recent' | 'popular'>('recent');
  const [loadingMorePosts, setLoadingMorePosts] = useState(false);
  const [hasMorePosts, setHasMorePosts] = useState(true);
  const isOwner = Boolean(community && user && community.owner_id === user.id);
  const canModerate =
    isOwner ||
    community?.membershipRole === 'admin' ||
    community?.membershipRole === 'moderator';
  const sidebarMembership = memberships.find(
    (membership) => membership.community_id === community?.id,
  );
  const membershipStatus = community?.is_private
    ? (community.membershipStatus ?? null)
    : membershipsLoaded
      ? (sidebarMembership?.status ?? null)
      : (community?.membershipStatus ?? null);

  useEffect(() => {
    let cancelled = false;

    const loadCommunity = async () => {
      setLoading(true);
      setLoadError(null);
      try {
        const communityData = await getCommunityBySlug(slug);
        const postsData =
          communityData.is_private &&
          communityData.membershipStatus !== 'active'
            ? []
            : await getCommunityPosts(slug, postSort, 20, 0);
        const communityPosts = postsData.map((post) => ({
          id: post.id,
          authorId: post.User.id,
          user: post.User.name,
          community: post.Community,
          title: post.title,
          body: post.body,
          createdAt: post.createdAt ? formatDate(post.createdAt) : '00/00/0000',
          voteScore: post.voteScore,
          commentCount: post.commentCount,
          userVote: post.userVote,
        }));

        if (!cancelled) {
          setCommunity(communityData);
          setPosts(
            postSort === 'popular'
              ? communityPosts
              : sortPostsByScore(communityPosts),
          );
          setHasMorePosts(postsData.length === 20);
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : 'No se pudo cargar la comunidad',
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadCommunity();
    return () => {
      cancelled = true;
    };
  }, [slug, loadRetry, postSort]);

  const loadMorePosts = async () => {
    if (loadingMorePosts || !hasMorePosts) return;
    setLoadingMorePosts(true);
    setLoadError(null);
    try {
      const postsData = await getCommunityPosts(
        slug,
        postSort,
        20,
        posts.length,
      );
      const formatted = postsData.map((post) => ({
        id: post.id,
        authorId: post.User.id,
        user: post.User.name,
        community: post.Community,
        title: post.title,
        body: post.body,
        createdAt: post.createdAt ? formatDate(post.createdAt) : '00/00/0000',
        voteScore: post.voteScore,
        commentCount: post.commentCount,
        userVote: post.userVote,
      }));
      setPosts((current) => [
        ...current,
        ...formatted.filter(
          (nextPost) => !current.some((post) => post.id === nextPost.id),
        ),
      ]);
      setHasMorePosts(postsData.length === 20);
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : 'No se pudieron cargar más publicaciones',
      );
    } finally {
      setLoadingMorePosts(false);
    }
  };

  const handleMembershipToggle = async () => {
    if (!community || membershipLoading) return;

    setMembershipLoading(true);
    setActionError(null);
    try {
      if (membershipStatus === 'active' || membershipStatus === 'pending') {
        await leaveCommunity(community.id);
        onMembershipChange(community.id, null);
        setCommunity((current) =>
          current ? { ...current, membershipStatus: null } : current,
        );
        if (membershipStatus === 'active') {
          setCommunity((current) =>
            current && typeof current.memberCount === 'number'
              ? {
                  ...current,
                  memberCount: Math.max(0, current.memberCount - 1),
                }
              : current,
          );
        }
      } else {
        const result = await joinCommunity(community.id);
        onMembershipChange(community.id, result.status, community);
        setCommunity((current) =>
          current ? { ...current, membershipStatus: result.status } : current,
        );
        if (result.status === 'active') {
          setCommunity((current) =>
            current && typeof current.memberCount === 'number'
              ? { ...current, memberCount: current.memberCount + 1 }
              : current,
          );
        }
      }
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'No se pudo actualizar la membresía',
      );
    } finally {
      setMembershipLoading(false);
    }
  };

  if (loading) {
    return <p>Cargando comunidad...</p>;
  }

  if (loadError || !community) {
    return (
      <div>
        <p role="alert" className="text-red-400">
          {loadError || 'Comunidad no encontrada'}
        </p>
        {loadError && (
          <button
            type="button"
            onClick={() => setLoadRetry((current) => current + 1)}
            className="mt-3 rounded-md bg-greenIn px-4 py-2 font-semibold text-black hover:opacity-90"
          >
            Reintentar
          </button>
        )}
      </div>
    );
  }

  const isFollowing = membershipStatus === 'active';
  const requestPending = membershipStatus === 'pending';
  const isBanned = membershipStatus === 'banned';

  return (
    <main className="mx-auto max-w-6xl">
      <button
        type="button"
        onClick={() => router.back()}
        className="mb-4 inline-flex items-center gap-1 text-sm text-greenIn hover:underline"
      >
        ← Volver
      </button>

      <div className="mb-6 rounded-xl bg-bgComponents">
        <div className="h-24 rounded-t-xl bg-linear-to-r from-emerald-950/70 via-neutral-900 to-neutral-800 sm:h-28" />
        <div className="px-5 pb-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="-mt-8 flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 border-bgComponents bg-neutral-800 text-2xl font-bold text-greenIn shadow-md sm:-mt-10 sm:h-20 sm:w-20 sm:text-3xl">
                {community.name.charAt(0).toUpperCase()}
              </div>
              <div className="pb-1">
                <h1 className="text-2xl font-bold text-white sm:text-3xl">
                  {community.name}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {!isOwner && (
                <button
                  type="button"
                  disabled={membershipLoading || isBanned}
                  onClick={handleMembershipToggle}
                  className={`group rounded-full px-4 py-1.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    isFollowing || requestPending
                      ? 'border border-neutral-600 bg-transparent text-white hover:border-red-500/70 hover:bg-red-500/10 hover:text-red-400'
                      : 'bg-greenIn text-black hover:opacity-90'
                  }`}
                >
                  {membershipLoading ? (
                    'Procesando...'
                  ) : isFollowing ? (
                    <>
                      <span className="group-hover:hidden">Siguiendo</span>
                      <span className="hidden group-hover:inline">
                        Dejar de seguir
                      </span>
                    </>
                  ) : requestPending ? (
                    'Cancelar solicitud'
                  ) : isBanned ? (
                    'No puedes unirte'
                  ) : community.is_private ? (
                    'Solicitar unirme'
                  ) : (
                    'Unirse'
                  )}
                </button>
              )}

              {canModerate && (
                <details className="relative shrink-0">
                  <summary
                    aria-label="Ajustes de la comunidad"
                    className="list-none cursor-pointer rounded-full border border-neutral-700 p-2 text-gray-300 hover:bg-neutral-800 hover:text-white [&::-webkit-details-marker]:hidden"
                  >
                    <FiMoreHorizontal aria-hidden="true" size={18} />
                  </summary>
                  <div className="absolute right-0 z-10 mt-2 w-52 rounded-lg border border-neutral-700 bg-neutral-900 p-1 shadow-xl">
                    {isOwner && (
                      <Link
                        href={`/user/community/${encodeURIComponent(slug)}/settings`}
                        className="block rounded px-3 py-2 text-sm text-white hover:bg-neutral-700"
                      >
                        Ajustes de la comunidad
                      </Link>
                    )}
                    <Link
                      href={`/user/community/${encodeURIComponent(slug)}/moderation`}
                      className="block rounded px-3 py-2 text-sm text-white hover:bg-neutral-700"
                    >
                      Solicitudes y moderación
                    </Link>
                  </div>
                </details>
              )}
            </div>
          </div>

          {actionError && (
            <p role="alert" className="mt-3 text-sm text-red-400">
              {actionError}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="order-2 lg:order-1 lg:col-span-8">
          {community.is_private && membershipStatus !== 'active' ? (
            <p className="rounded-xl bg-bgComponents p-5 text-gray-300">
              Esta es una comunidad privada. Solo verás sus publicaciones cuando
              el propietario apruebe tu solicitud.
            </p>
          ) : (
            <div className="rounded-xl bg-bgComponents p-5">
              <div className="mb-4 flex justify-start">
                <select
                  value={postSort}
                  onChange={(event) =>
                    setPostSort(event.target.value as 'recent' | 'popular')
                  }
                  className="rounded-full border border-neutral-700 bg-neutral-900 px-3.5 py-1.5 text-sm text-gray-200 focus:border-greenIn focus:outline-none"
                  aria-label="Ordenar publicaciones"
                >
                  <option value="recent">Recientes</option>
                  <option value="popular">Populares</option>
                </select>
              </div>
              {posts.length === 0 ? (
                <p className="border-t border-neutral-800 pt-5 text-gray-400">
                  No hay publicaciones en esta comunidad.
                </p>
              ) : (
                <div>
                  {posts.map((post) => (
                    <article key={post.id}>
                      <Post
                        {...post}
                        showAuthorInsteadOfCommunity
                        onPostUpdated={(postId, title, body) =>
                          setPosts((current) =>
                            current.map((item) =>
                              item.id === postId
                                ? { ...item, title, body }
                                : item,
                            ),
                          )
                        }
                        onPostDeleted={(postId) =>
                          setPosts((current) =>
                            current.filter((item) => item.id !== postId),
                          )
                        }
                        onVoteChange={(postId, voteScore, userVote) =>
                          setPosts((current) =>
                            sortPostsByScore(
                              current.map((item) =>
                                item.id === postId
                                  ? { ...item, voteScore, userVote }
                                  : item,
                              ),
                            ),
                          )
                        }
                      />
                    </article>
                  ))}
                </div>
              )}
              {hasMorePosts && posts.length > 0 && (
                <button
                  type="button"
                  onClick={() => void loadMorePosts()}
                  disabled={loadingMorePosts}
                  className="mt-2 w-full rounded-xl border border-neutral-700 px-4 py-2.5 text-sm font-medium hover:bg-neutral-800 disabled:opacity-50"
                >
                  {loadingMorePosts ? 'Cargando...' : 'Cargar más'}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Panel lateral derecho con info de la comunidad */}
        <aside className="order-1 lg:order-2 lg:col-span-4">
          <div className="space-y-4 rounded-xl bg-bgComponents p-5 lg:sticky lg:top-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
              Sobre la comunidad
            </h2>

            {community.description && (
              <p className="text-sm leading-relaxed text-gray-200">
                {community.description}
              </p>
            )}

            <div className="space-y-2.5 border-t border-neutral-800 pt-4 text-sm text-gray-300">
              {typeof community.memberCount === 'number' && (
                <p className="flex items-center gap-2.5">
                  <IoMdPerson className="text-gray-400" size={18} />
                  <span>
                    <strong className="text-white">
                      {community.memberCount}
                    </strong>{' '}
                    {community.memberCount === 1 ? 'miembro' : 'miembros'}
                  </span>
                </p>
              )}

              <p className="flex items-center gap-2.5">
                {community.is_private ? (
                  <FaLock aria-hidden="true" className="text-gray-400" />
                ) : (
                  <FaLockOpen aria-hidden="true" className="text-gray-400" />
                )}
                <span>{community.is_private ? 'Privada' : 'Pública'}</span>
              </p>

              {community.createdAt && (
                <p className="flex items-center gap-2.5">
                  <FaBirthdayCake
                    aria-hidden="true"
                    className="text-gray-400"
                  />
                  <span>Creada el {formatDate(community.createdAt)}</span>
                </p>
              )}
            </div>

            {community.topics && community.topics.length > 0 && (
              <div className="border-t border-neutral-800 pt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  Temas
                </p>
                <ul
                  className="flex flex-wrap gap-1.5"
                  aria-label="Temas de interés"
                >
                  {community.topics.map((topic) => (
                    <li
                      key={topic}
                      className="rounded-full border border-neutral-700 bg-neutral-800/80 px-3 py-1 text-xs text-gray-200"
                    >
                      {topic}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
