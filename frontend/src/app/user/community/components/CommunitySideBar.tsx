'use client';

import { AsideCommunity } from '@/app/user/community/components/AsideCommunity';
import { CommunitySideBarProps } from '@/app/types/communities';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const baseItemClass =
  'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-greenIn cursor-pointer';

const CommunitySideBar = (props: CommunitySideBarProps) => {
  const pathname = usePathname();
  const isHomeActive = pathname === '/user/community';
  const isDiscoverActive = pathname === '/user/community/discover';
  const isNewPostActive = pathname === '/user/community/new-post';
  const isNewCommunityActive = pathname === '/user/community/new';

  return (
    <aside className="flex flex-col gap-1">
      <nav aria-label="Navegación de comunidad" className="flex flex-col gap-1">
        <Link
          href="/user/community"
          className={`${baseItemClass} ${
            isHomeActive
              ? 'bg-green-600 text-white'
              : 'text-gray-200 hover:bg-white/5'
          }`}
        >
          <svg
            className="h-5 w-5 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3 10.5L12 3l9 7.5" />
            <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
          </svg>
          <span>Home</span>
        </Link>

        <Link
          href="/user/community/discover"
          className={`${baseItemClass} ${
            isDiscoverActive
              ? 'bg-green-600 text-white'
              : 'text-gray-200 hover:bg-white/5'
          }`}
        >
          <svg
            className="h-5 w-5 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5" />
          </svg>
          <span>Explorar comunidades</span>
        </Link>

        <Link
          href="/user/community/new-post"
          onClick={props.onNavigate}
          className={`${baseItemClass} ${
            isNewPostActive
              ? 'bg-green-600 text-white'
              : 'text-gray-200 hover:bg-white/5'
          }`}
        >
          <svg
            className="h-5 w-5 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
          <span>Nueva publicación</span>
        </Link>

        <Link
          href="/user/community/new"
          onClick={props.onNavigate}
          className={`${baseItemClass} ${
            isNewCommunityActive
              ? 'bg-green-600 text-white'
              : 'text-gray-200 hover:bg-white/5'
          }`}
        >
          <svg
            className="h-5 w-5 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          <span>Crear comunidad</span>
        </Link>
      </nav>

      <hr className="my-2 border-white/10" />

      <AsideCommunity communities={props.communities} loading={props.loading} />
    </aside>
  );
};

export default CommunitySideBar;
