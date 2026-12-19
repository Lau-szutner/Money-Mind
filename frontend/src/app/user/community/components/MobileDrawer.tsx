import { ReactNode } from 'react';

interface Props {
  isOpen: boolean;
  onToggle: () => void;
  children?: ReactNode;
}

export const MobileDrawer = ({ isOpen, onToggle, children }: Props) => {
  return (
    <>
      <div
        className={`fixed inset-y-0 left-0 z-50 w-fit overflow-y-auto border-r border-white/10  p-5 shadow-2xl bg-background transition-transform duration-200 md:hidden ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="mb-3 flex justify-end">
          <button
            type="button"
            onClick={onToggle}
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

        {children}
      </div>
    </>
  );
};
