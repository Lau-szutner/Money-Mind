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
    <section className="h-fit">
      <button
        type="button"
        aria-expanded={isExpanded}
        aria-controls="community-list"
        onClick={() => setIsExpanded((expanded) => !expanded)}
        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-wider text-gray-400 transition hover:bg-white/5 hover:text-gray-200 cursor-pointer"
      >
        <span>Comunidades</span>
        <svg
          className={`h-4 w-4 transition-transform duration-200 ${
            isExpanded ? 'rotate-180' : ''
          }`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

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
