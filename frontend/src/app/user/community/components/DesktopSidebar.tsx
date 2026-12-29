import { ReactNode } from 'react';

interface Props {
  isOpen: boolean;
  onToggle: () => void;
  side?: 'left' | 'right';
  children?: ReactNode;
}

export const DesktopSidebar = ({
  isOpen,
  onToggle,
  side = 'left',
  children,
}: Props) => {
  const isRight = side === 'right';
  const containerClasses = isRight
    ? `xl:block ${
        isOpen
          ? 'xl:w-78 xl:border-l xl:border-white/10 xl:pl-5'
          : 'xl:w-0 xl:border-l xl:border-white/10 xl:pl-0'
      }`
    : `md:block ${
        isOpen
          ? 'md:w-70 md:border-r md:border-white/10 md:pr-5'
          : 'md:w-0 md:border-r md:border-white/10 md:pr-0'
      }`;
  const buttonClasses = isRight
    ? 'hidden xl:flex -left-4'
    : 'hidden md:flex -right-4';

  return (
    <>
      <div
        className={`relative hidden shrink-0 self-stretch min-h-[calc(100vh-4rem)] transition-all duration-200 pt-10 ${containerClasses}`}
      >
        <div
          className={
            isOpen
              ? 'opacity-100 transition-opacity duration-200'
              : 'pointer-events-none overflow-hidden opacity-0'
          }
        >
          {children}
        </div>

        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-label={
            isOpen ? 'Ocultar barra lateral' : 'Mostrar barra lateral'
          }
          title={isOpen ? 'Ocultar barra lateral' : 'Mostrar barra lateral'}
          className={`${buttonClasses} absolute top-2 z-20 h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-bgComponents text-gray-300 shadow-md transition hover:border-white/35 hover:text-white cursor-pointer`}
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
            <line x1="4" y1="7" x2="20" y2="7" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="17" x2="20" y2="17" />
          </svg>
        </button>
      </div>
    </>
  );
};
