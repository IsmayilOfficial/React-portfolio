import { defineConfig, loadEnv, transformWithEsbuild } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import fs from 'fs';

const projectsDir = path.resolve(__dirname, 'projects');
const mpaInputs: Record<string, string> = {
  main: path.resolve(__dirname, 'index.html'),
};

if (fs.existsSync(projectsDir)) {
  for (const slug of fs.readdirSync(projectsDir)) {
    const htmlPath = path.join(projectsDir, slug, 'index.html');
    if (fs.existsSync(htmlPath)) {
      mpaInputs[slug] = htmlPath;
    }
  }
}

function treatJsAsJsx() {
  return {
    name: 'treat-js-files-as-jsx',
    async transform(code: string, id: string) {
      if (!/\/\d+-[^/]+\/final\/src\/.*\.js$/.test(id)) return null;
      return transformWithEsbuild(code, id, {
        loader: 'jsx',
        jsx: 'automatic',
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [treatJsAsJsx(), react(), tailwindcss()],
    optimizeDeps: {
      esbuildOptions: {
        loader: {
          '.js': 'jsx',
        },
      },
    },
    define: {
      'process.env.REACT_APP_ACCESS_KEY': JSON.stringify(
        env.REACT_APP_ACCESS_KEY || process.env.REACT_APP_ACCESS_KEY || ''
      ),
      'process.env.REACT_APP_MOVIE_API_KEY': JSON.stringify(
        env.REACT_APP_MOVIE_API_KEY || process.env.REACT_APP_MOVIE_API_KEY || ''
      ),
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true,
      proxy: {
        '/api/course-api': {
          target: 'https://course-api.com',
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/api\/course-api/, ''),
        },
      },
    },
    preview: {
      host: '0.0.0.0',
      port: 3000,
      proxy: {
        '/api/course-api': {
          target: 'https://course-api.com',
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/api\/course-api/, ''),
        },
      },
    },
    build: {
      rollupOptions: {
        input: mpaInputs,
      },
    },
  };
});
