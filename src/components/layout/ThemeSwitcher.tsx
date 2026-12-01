import { motion } from 'framer-motion';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { setTheme, type Theme } from '@/features/ui/uiSlice';
import { cn } from '@/lib/utils';

/**
 * زرار عايم بيخلّي العميل يجرّب أشكال الموقع ويختار.
 * لما يتم الاختيار: اقفله من site.showThemeSwitcher وثبّت الشكل في uiSlice.
 */
const options: { id: Theme; label: string; swatch: string }[] = [
  { id: 'light', label: 'فاتح', swatch: 'bg-[#F4F4F6]' },
  { id: 'dark', label: 'غامق', swatch: 'bg-[#1B1C21]' },
  { id: 'blush', label: 'وردي', swatch: 'bg-[#FBE4F0]' },
];

export function ThemeSwitcher() {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((state) => state.ui.theme);
  const introDone = useAppSelector((state) => state.ui.introDone);

  return (
    <motion.div
      role="radiogroup"
      aria-label="شكل الموقع"
      className="fixed bottom-5 right-5 z-40 flex items-center gap-1 rounded-full border border-ink-600 bg-ink-800/90 p-1.5 shadow-xl shadow-black/10 backdrop-blur"
      initial={{ y: 80, opacity: 0 }}
      animate={introDone ? { y: 0, opacity: 1 } : undefined}
      transition={{ delay: 1.2, type: 'spring', stiffness: 260, damping: 24 }}
    >
      <span className="hidden px-2 text-xs font-medium text-paper/60 sm:inline">الشكل</span>
      {options.map((option) => {
        const active = option.id === theme;
        return (
          <button
            key={option.id}
            role="radio"
            aria-checked={active}
            aria-label={option.label}
            title={option.label}
            onClick={() => dispatch(setTheme(option.id))}
            className={cn(
              'relative flex h-9 items-center gap-2 rounded-full px-2.5 text-xs font-semibold transition-colors sm:px-3',
              active ? 'text-white' : 'text-paper/70 hover:text-paper',
            )}
          >
            {active && (
              <motion.span
                layoutId="theme-pill"
                className="absolute inset-0 rounded-full bg-brand-pink"
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              />
            )}
            <span className={cn('relative h-3.5 w-3.5 rounded-full border border-black/15', option.swatch)} />
            <span className="relative hidden sm:inline">{option.label}</span>
          </button>
        );
      })}
    </motion.div>
  );
}
