import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/cat_side_scroller/',
  plugins: [react()]
});
