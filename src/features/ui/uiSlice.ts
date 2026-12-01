import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

/** أشكال الموقع اللي العميل يقدر يختار منها */
export type Theme = 'light' | 'dark' | 'blush';
export const themes: Theme[] = ['light', 'dark', 'blush'];

interface UiState {
  /** الـ Preloader خلص؟ (الـ Hero بيستنى ده علشان يبدأ أنيميشن الدخول) */
  introDone: boolean;
  menuOpen: boolean;
  theme: Theme;
}

const initialState: UiState = {
  introDone: false,
  menuOpen: false,
  theme: 'light',
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    finishIntro: (state) => {
      state.introDone = true;
    },
    toggleMenu: (state) => {
      state.menuOpen = !state.menuOpen;
    },
    closeMenu: (state) => {
      state.menuOpen = false;
    },
    setTheme: (state, action: PayloadAction<Theme>) => {
      state.theme = action.payload;
    },
  },
});

export const { finishIntro, toggleMenu, closeMenu, setTheme } = uiSlice.actions;
export default uiSlice.reducer;
