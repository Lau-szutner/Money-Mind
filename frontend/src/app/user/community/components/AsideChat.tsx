import { useState } from 'react';
import { SectionHeading } from '@/app/user/community/components/SectionHeading';

export const ChatsSection = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <section className="h-fit rounded bg-bgComponents p-3">
      <SectionHeading
        title="Conversaciones · demo"
        expanded={isExpanded}
        controlsId="chat-list"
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
          <p
            id="chat-list"
            aria-hidden={!isExpanded}
            className="py-2 text-sm text-gray-400"
          >
            El chat aún no está disponible. Este espacio es solo una vista de
            demostración.
          </p>
        </div>
      </div>
    </section>
  );
};
