// Settings the build reads. Each value ends up in dist/exhibit.json, which the
// Drupal module (embedded_exhibits) checks before it deploys a build.
export default {
  // Custom element name. It must contain a hyphen and be unique to this
  // exhibit, e.g. "sacda-union-zindabad".
  tag: 'sacda-exhibit-example',
  // Fallback title and description for pages that do not set their own meta.
  title: 'Example exhibit',
  description: 'A starting point for a SACDA exhibit.'
};
