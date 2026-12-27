'use client';

import { useRouter } from 'next/navigation';
import { NewCommunity } from '@/app/user/community/components/NewCommunity';
import { useCommunityLayout } from '@/app/user/community/CommunityLayoutContext';
import { CommunityCreate } from '@/app/types/communities';

export default function NewCommunityPage() {
  const router = useRouter();
  const { onCreateCommunity } = useCommunityLayout();

  const handleSubmit = async (data: CommunityCreate) => {
    const community = await onCreateCommunity(data);
    router.push(`/user/community/${encodeURIComponent(community.slug)}`);
  };

  return (
    <NewCommunity
      onSubmit={handleSubmit}
      onClose={() => router.push('/user/community')}
    />
  );
}
