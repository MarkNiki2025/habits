import CheckinCircle from "@/features/checkins/CheckinCircle";
import { getScheduleText } from "@/shared/utils/dateHelpers";
import type { Habit } from "@/shared/types";

type HabitCardProps = {
  habit: Habit;
  checked: boolean;
  pending: boolean;
  onToggle: () => void;
};

export default function HabitCard({ habit, checked, pending, onToggle }: HabitCardProps) {
  const schedule = habit.scheduleVersions.find((version) => version.effectiveTo === null);
  const scheduleText = schedule ? getScheduleText(schedule.daysOfWeek) : "За розкладом";
  const iconColor = /^#[\da-f]{3,8}$/i.test(habit.color) ? habit.color : "#4b694f";

  return (
    <li className={`flex min-h-22 items-center gap-3 rounded-[18px] border border-[#e0e3da] bg-white px-4 py-3 shadow-[0_5px_18px_rgba(44,53,39,0.035)] sm:gap-4 sm:px-5 ${checked ? "opacity-75" : ""}`}>
      <span className="grid size-12 shrink-0 place-items-center rounded-[14px] bg-[#f0f4eb] text-2xl" style={{ color: iconColor }} aria-hidden="true">{habit.icon}</span>
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-[15px] font-semibold text-[#20231f] sm:text-base ${checked ? "line-through decoration-[#7c987e]" : ""}`}>{habit.name}</span>
        <span className="mt-1 block text-xs text-[#797d75]">{scheduleText}</span>
      </span>
      <CheckinCircle checked={checked} pending={pending} habitName={habit.name} onClick={onToggle} />
    </li>
  );
}
