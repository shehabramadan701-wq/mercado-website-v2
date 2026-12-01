import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { site } from '@/config/site';
import { setTheme, themes, type Theme } from '@/features/ui/uiSlice';

const STORAGE_KEY = 'mercado-theme-v3';

/**
 * بيحط الشكل المختار على <html data-theme="...">.
 * أول مرة: من اللينك (?theme=dark) ← أو آخر اختيار للزائر ← أو الفاتح.
 */
export function useTheme() {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((state) => state.ui.theme);

  useEffect(() => {
    // من غير زرار الاختيار: الشكل ثابت على اللي في uiSlice
    if (!site.showThemeSwitcher) return;
    const fromUrl = new URLSearchParams(window.location.search).get('theme');
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      /* التخزين مقفول (تصفح خفي) — مش مشكلة */
    }
    const initial = [fromUrl, saved].find((value): value is Theme => themes.includes(value as Theme));
    if (initial) dispatch(setTheme(initial));
  }, [dispatch]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* مش مشكلة */
    }
  }, [theme]);
}
