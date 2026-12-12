import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

// Allow project photographs and videos from the persistent media CloudFront
// distribution (infrastructure/media) when PUBLIC_MEDIA_BASE_URL is set.
const { PUBLIC_MEDIA_BASE_URL } = loadEnv(
  process.env.NODE_ENV ?? 'development',
  process.cwd(),
  'PUBLIC_',
);
const mediaOrigin = PUBLIC_MEDIA_BASE_URL
  ? new URL(PUBLIC_MEDIA_BASE_URL).origin
  : '';

if (mediaOrigin && !mediaOrigin.startsWith('https://')) {
  throw new Error('PUBLIC_MEDIA_BASE_URL must be an HTTPS URL.');
}

const withMedia = (directive) =>
  mediaOrigin ? `${directive} ${mediaOrigin}` : directive;

export default defineConfig({
  site: 'https://ronc-art.co.uk',
  output: 'static',
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "object-src 'none'",
        "base-uri 'none'",
        withMedia("img-src 'self' data:"),
        withMedia("media-src 'self'"),
        "font-src 'self'",
        "connect-src 'self'",
        "form-action 'self'",
      ],
    },
  },
});
