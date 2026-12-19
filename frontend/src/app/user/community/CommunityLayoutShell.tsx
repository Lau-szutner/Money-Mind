'use client';
// TODO: REVISAR ESTRUCTURA
import { PropsWithChildren, useCallback, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  CommunityCreate,
  CommunityBasic,
  CommunityMembershipBasic,
  PostType,
} from '@/app/types/communities';
import {
  createCommunity,
  fetchCommunities,
  fetchCommunityMemberships,
} from '@/app/services/communityServices';
import { createPost } from '@/app/services/postsService';
import CommunitySideBar from '@/app/user/community/components/CommunitySideBar';
import {
  NewPostModal,
  NewPostData,
} from '@/app/user/community/components/NewPostModal';
import { CommunityLayoutProvider } from '@/app/user/community/CommunityLayoutContext';
import { formatDate } from '@/app/utils/formatters';
import { useAuthContext } from '@/context/AuthProvider';
import { NewCommunity } from '@/app/user/community/components/NewCommunity';

export default function CommunityLayoutShell({ children }: PropsWithChildren) {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuthContext();
  const [communities, setCommunities] = useState<CommunityBasic[]>([]);
  const [memberships, setMemberships] = useState<CommunityMembershipBasic[]>(
    [],
  );
  const [communitiesLoading, setCommunitiesLoading] = useState(true);
  const [communitiesError, setCommunitiesError] = useState<string | null>(null);
  const [newPostOpen, setNewPostOpen] = useState(false);
  const [newCommunity, setNewCommunity] = useState(false);
  const [membershipsLoaded, setMembershipsLoaded] = useState(false);
  const [createdPost, setCreatedPost] = useState<PostType | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const followedCommunities = communities.filter((community) =>
    memberships.some(
      (membership) =>
        membership.community_id === community.id &&
        membership.status === 'active',
    ),
  );

  useEffect(() => {
    let cancelled = false;

    const loadSidebar = async () => {
      try {
        const [followedCommunities, userMemberships] = await Promise.all([
          fetchCommunities(),
          fetchCommunityMemberships(),
        ]);
        if (!cancelled) {
          setCommunities(followedCommunities);
          setMemberships(userMemberships);
          setMembershipsLoaded(true);
        }
      } catch (error) {
        if (!cancelled) {
          setCommunitiesError(
            error instanceof Error
              ? error.message
              : 'No se pudieron cargar las comunidades',
          );
        }
      } finally {
        if (!cancelled) setCommunitiesLoading(false);
      }
    };

    void loadSidebar();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleMembershipChange = (
    communityId: number,
    status: CommunityMembershipBasic['status'] | null,
    community?: CommunityBasic,
  ) => {
    setMembershipsLoaded(true);
    setMemberships((current) => {
      const remaining = current.filter(
        (membership) => membership.community_id !== communityId,
      );
      return status
        ? [...remaining, { community_id: communityId, status }]
        : remaining;
    });
    setCommunities((current) => {
      if (status === 'active' && community) {
        return current.some((item) => item.id === communityId)
          ? current.map((item) =>
              item.id === communityId ? { ...item, ...community } : item,
            )
          : [...current, community];
      }
      if (status !== 'active') {
        return current.filter(
          (item) =>
            item.id !== communityId ||
            Number(item.owner_id) === Number(user?.id),
        );
      }
      return current;
    });
  };

  const handleCommunityUpdated = (community: CommunityBasic) => {
    setCommunities((current) =>
      current.map((item) => (item.id === community.id ? community : item)),
    );
  };

  const handleCommunityDeleted = (communityId: number) => {
    setCommunities((current) =>
      current.filter((community) => community.id !== communityId),
    );
    setMemberships((current) =>
      current.filter((membership) => membership.community_id !== communityId),
    );
  };

  const handleCreateCommunity = async (data: CommunityCreate) => {
    const community = await createCommunity(data);
    setCommunities((current) =>
      current.some((item) => item.id === community.id)
        ? current
        : [...current, community],
    );
    setMembershipsLoaded(true);
    setMemberships((current) =>
      current.some((item) => item.community_id === community.id)
        ? current
        : [...current, { community_id: community.id, status: 'active' }],
    );
    setNewCommunity(false);
  };

  const handleCreatedPostHandled = useCallback(() => setCreatedPost(null), []);

  const handleCreatePost = async (data: NewPostData) => {
    const community = followedCommunities.find(
      (item) => item.id === data.fk_community_id,
    );
    if (!community) {
      throw new Error('Debes seleccionar una comunidad que sigues');
    }

    const result = await createPost(data);
    setNewPostOpen(false);

    if (pathname === '/user/community') {
      setCreatedPost({
        id: result.post.id,
        authorId: user?.id ?? 0,
        user: user?.name || 'Usuario',
        community,
        title: data.title,
        body: data.body,
        createdAt: formatDate(new Date()),
      });
      return;
    }

    router.push(`/user/community/${encodeURIComponent(community.slug)}`);
  };

  return (
    <CommunityLayoutProvider
      value={{
        communities,
        memberships,
        membershipsLoaded,
        createdPost,
        onCreatedPostHandled: handleCreatedPostHandled,
        onCommunityUpdated: handleCommunityUpdated,
        onCommunityDeleted: handleCommunityDeleted,
        onMembershipChange: handleMembershipChange,
      }}
    >
      <div className="relative flex w-full flex-col gap-4 px-5 text-white md:flex-row md:gap-0 ">
        {/* MARK: MB menu toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
          title={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
          className="fixed left-4 top-20 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-bgComponents text-gray-200 shadow-lg transition hover:border-white/35 hover:text-white md:hidden cursor-pointer"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="4" y1="7" x2="20" y2="7" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="17" x2="20" y2="17" />
          </svg>
        </button>

        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/60 md:hidden "
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* MARK: Mobile drawer */}
        <div
          className={`fixed inset-y-0 left-0 z-50 w-fit overflow-y-auto border-r border-white/10  p-5 shadow-2xl bg-background transition-transform duration-200 md:hidden ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="mb-3 flex justify-end">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Cerrar menú"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-bgComponents text-gray-300 transition hover:border-white/35 hover:text-white cursor-pointer"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <CommunitySideBar
            communities={communities}
            loading={communitiesLoading}
            onCreatePost={() => {
              setMobileMenuOpen(false);
              setNewPostOpen((open) => !open);
            }}
            onCreateCommunity={() => {
              setMobileMenuOpen(false);
              setNewCommunity((open) => !open);
            }}
          />
        </div>

        {/* Desktop Sidebar */}
        <div
          className={`relative hidden shrink-0  transition-all duration-200 pt-5 md:block ${
            sidebarOpen
              ? 'md:w-70 md:border-r md:border-white/10 md:pr-5'
              : 'md:w-0 md:border-r md:border-white/10 md:pr-0'
          }`}
        >
          <div
            className={
              sidebarOpen
                ? 'opacity-100 transition-opacity duration-200'
                : 'pointer-events-none overflow-hidden opacity-0'
            }
          >
            <CommunitySideBar
              communities={communities}
              loading={communitiesLoading}
              onCreatePost={() => setNewPostOpen((open) => !open)}
              onCreateCommunity={() => setNewCommunity((open) => !open)}
            />
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen((open) => !open)}
            aria-expanded={sidebarOpen}
            aria-label={
              sidebarOpen ? 'Ocultar barra lateral' : 'Mostrar barra lateral'
            }
            title={
              sidebarOpen ? 'Ocultar barra lateral' : 'Mostrar barra lateral'
            }
            className="hidden md:flex absolute -right-4 top-2 z-20 h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-bgComponents text-gray-300 shadow-md transition hover:border-white/35 hover:text-white cursor-pointer"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="4" y1="7" x2="20" y2="7" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="17" x2="20" y2="17" />
            </svg>
          </button>
        </div>

        <div
          className={`min-w-0 flex-1 ${sidebarOpen ? 'md:pl-6' : 'md:pl-6'}`}
        >
          {communitiesError && (
            <p role="alert" className="mb-4 text-red-400">
              {communitiesError}
            </p>
          )}

          {newPostOpen && followedCommunities.length > 0 && (
            <div className="mb-5 rounded-xl bg-bgComponents">
              <NewPostModal
                onClose={() => setNewPostOpen(false)}
                onSubmit={handleCreatePost}
                communities={followedCommunities}
              />
            </div>
          )}

          {newCommunity && (
            <NewCommunity
              onSubmit={handleCreateCommunity}
              onClose={() => setNewCommunity(false)}
            />
          )}
          {newPostOpen &&
            !communitiesLoading &&
            !communitiesError &&
            followedCommunities.length === 0 && (
              <p className="mb-5 text-gray-300">
                Sigue una comunidad para poder publicar en ella.
              </p>
            )}

          {children}
        </div>
      </div>

      {showScrollTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Volver arriba"
          title="Volver arriba"
          className="fixed bottom-6 right-6 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-bgComponents text-gray-200 shadow-lg transition hover:border-greenIn hover:bg-green-600 hover:text-white cursor-pointer"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 19V5" />
            <path d="M5 12l7-7 7 7" />
          </svg>
        </button>
      )}
    </CommunityLayoutProvider>
  );
}
