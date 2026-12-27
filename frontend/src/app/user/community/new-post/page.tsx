'use client';

import { useRouter } from 'next/navigation';
import {
  NewPostModal,
  NewPostData,
} from '@/app/user/community/components/NewPostModal';
import { useCommunityLayout } from '@/app/user/community/CommunityLayoutContext';

export default function NewPostPage() {
  const router = useRouter();
  const {
    followedCommunities,
    communitiesLoading,
    communitiesError,
    onCreatePost,
  } = useCommunityLayout();

  const handleSubmit = async (data: NewPostData) => {
    const community = await onCreatePost(data);
    router.push(`/user/community/${encodeURIComponent(community.slug)}`);
  };

  if (followedCommunities.length === 0) {
    if (communitiesLoading || communitiesError) {
      return null;
    }
    return (
      <p className="mb-5 text-gray-300">
        Sigue una comunidad para poder publicar en ella.
      </p>
    );
  }

  return (
    <div className="mb-5 rounded-xl bg-bgComponents">
      <NewPostModal
        onClose={() => router.push('/user/community')}
        onSubmit={handleSubmit}
        communities={followedCommunities}
      />
    </div>
  );
}
