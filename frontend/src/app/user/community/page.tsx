'use client';

import { useEffect, useState } from 'react';
import { formatDate } from '@/app/utils/formatters';
import { sortPostsByScore } from '@/app/utils/posts';
import { getFeedPosts } from '@/app/services/postsService';
import FeedPostCard from '@/app/user/community/components/FeedPostCard';
import { PostType } from '@/app/types/communities';
import { useCommunityLayout } from '@/app/user/community/CommunityLayoutContext';
import { useAuthContext } from '@/context/AuthProvider';
import Link from 'next/link';
import { FaUsers } from 'react-icons/fa';

export default function Community() {
  const {
    communities,
    memberships,
    createdPost,
    onCreatedPostHandled,
    onCommunityUpdated,
    onCommunityDeleted,
  } = useCommunityLayout();
  const { user } = useAuthContext();
  const ownedCommunities = communities.filter(
    (community) => community.owner_id === user?.id,
  );

  const [loading, setLoading] = useState(true);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [feedRetry, setFeedRetry] = useState(0);
  const [feedSort, setFeedSort] = useState<'recent' | 'popular'>('recent');
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [posts, setPosts] = useState<PostType[]>([]);
  const followedCommunityIds = memberships
    .filter((membership) => membership.status === 'active')
    .map((membership) => membership.community_id)
    .sort((a, b) => a - b);
  const followedCommunityKey = followedCommunityIds.join(',');

  useEffect(() => {
    let cancelled = false;

    const fetchPosts = async () => {
      setLoading(true);
      setFeedError(null);
      try {
        const data = await getFeedPosts(feedSort, 20, 0);

        const postsFormatted = data.map((post) => ({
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
          setPosts(
            feedSort === 'popular'
              ? postsFormatted
              : sortPostsByScore(postsFormatted),
          );
          setHasMore(data.length === 20);
        }
      } catch (error) {
        if (!cancelled) {
          setFeedError(
            error instanceof Error
              ? error.message
              : 'No se pudieron cargar las publicaciones',
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchPosts();
    return () => {
      cancelled = true;
    };
  }, [followedCommunityKey, feedRetry, feedSort]);

  const loadMore = async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    setFeedError(null);
    try {
      const data = await getFeedPosts(feedSort, 20, posts.length);
      const formatted = data.map((post) => ({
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
      setHasMore(data.length === 20);
    } catch (error) {
      setFeedError(
        error instanceof Error
          ? error.message
          : 'No se pudieron cargar más publicaciones',
      );
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    if (!createdPost) return;
    setPosts((current) =>
      sortPostsByScore([
        createdPost,
        ...current.filter((post) => post.id !== createdPost.id),
      ]),
    );
    onCreatedPostHandled();
  }, [createdPost, onCreatedPostHandled]);

  return (
    <main className="min-w-0 rounded-xl bg-bgComponents p-5 w-full max-w-3xl mx-auto">
      <div className="mb-4">
        {posts.length >= 1 ? (
          <select
            value={feedSort}
            onChange={(event) =>
              setFeedSort(event.target.value as 'recent' | 'popular')
            }
            className="rounded-md border border-neutral-700 bg-neutral-900 px-5 py-2"
            aria-label="Ordenar publicaciones"
          >
            <option value="recent">Recientes</option>
            <option value="popular">Populares</option>
          </select>
        ) : (
          <></>
        )}
      </div>
      {loading ? (
        <p>Cargando posteos...</p>
      ) : feedError ? (
        <div className="space-y-2 py-4">
          <p role="alert" className="text-red-400">
            {feedError}
          </p>
          <button
            type="button"
            onClick={() => setFeedRetry((current) => current + 1)}
            className="rounded-md bg-greenIn px-4 py-2 font-semibold text-black hover:opacity-90"
          >
            Reintentar
          </button>
        </div>
      ) : posts.length === 0 ? (
        <div className="mx-auto flex max-w-md flex-col items-center py-12 text-center">
          <FaUsers aria-hidden="true" className="mb-4 text-5xl text-greenIn" />
          <h2 className="text-xl font-bold">
            Todavía no seguís ninguna comunidad
          </h2>
          <p className="mt-2 text-sm text-gray-400">
            Explorá comunidades para personalizar tu feed y participar en
            conversaciones.
          </p>
          <Link
            href="/user/community/discover"
            className="mt-5 rounded-md bg-greenIn px-5 py-2.5 font-semibold text-black hover:opacity-90"
          >
            Explorar comunidades
          </Link>
        </div>
      ) : (
        <>
          {posts.map((post) => (
            <FeedPostCard
              key={post.id}
              post={post}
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
          ))}
          {hasMore && (
            <button
              type="button"
              onClick={() => void loadMore()}
              disabled={loadingMore}
              className="mt-4 w-full rounded-md border border-neutral-700 px-4 py-2 text-sm hover:bg-neutral-800 disabled:opacity-50"
            >
              {loadingMore ? 'Cargando...' : 'Cargar más'}
            </button>
          )}
        </>
      )}
    </main>
  );
}
