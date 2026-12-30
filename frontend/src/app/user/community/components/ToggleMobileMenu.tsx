interface Props {
  isOpen: boolean;
  onToggle: () => void;
  side?: 'left' | 'right';
}

export const ToggleMobileMenu = ({ isOpen, onToggle, side }: Props) => {
  const isRight = side === 'right';
  const breakpointClass = isRight ? 'xl:hidden' : 'md:hidden';
  const sidePositionClass = isRight ? 'right-4' : 'left-4';
  const label = isRight
    ? isOpen
      ? 'Cerrar panel de stocks y calendario'
      : 'Abrir panel de stocks y calendario'
    : isOpen
      ? 'Cerrar menú'
      : 'Abrir menú';

  return (
    <>
      {isOpen && (
        <button
          type="button"
          onClick={onToggle}
          aria-label={label}
          className={`fixed inset-0 z-40 bg-black/60 ${breakpointClass}`}
        />
      )}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-label={label}
        title={label}
        className={`fixed ${sidePositionClass} top-20 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-bgComponents text-gray-200 shadow-lg transition hover:border-white/35 hover:text-white ${breakpointClass}`}
      >
        <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {isRight ? (
            <>
              <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
              <polyline points="16 7 22 7 22 13" />
            </>
          ) : (
            <>
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </>
          )}
        </svg>
      </button>
    </>
  );
};
