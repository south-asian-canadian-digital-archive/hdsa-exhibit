// Rules the Drupal module also enforces. A build that breaks them is rejected
// when the site deploys it, so check them here first.

export const MANIFEST = 'exhibit.json';
export const SCHEMA = 1;

// Custom element names: lowercase, start with a letter, contain a hyphen.
export const TAG_PATTERN = /^[a-z][a-z0-9._]*-[a-z0-9._-]*$/;
export const RESERVED_TAGS = new Set([
  'annotation-xml', 'color-profile', 'font-face', 'font-face-src',
  'font-face-uri', 'font-face-format', 'font-face-name', 'missing-glyph'
]);

// Page paths: '' or lowercase segments separated by /.
export const PAGE_PATTERN = /^(?:[a-z0-9][a-z0-9_-]*(?:\/[a-z0-9][a-z0-9_-]*)*)?$/;

// Only these file types may be in a build. Nothing the web server could run.
export const ALLOWED_EXTENSIONS = new Set([
  'html', 'css', 'js', 'mjs', 'json', 'map', 'txt', 'xml', 'csv', 'geojson', 'vtt', 'srt', 'pdf',
  'svg', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'avif', 'ico', 'bmp',
  'woff', 'woff2', 'ttf', 'otf',
  'mp3', 'm4a', 'ogg', 'oga', 'wav', 'flac', 'mp4', 'm4v', 'webm', 'ogv',
  'glb', 'gltf', 'wasm'
]);
