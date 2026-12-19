interface Props {
  isOpen: boolean;
  onToggle: () => void;
}

export const ToggleMobileMenu = ({ isOpen, onToggle }: Props) => {
  return (
    <>
      {isOpen && (
        <button
          type="button"
          onClick={onToggle}
          aria-label="Cerrar menú"
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
        />
      )}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
        title={isOpen ? 'Cerrar menú' : 'Abrir menú'}
        className="fixed left-4 top-20 z-40 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-bgComponents text-gray-200 shadow-lg transition hover:border-white/35 hover:text-white md:hidden"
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
