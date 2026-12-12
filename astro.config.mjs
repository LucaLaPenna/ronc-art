import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

const { PUBLIC_MEDIA_BASE_URL } = loadEnv(
  process.env.NODE_ENV ?? 'development',
  process.cwd(),
  'PUBLIC_',
);
const mediaOrigin = PUBLIC_MEDIA_BASE_URL
  ? new URL(PUBLIC_MEDIA_BASE_URL).origin
  : null;

export default defineConfig({
  site: 'https://ronc-art.co.uk',
  output: 'static',
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "object-src 'none'",
        "base-uri 'none'",
        `img-src 'self' data: ${mediaOrigin ?? ''}`,
        `media-src 'self' ${mediaOrigin ?? ''}`,
        "font-src 'self'",
        "connect-src 'self'",
        "form-action 'self'",
      ],
    },
  },
});
