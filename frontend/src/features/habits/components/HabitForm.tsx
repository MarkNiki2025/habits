import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { HabitIcon } from '@/features/habits/components/HabitIcon';
import { getSchedule } from '@/features/habits/getSchedule';
import { createHabit, updateHabit } from '@/features/habits/habitsApi';
import { Button } from '@/shared/components/Button';
import { Input } from '@/shared/components/Input';
import { Modal } from '@/shared/components/Modal';
import type { Habit } from '@/shared/types';
import { getApiErrorMessage } from '@/shared/utils/apiError';

const icons = [
  { value: 'book', label: 'Книга' },
  { value: 'walk', label: 'Прогулянка' },
  { value: 'droplet', label: 'Вода' },
  { value: 'apple', label: 'Яблуко' },
  { value: 'brain', label: 'Мозок' },
  { value: 'dumbbell', label: 'Гантель' },
  { value: 'moon', label: 'Сон' },
];

const colors = [
  { value: '#F5A623', label: 'Жовтий' },
  { value: '#4A90E2', label: 'Блакитний' },
  { value: '#E5636F', label: 'Червоний' },
  { value: '#7ED321', label: 'Зелений' },
  { value: '#BD10E0', label: 'Фіолетовий' },
];

const days = [
  { value: '1', label: 'Пн' },
  { value: '2', label: 'Вт' },
  { value: '3', label: 'Ср' },
  { value: '4', label: 'Чт' },
  { value: '5', label: 'Пт' },
  { value: '6', label: 'Сб' },
  { value: '0', label: 'Нд' },
];

const schema = z.object({
  name: z.string().trim().min(1, 'Введи назву').max(100, 'Не більше 100 символів'),
  icon: z.string().min(1, 'Обери іконку'),
  color: z.string().min(1, 'Обери колір'),
  daysOfWeek: z.array(z.string()).min(1, 'Обери хоча б один день'),
});

type FormValues = z.infer<typeof schema>;

type HabitFormProps = {
  habit?: Habit;
  onClose: () => void;
  onSaved: () => void;
};

const legendClass = 'mb-2 text-xs font-bold tracking-wide text-indigo-900/60 uppercase';
const focusClass = 'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-indigo-500';

function HabitForm({ habit, onClose, onSaved }: HabitFormProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const schedule = habit ? getSchedule(habit, '9999-12-31') : undefined;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: habit?.name ?? '',
      icon: habit?.icon ?? 'book',
      color: habit?.color ?? colors[0].value,
      daysOfWeek: habit ? (schedule?.daysOfWeek.map(String) ?? []) : days.map((day) => day.value),
    },
  });

  async function onSubmit(values: FormValues) {
    setSubmitError(null);
    const input = { ...values, daysOfWeek: values.daysOfWeek.map(Number) };

    try {
      if (habit) await updateHabit(habit.id, input);
      else await createHabit(input);
      onSaved();
    } catch (reason: unknown) {
      setSubmitError(getApiErrorMessage(reason, 'Не вдалося зберегти звичку.'));
    }
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
      {submitError && <p role="alert" className="m-0 text-sm text-red-600">{submitError}</p>}

      <Input label="Назва" placeholder="Читати 20 хв" error={errors.name?.message} {...register('name')} />

      <fieldset className="m-0 border-0 p-0">
        <legend className={legendClass}>Іконка</legend>
        <div className="flex flex-wrap gap-2">
          {icons.map(({ value, label }) => (
            <label key={value} className="cursor-pointer" title={label}>
              <input type="radio" value={value} aria-label={label} className="peer sr-only" {...register('icon')} />
              <span className={`grid h-9 w-11 place-items-center rounded-full border border-indigo-200 peer-checked:border-indigo-500 peer-checked:bg-indigo-100 ${focusClass}`}>
                <HabitIcon name={value} />
              </span>
            </label>
          ))}
        </div>
        {errors.icon && <p className="m-0 mt-1 text-sm text-red-600">{errors.icon.message}</p>}
      </fieldset>

      <fieldset className="m-0 border-0 p-0">
        <legend className={legendClass}>Колір</legend>
        <div className="flex flex-wrap gap-2">
          {colors.map(({ value, label }) => (
            <label key={value} className="cursor-pointer" title={label}>
              <input type="radio" value={value} aria-label={label} className="peer sr-only" {...register('color')} />
              <span
                className={`block size-8 rounded-full border-2 border-white peer-checked:ring-2 peer-checked:ring-indigo-950 ${focusClass}`}
                style={{ backgroundColor: value }}
              />
            </label>
          ))}
        </div>
        {errors.color && <p className="m-0 mt-1 text-sm text-red-600">{errors.color.message}</p>}
      </fieldset>

      <fieldset className="m-0 border-0 p-0">
        <legend className={legendClass}>Дні</legend>
        <div className="flex flex-wrap gap-1.5">
          {days.map(({ value, label }) => (
            <label key={value} className="cursor-pointer">
              <input type="checkbox" value={value} className="peer sr-only" {...register('daysOfWeek')} />
              <span className={`grid h-8 w-10 place-items-center rounded-full border border-indigo-200 text-sm peer-checked:border-indigo-500 peer-checked:bg-indigo-500 peer-checked:text-white ${focusClass}`}>
                {label}
              </span>
            </label>
          ))}
        </div>
        {errors.daysOfWeek && <p className="m-0 mt-1 text-sm text-red-600">{errors.daysOfWeek.message}</p>}
      </fieldset>

      <div className="flex justify-between gap-2">
        <Button variant="secondary" onClick={onClose}>Скасувати</Button>
        <Button type="submit" className="border-indigo-500! bg-indigo-500! hover:bg-indigo-600!" disabled={isSubmitting}>
          {isSubmitting ? 'Збереження…' : 'Зберегти'}
        </Button>
      </div>
    </form>
  );
}

export function HabitFormModal({ open, ...props }: HabitFormProps & { open: boolean }) {
  return (
    
    <Modal open={open} onClose={props.onClose} title={props.habit ? 'Редагувати звичку' : 'Нова звичка'}>
      <HabitForm {...props} />
    </Modal>
  );
}