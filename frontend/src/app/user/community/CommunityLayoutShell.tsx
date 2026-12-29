'use client';
// TODO: REVISAR ESTRUCTURA
import { PropsWithChildren, useCallback, useEffect, useState } from 'react';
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
import { NewPostData } from '@/app/user/community/components/NewPostModal';
import { CommunityLayoutProvider } from '@/app/user/community/CommunityLayoutContext';
import { useAuthContext } from '@/context/AuthProvider';
import { ToggleMobileMenu } from './components/ToggleMobileMenu';
import { MobileDrawer } from './components/MobileDrawer';
import { DesktopSidebar } from './components/DesktopSidebar';
import { RightPanel } from './components/RightPanel';

export default function CommunityLayoutShell({ children }: PropsWithChildren) {
  const { user } = useAuthContext();
  const [communities, setCommunities] = useState<CommunityBasic[]>([]);
  const [memberships, setMemberships] = useState<CommunityMembershipBasic[]>(
    [],
  );
  const [communitiesLoading, setCommunitiesLoading] = useState(true);
  const [communitiesError, setCommunitiesError] = useState<string | null>(null);
  const [membershipsLoaded, setMembershipsLoaded] = useState(false);
  const [createdPost, setCreatedPost] = useState<PostType | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [rightDrawerOpen, setRightDrawerOpen] = useState(false);
  const [rightSidebarOpen, setRightSidebarOpen] = useState(true);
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
    return community;
  };

  const handleCreatedPostHandled = useCallback(() => setCreatedPost(null), []);

  const handleCreatePost = async (data: NewPostData) => {
    const community = followedCommunities.find(
      (item) => item.id === data.fk_community_id,
    );
    if (!community) {
      throw new Error('Debes seleccionar una comunidad que sigues');
    }

    await createPost(data);
    return community;
  };

  const communityConst = (
    <CommunitySideBar
      communities={communities}
      loading={communitiesLoading}
      onNavigate={() => setMobileMenuOpen(false)}
    />
  );

  return (
    <CommunityLayoutProvider
      value={{
        communities,
        followedCommunities,
        communitiesLoading,
        communitiesError,
        memberships,
        membershipsLoaded,
        createdPost,
        onCreatedPostHandled: handleCreatedPostHandled,
        onCreateCommunity: handleCreateCommunity,
        onCreatePost: handleCreatePost,
        onCommunityUpdated: handleCommunityUpdated,
        onCommunityDeleted: handleCommunityDeleted,
        onMembershipChange: handleMembershipChange,
      }}
    >
      <div className="relative flex w-full flex-col gap-4 px-5 text-white md:flex-row md:gap-0">
        {/* MARK: Toggles buttons */}
        <ToggleMobileMenu
          side="left"
          isOpen={mobileMenuOpen}
          onToggle={() => setMobileMenuOpen((prev) => !prev)}
        />
        <ToggleMobileMenu
          side="right"
          isOpen={rightDrawerOpen}
          onToggle={() => setRightDrawerOpen((prev) => !prev)}
        />

        {/* MARK: Mobile Drawers */}
        <MobileDrawer
          side="left"
          isOpen={mobileMenuOpen}
          onToggle={() => setMobileMenuOpen((prev) => !prev)}
        >
          {communityConst}
        </MobileDrawer>

        <MobileDrawer
          side="right"
          isOpen={rightDrawerOpen}
          onToggle={() => setRightDrawerOpen((prev) => !prev)}
        >
          <RightPanel mobile />
        </MobileDrawer>

        <DesktopSidebar
          isOpen={sidebarOpen}
          onToggle={() => setSidebarOpen((prev) => !prev)}
        >
          {communityConst}
        </DesktopSidebar>

        <div className="min-w-0 flex-1 pt-15 md:p-8">
          <div className="mx-auto flex w-full max-w-7xl items-start gap-6">
            <div className="min-w-0 flex-1">
              {communitiesError && (
                <p role="alert" className="mb-4 text-red-400">
                  {communitiesError}
                </p>
              )}
              {children}
            </div>
          </div>
        </div>

        <DesktopSidebar
          side="right"
          isOpen={rightSidebarOpen}
          onToggle={() => setRightSidebarOpen((prev) => !prev)}
        >
          <RightPanel mobile />
        </DesktopSidebar>
      </div>

      {/* TODO: Mover a layout principal */}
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
