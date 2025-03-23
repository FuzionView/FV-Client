import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import { nodePolyfills } from 'vite-plugin-node-polyfills';

// https://vitejs.dev/config/
export default ({ mode }) => {
  // Load app-level env vars to node-level env vars.
  const { VITE_SHAREDGEO_SSO_PASSWORD: SSO_PASS = '', VITE_SHAREDGEO_SSO_USERNAME: SSO_USER = '' } =
    {
      ...process.env,
      ...loadEnv(mode, process.cwd()),
    };

  return defineConfig({
    base: './',
    css: {
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler',
        },
      },
    },
    plugins: [react(), nodePolyfills()],
    resolve: {
      alias: {
        '@components': path.resolve(__dirname, './src/components'),
        '@constants': path.resolve(__dirname, './src/constants'),
        '@modules': path.resolve(__dirname, './node_modules'),
        '@pages': path.resolve(__dirname, './src/pages'),
        '@router': path.resolve(__dirname, './src/router'),
        '@store': path.resolve(__dirname, './src/store'),
        '@styles': path.resolve(__dirname, './src/styles'),
        '@types': path.resolve(__dirname, './src/types'),
        '@utils': path.resolve(__dirname, './src/utils'),
      },
    },
    server: {
      port: 5174,
      proxy: {
        '/api': {
          changeOrigin: true,
          configure: (proxy, options) => {
            const username = SSO_USER;
            const password = SSO_PASS;
            options.auth = `${username}:${password}`;
          },
          rewrite: (path) => path.replace(/^\/api/, ''),
          secure: false,
          target: 'https://uumpt.sharedgeo.net',
        },
      },
    },
  });
};
