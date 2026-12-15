import { CommunityBasic } from '@/app/types/communities';

interface CommunityRowProps {
  community: CommunityBasic;
  disabled: boolean;
  onOpen: (slug: string) => void;
}

export const CommunityRow = ({
  community,
  disabled,
  onOpen,
}: CommunityRowProps) => (
  <li>
    <button
      type="button"
      disabled={disabled}
      className="w-full truncate py-1 text-left text-gray-400 hover:text-greenIn disabled:cursor-not-allowed"
      onClick={() => onOpen(community.slug)}
    >
      {community.name}
    </button>
  </li>
);
