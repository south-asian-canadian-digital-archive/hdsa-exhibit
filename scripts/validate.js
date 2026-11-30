#!/usr/bin/env node
// Checks a build directory the same way the Drupal module does before it
// deploys one. Usage: node scripts/validate.js [dist]
import { lstat, readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALLOWED_EXTENSIONS, MANIFEST, PAGE_PATTERN, RESERVED_TAGS, SCHEMA, TAG_PATTERN } from './rules.js';

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

export async function validate(dir) {
  const errors = [];
  const files = new Set();
  for await (const file of walk(dir)) {
    const rel = relative(dir, file).split('\\').join('/');
    const stat = await lstat(file);
    if (stat.isSymbolicLink()) errors.push(`${rel}: symbolic links are not allowed`);
    const ext = rel.includes('.') ? rel.slice(rel.lastIndexOf('.') + 1).toLowerCase() : '';
    if (!ALLOWED_EXTENSIONS.has(ext)) errors.push(`${rel}: file type ".${ext}" is not allowed`);
    files.add(rel);
  }

  let manifest;
  try {
    manifest = JSON.parse(await readFile(join(dir, MANIFEST), 'utf8'));
  } catch (e) {
    return [...errors, `${MANIFEST}: missing or not valid JSON (${e.message})`];
  }
  if (manifest.schema !== SCHEMA) errors.push(`${MANIFEST}: schema must be ${SCHEMA}`);
  if (typeof manifest.tag !== 'string' || !TAG_PATTERN.test(manifest.tag) || RESERVED_TAGS.has(manifest.tag)) {
    errors.push(`${MANIFEST}: tag "${manifest.tag}" is not a valid custom element name`);
  }
  if (!files.has(manifest.entry)) errors.push(`${MANIFEST}: entry "${manifest.entry}" does not exist`);
  if (manifest.globalCss != null && !files.has(manifest.globalCss)) {
    errors.push(`${MANIFEST}: globalCss "${manifest.globalCss}" does not exist`);
  }
  if (!Array.isArray(manifest.pages) || !manifest.pages.some((p) => p.path === '')) {
    errors.push(`${MANIFEST}: pages must include the first page (path "")`);
  }
  const seen = new Set();
  for (const page of manifest.pages ?? []) {
    if (typeof page.path !== 'string' || !PAGE_PATTERN.test(page.path)) errors.push(`page "${page.path}": invalid path`);
    if (seen.has(page.path)) errors.push(`page "${page.path}": listed twice`);
    seen.add(page.path);
    if (!files.has(page.file) || !page.file.startsWith('pages/')) errors.push(`page "${page.path}": file "${page.file}" missing`);
  }
  return errors;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] ?? 'dist';
  const errors = await validate(dir);
  if (errors.length) {
    console.error(`${dir} is not a valid exhibit build:\n  - ${errors.join('\n  - ')}`);
    process.exit(1);
  }
  console.log(`${dir} is a valid exhibit build.`);
}
