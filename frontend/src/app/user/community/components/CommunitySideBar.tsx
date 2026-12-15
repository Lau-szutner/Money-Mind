import { ChatsSection } from '@/app/user/community/components/AsideChat';
import { AsideCommunity } from '@/app/user/community/components/AsideCommunity';
import { CommunitySideBarProps } from '@/app/types/communities';
import Link from 'next/link';

const CommunitySideBar = (props: CommunitySideBarProps) => (
  <aside className="flex flex-col gap-2">
    <button
      type="button"
      onClick={props.onCreatePost}
      className="w-full rounded-md bg-bgComponents p-3 text-left font-semibold transition hover:bg-green-600 focus:ring-2 focus:ring-greenIn cursor-pointer"
    >
      Nueva publicación
    </button>
    <AsideCommunity communities={props.communities} loading={props.loading} />
    <Link
      href="/user/community/discover"
      className="w-full rounded-md bg-bgComponents p-3 text-left font-semibold transition hover:bg-green-600 focus-visible:outline-2 focus-visible:outline-greenIn"
    >
      Explorar comunidades
    </Link>
    <button
      type="button"
      onClick={props.onCreateCommunity}
      className="w-full rounded-md bg-bgComponents p-3 text-left font-semibold transition hover:bg-green-600 focus:ring-2 focus:ring-greenIn cursor-pointer"
    >
      Crear comunidad
    </button>
    {/* <ChatsSection /> */}
  </aside>
);

export default CommunitySideBar;
