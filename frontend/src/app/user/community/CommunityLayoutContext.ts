'use client';

import { createContext, useContext } from 'react';
import {
  CommunityBasic,
  CommunityCreate,
  CommunityMembershipBasic,
  PostType,
} from '@/app/types/communities';
import { NewPostData } from '@/app/user/community/components/NewPostModal';

interface CommunityLayoutContextValue {
  communities: CommunityBasic[];
  followedCommunities: CommunityBasic[];
  communitiesLoading: boolean;
  communitiesError: string | null;
  memberships: CommunityMembershipBasic[];
  membershipsLoaded: boolean;
  createdPost: PostType | null;
  onCreatedPostHandled: () => void;
  onCreateCommunity: (data: CommunityCreate) => Promise<CommunityBasic>;
  onCreatePost: (data: NewPostData) => Promise<CommunityBasic>;
  onCommunityUpdated: (community: CommunityBasic) => void;
  onCommunityDeleted: (communityId: number) => void;
  onMembershipChange: (
    communityId: number,
    status: CommunityMembershipBasic['status'] | null,
    community?: CommunityBasic,
  ) => void;
}

const CommunityLayoutContext =
  createContext<CommunityLayoutContextValue | null>(null);

export const CommunityLayoutProvider = CommunityLayoutContext.Provider;

export const useCommunityLayout = () => {
  const context = useContext(CommunityLayoutContext);
  if (!context) {
    throw new Error(
      'useCommunityLayout debe usarse dentro del layout community',
    );
  }
  return context;
};
