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
          <line x1="4" y1="7" x2="20" y2="7" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="17" x2="20" y2="17" />
        </svg>
      </button>
    </>
  );
};
