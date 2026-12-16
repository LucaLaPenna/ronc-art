import { access, readdir, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';

export const requiredApprovals = [
  'contentApproved',
  'privacyApproved',
  'cookieAuditApproved',
  'infrastructurePlanApproved',
  'accessibilityApproved',
  'productionApproved',
];

export function missingApprovals(approval) {
  return requiredApprovals.filter((key) => approval[key] !== true);
}

export async function verifyReleaseApproval(approval, business, projects) {
  const missing = missingApprovals(approval);
  for (const key of ['legalName', 'serviceAddress', 'approvalReference']) {
    if (typeof approval[key] !== 'string' || !approval[key].trim()) {
      missing.push(key);
    }
  }
  if (!business.contact.email || !business.contact.phone) {
    missing.push('verified contact details');
  }
  if (!business.social.instagram || !business.social.tiktok) {
    missing.push('verified social links');
  }
  // A project may be shown by video alone, but it needs some real media.
  const hasMedia = (project) =>
    project.photos.length > 0 || (project.videos?.length ?? 0) > 0;
  if (!projects.length || !projects.every(hasMedia)) {
    missing.push('approved project photographs or videos');
  }
  if (
    typeof approval.logoPath !== 'string' ||
    !/^\/images\/[a-z0-9/_-]+\.(svg|webp|avif|png)$/i.test(approval.logoPath)
  ) {
    missing.push('original logo');
  } else {
    try {
      await access(join('public', approval.logoPath.slice(1)));
    } catch {
      missing.push('original logo file');
    }
  }
  if (missing.length) {
    throw new Error('Release blocked: ' + missing.join(', '));
  }
}

const placeholder =
  /development preview|draft for review|preview only|to be supplied|will be added before launch|not an approved public privacy notice|review before publication|portrait pending|photograph pending|require confirmation before launch|contact details and the date of this notice|illustrative design concept|illustrative project preview|illustrative comparison|not completed work|concept-[a-z]+\.[a-z0-9_-]+\.webp/i;

const conceptAsset = /^concept-[a-z]+\.[a-z0-9_-]+\.webp$/i;

// Astro emits statically imported assets even when their markup is not rendered.
export async function removePreviewAssets(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await removePreviewAssets(path);
    } else if (entry.isFile() && conceptAsset.test(entry.name)) {
      await rm(path);
    }
  }
}

export async function verifyPublicBuild(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await verifyPublicBuild(path);
    } else if (entry.isFile() && conceptAsset.test(entry.name)) {
      throw new Error('Preview asset in ' + path);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      const html = await readFile(path, 'utf8');
      if (
        placeholder.test(html) ||
        /name=["']robots["'][^>]*noindex/i.test(html)
      ) {
        throw new Error('Preview content or indexing restriction in ' + path);
      }
    }
  }
}
