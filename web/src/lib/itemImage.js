// Central image resolver for shop items.
//
// Resolution order:
//   1. explicit URL in item.images[0]
//   2. category-specific auto-resolve:
//        vehicle -> https://docs.fivem.net/vehicles/<spawnName>.webp
//        item / tool / weapon -> <itemImagePath><itemName>.png
//        (weapons fall back to the lowercased weaponName when itemName
//         is blank, matching ox_inventory's weapon_xxx convention; a
//         name that already carries an extension is used untouched)
//   3. the bundled placeholder SVG
//
// ox_inventory image packs ship as .png or .webp depending on the
// server, so wire handleItemImageError into the <img onError> — it
// retries the sibling extension once before settling on the placeholder.

import { getUiZoom } from './scale.js';

// Compact placeholder tile — sized to match the ~96px footprint of real
// inventory icons so cards without an image don't stand out from cards
// with one. Theme surface + border with a dim package cube.
export const PLACEHOLDER = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 96 96'><rect x='1.5' y='1.5' width='93' height='93' rx='14' fill='%231a1b1e' stroke='%232c2e33' stroke-width='3'/><g fill='none' stroke='%235c5f66' stroke-width='3.5' stroke-linecap='round' stroke-linejoin='round'><path d='M48 28l17 9.5v19L48 66l-17-9.5v-19L48 28z'/><path d='M48 47l17-9.5M48 47v19M48 47L31 37.5'/></g></svg>";

// Renders a raster icon at exactly its native pixel size on screen by
// compensating for the resolution zoom (the page is zoomed by
// min(w/1920, h/1080), which would otherwise resample every image).
// A ~100px ox_inventory icon therefore maps 1:1 to physical pixels —
// zero upscaling, zero blur. Combine with max-w-full/max-h-full so
// large sources still shrink to fit their box. Wire into <img onLoad>.
export function sizeImageToNative(e) {
  const img = e.target;
  const zoom = getUiZoom() || 1;
  if ((img.src || '').startsWith('data:')) {
    // Placeholder tile — render at the same physical footprint as a
    // native ~96px inventory icon so empty slots match filled ones.
    const px = `${Math.round(96 / zoom)}px`;
    img.style.width = px;
    img.style.height = px;
    return;
  }
  if (!img.naturalWidth) return;
  img.style.width = `${img.naturalWidth / zoom}px`;
  img.style.height = 'auto';
}

const HAS_EXT = /\.(png|webp|jpg|jpeg|gif|svg)$/i;

export function resolveItemImage(item, itemImagePath) {
  if (!item) return PLACEHOLDER;

  // 1. Manual override always wins.
  if (item.images && item.images[0]) return item.images[0];

  // 2. Vehicles use the FiveM docs preview.
  if (item.category === 'vehicle' && item.spawnName) {
    return `https://docs.fivem.net/vehicles/${item.spawnName}.webp`;
  }

  // 3. Items / tools / weapons → inventory image path.
  let name = item.itemName;
  if ((!name || name === '') && item.weaponName) {
    name = item.weaponName.toLowerCase();
  }
  if (name) {
    const base = itemImagePath || 'nui://ox_inventory/web/images/';
    return HAS_EXT.test(name) ? base + name : base + name + '.png';
  }

  return PLACEHOLDER;
}

// Shared <img> onError handler: a .png that fails to load is retried as
// .webp (and vice versa) before giving up. dataset.altSrc records the
// retry so a pair where both extensions 404 can't ping-pong forever.
export function handleItemImageError(e) {
  const img = e.target;
  const src = img.src || '';
  if (img.dataset.altSrc === src) {
    img.style.width = '';
    img.style.height = '';
    img.src = PLACEHOLDER;
    return;
  }
  const m = src.match(/\.(png|webp)$/i);
  if (m) {
    const alt = src.slice(0, -m[0].length) + (m[1].toLowerCase() === 'png' ? '.webp' : '.png');
    img.dataset.altSrc = alt;
    img.src = alt;
    return;
  }
  img.style.width = '';
  img.style.height = '';
  img.src = PLACEHOLDER;
}
