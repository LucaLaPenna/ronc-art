import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://ronc-art.co.uk',
  output: 'static',
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "object-src 'none'",
        "base-uri 'none'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "form-action 'self'",
      ],
    },
  },
});
