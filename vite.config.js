import { defineConfig } from 'vite';
import { resolve } from 'path';

// base: './' にしておくと、GitHub Pages の https://ユーザー名.github.io/リポジトリ名/ でもそのまま動く
export default defineConfig({
  base: './',
  server: { host: true, port: 5173 },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        admin: resolve(__dirname, 'admin.html'),
      },
    },
  },
});
