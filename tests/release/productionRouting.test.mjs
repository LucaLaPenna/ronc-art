import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const source = await readFile(
  new URL(
    '../../infrastructure/edge/production-routing.js.tftpl',
    import.meta.url,
  ),
  'utf8',
);
const handler = new Function(`${source}\nreturn handler;`)();

function request(host, uri, querystring = {}) {
  return { request: { uri, querystring, headers: { host: { value: host } } } };
}

test('www visitors are redirected to the bare domain with path and query', () => {
  const response = handler(
    request('www.ronc-art.co.uk', '/projects/', { page: { value: '2' } }),
  );
  assert.equal(response.statusCode, 301);
  assert.equal(
    response.headers.location.value,
    'https://ronc-art.co.uk/projects/?page=2',
  );
});

test('bare domain requests are served with index.html appended', () => {
  assert.equal(
    handler(request('ronc-art.co.uk', '/projects/')).uri,
    '/projects/index.html',
  );
  assert.equal(
    handler(request('ronc-art.co.uk', '/privacy')).uri,
    '/privacy/index.html',
  );
  assert.equal(
    handler(request('ronc-art.co.uk', '/logo.webp')).uri,
    '/logo.webp',
  );
});
