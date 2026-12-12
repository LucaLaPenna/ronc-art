import { defineConfig } from 'astro/config';

const mediaOrigin = process.env.PUBLIC_MEDIA_BASE_URL
  ? new URL(process.env.PUBLIC_MEDIA_BASE_URL).origin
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
        `img-src 'self' data:${mediaOrigin ?? ''}`,
        `media-src 'self' ${mediaOrigin ?? ''}`,
        "font-src 'self'",
        "connect-src 'self'",
        "form-action 'self'",
      ],
    },
  },
});
