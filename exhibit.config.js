// Settings the build reads. Each value ends up in dist/exhibit.json, which the
// Drupal module (embedded_exhibits) checks before it deploys a build.
export default {
  // Custom element name. It must contain a hyphen and be unique to this
  // exhibit, e.g. "sacda-union-zindabad".
  tag: 'sacda-hdsa',
  // Fallback title and description for pages that do not set their own meta.
  title: 'Historic Discrimination of South Asian Canadians in Vancouver, BC',
  description: 'A timeline of the City of Vancouver’s past decisions and actions that discriminated against South Asian Canadian communities.'
};
