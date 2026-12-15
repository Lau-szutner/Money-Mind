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
    <main>
      <button
        type="button"
        onClick={() => router.back()}
        className="mb-5 inline-flex text-greenIn hover:underline"
      >
        ← Volver
      </button>
      <div className="bg-bgComponents p-10 rounded-xl mb-5 grid gap-2">
        <div className="flex items-start justify-between gap-4">
          <h1 className="text-3xl font-bold">{community.name}</h1>
          {canModerate && (
            <details className="relative shrink-0">
              <summary
                aria-label="Ajustes de la comunidad"
                className="list-none cursor-pointer rounded-full p-2 text-gray-300 hover:bg-neutral-700 hover:text-white [&::-webkit-details-marker]:hidden"
              >
                <FiMoreHorizontal aria-hidden="true" size={22} />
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
        {community.description && <p>{community.description}</p>}
        {/* {community.image_url && (
          <img
            src={community.image_url}
            alt={community.name}
            className="mt-4 w-32 h-32"
          />
        )} */}
        <p className="flex items-center gap-2">
          <IoMdPerson />
          {typeof community.memberCount === 'number' &&
            `Miembros: ${community.memberCount}`}
        </p>

        <p className="flex items-center gap-2">
          {community.is_private ? (
            <FaLock aria-hidden="true" />
          ) : (
            <FaLockOpen aria-hidden="true" />
          )}
          {community.is_private ? 'Privada' : 'Pública'}
        </p>

        <p className="mt-1 inline-flex items-center gap-2">
          {community.createdAt && (
            <>
              <FaBirthdayCake aria-hidden="true" />
              Creada el {formatDate(community.createdAt)}
            </>
          )}
        </p>
        {community.topics && community.topics.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Temas de interés">
            {community.topics.map((topic) => (
              <li key={topic} className="rounded bg-neutral-700 px-3 py-1 ">
                {topic}
              </li>
            ))}
          </ul>
        )}
        {actionError && (
          <p role="alert" className="mt-3 text-red-400">
            {actionError}
          </p>
        )}
        {!isOwner && (
          <button
            type="button"
            disabled={membershipLoading || isBanned}
            onClick={handleMembershipToggle}
            className={`rounded p-2 text-white disabled:cursor-not-allowed disabled:opacity-50 ${
              isFollowing || requestPending
                ? 'bg-red-500 hover:bg-red-600'
                : 'bg-greenIn hover:bg-green-600'
            }`}
          >
            {membershipLoading
              ? 'Procesando...'
              : isFollowing
                ? 'Dejar de seguir'
                : requestPending
                  ? 'Cancelar solicitud'
                  : isBanned
                    ? 'No puedes unirte a esta comunidad'
                    : community.is_private
                      ? 'Solicitar unirme'
                      : 'Seguir comunidad'}
          </button>
        )}
      </div>

      {community.is_private && membershipStatus !== 'active' ? (
        <p className="rounded-xl bg-bgComponents p-5 text-gray-300">
          Esta es una comunidad privada. Solo verás sus publicaciones cuando el
          propietario apruebe tu solicitud.
        </p>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-end">
            <select
              value={postSort}
              onChange={(event) =>
                setPostSort(event.target.value as 'recent' | 'popular')
              }
              className="rounded-md border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm"
              aria-label="Ordenar publicaciones"
            >
              <option value="recent">Recientes</option>
              <option value="popular">Populares</option>
            </select>
          </div>
          {posts.length === 0 ? (
            <p>No hay publicaciones en esta comunidad.</p>
          ) : (
            posts.map((post) => (
              <article key={post.id} className="p-5 bg-bgComponents rounded-xl">
                <Post
                  {...post}
                  onPostUpdated={(postId, title, body) =>
                    setPosts((current) =>
                      current.map((item) =>
                        item.id === postId ? { ...item, title, body } : item,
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
            ))
          )}
          {hasMorePosts && posts.length > 0 && (
            <button
              type="button"
              onClick={() => void loadMorePosts()}
              disabled={loadingMorePosts}
              className="w-full rounded-md border border-neutral-700 px-4 py-2 text-sm hover:bg-neutral-800 disabled:opacity-50"
            >
              {loadingMorePosts ? 'Cargando...' : 'Cargar más'}
            </button>
          )}
        </div>
      )}
    </main>
  );
}
