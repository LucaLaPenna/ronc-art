// Project photographs and videos live in the persistent media bucket
// (infrastructure/media) behind CloudFront. PUBLIC_MEDIA_BASE_URL is its
// public HTTPS address. Without it, keys resolve to local paths under public/.
export function mediaBaseUrl(
  // import.meta.env is absent when release scripts load this file in Node.
  configured: string | undefined = import.meta.env?.PUBLIC_MEDIA_BASE_URL,
): string {
  return (configured ?? '').trim().replace(/\/+$/, '');
}

export function mediaUrl(key: string, baseUrl = mediaBaseUrl()): string {
  const cleanKey = key.replace(/^\/+/, '');
  if (!cleanKey || cleanKey.split('/').includes('..')) {
    throw new Error(`Invalid media key: ${key}`);
  }
  return `${baseUrl}/${cleanKey}`;
}
