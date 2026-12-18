import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CommunityBasic } from '@/app/types/communities';
import { CommunityRow } from '@/app/user/community/components/CommunityRow';
import { SectionHeading } from '@/app/user/community/components/SectionHeading';

export const AsideCommunity = ({
  communities,
  loading,
}: {
  communities: CommunityBasic[];
  loading: boolean;
}) => {
  const router = useRouter();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <section className="h-fit rounded-md bg-bgComponents p-3">
      <SectionHeading
        title="Siguiendo"
        expanded={isExpanded}
        controlsId="community-list"
        onToggle={() => setIsExpanded((expanded) => !expanded)}
      />

      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out motion-reduce:transition-none ${
          isExpanded
            ? 'grid-rows-[1fr] opacity-100'
            : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <ul id="community-list" aria-hidden={!isExpanded}>
            {loading ? (
              <li className="py-2 text-sm text-gray-400">
                Cargando comunidades...
              </li>
            ) : communities.length === 0 ? (
              <li className="py-2 text-sm text-gray-400">
                Todavía no sigues comunidades.
              </li>
            ) : (
              communities.map((community) => (
                <CommunityRow
                  key={community.id}
                  community={community}
                  disabled={!isExpanded}
                  onOpen={(slug) => router.push(`/user/community/${slug}`)}
                />
              ))
            )}
          </ul>
        </div>
      </div>
    </section>
  );
};
