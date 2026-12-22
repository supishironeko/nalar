import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

const envDir = fileURLToPath(new URL('../../', import.meta.url));
const SECRET_NAME = /SECRET|PRIVATE|PASSWORD|TOKEN|SERVICE_ACCOUNT|SPREADSHEET/i;

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, envDir, 'VITE_');

  const leaking = Object.keys(env).filter((name) => SECRET_NAME.test(name));
  if (leaking.length > 0) throw new Error(`These VITE_* variables would be public: ${leaking.join(', ')}`);

  const base = env.VITE_BASE_PATH || '/';
  if (!/^\/(?:[A-Za-z0-9._-]+\/)*$/.test(base)) {
    throw new Error('VITE_BASE_PATH must start and end with "/", for example /pahamin/');
  }

  return { base, envDir, plugins: [react()], build: { target: 'baseline-widely-available' } };
});
