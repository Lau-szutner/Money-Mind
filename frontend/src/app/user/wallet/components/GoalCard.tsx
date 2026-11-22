import {
  FaBriefcase,
  FaBullseye,
  FaDesktop,
  FaGraduationCap,
} from 'react-icons/fa';
import type { Goal } from './goalTypes';

type GoalCardProps = {
  goal: Goal;
  onDelete: () => void;
  onContribute: () => void;
};

export const GoalCard = ({
  goal,
  onDelete,
  onContribute,
}: GoalCardProps) => {
  const target = Number(goal.target_amount);
  const saved = Number(goal.saved_amount);
  const progress =
    target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
  const normalizedTitle = goal.title.toLowerCase();
  const GoalIcon = /educ|estud|curso/.test(normalizedTitle)
    ? FaGraduationCap
    : /negoc|business|emprend/.test(normalizedTitle)
      ? FaBriefcase
      : /pc|comput|ordenador/.test(normalizedTitle)
        ? FaDesktop
        : FaBullseye;

  return (
    <article className="grid min-w-0 grid-cols-[42px_1fr] items-center gap-2 rounded-md bg-[#323232] p-2">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eef8ff] text-greenIn">
        <GoalIcon aria-hidden="true" size={17} />
      </div>
      <div className="min-w-0 text-white">
        <div className="flex items-center justify-between gap-1">
          <h3 className="truncate text-xs font-semibold">{goal.title}</h3>
          <span className="shrink-0 text-xs font-semibold">
            ${target.toLocaleString('es-AR')}
          </span>
        </div>
        <p className="mt-0.5 text-[10px] text-gray-300">
          {progress}% de la meta
        </p>
        <div
          className="relative mt-1 h-1 overflow-hidden rounded-full bg-gray-500"
          aria-label={`${progress}% completado`}
        >
          <div
            className="absolute left-0 top-0 h-full rounded-full bg-greenIn"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-2 flex gap-1">
          <button
            type="button"
            className="rounded bg-greenIn px-2 py-0.5 text-[10px]"
            onClick={onContribute}
          >
            Aportar
          </button>
          <button
            type="button"
            className="rounded bg-redSpend px-2 py-0.5 text-[10px]"
            onClick={onDelete}
          >
            Eliminar
          </button>
        </div>
      </div>
    </article>
  );
};
