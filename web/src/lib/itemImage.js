// Central image resolver for shop items.
//
// Resolution order:
//   1. explicit URL in item.images[0]
//   2. category-specific auto-resolve:
//        vehicle -> https://docs.fivem.net/vehicles/<spawnName>.webp
//        item / tool / weapon -> <itemImagePath><itemName>.png
//        (weapons fall back to the lowercased weaponName when itemName
//         is blank, matching ox_inventory's weapon_xxx convention)
//   3. the bundled placeholder SVG

export const PLACEHOLDER = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><rect width='200' height='200' fill='%2318181b'/><rect x='70' y='60' width='60' height='50' rx='4' fill='none' stroke='%2371717a' stroke-width='4'/><circle cx='90' cy='80' r='8' fill='none' stroke='%2371717a' stroke-width='3'/><path d='M50 150l40-40 30 30 20-20 30 30' fill='none' stroke='%2371717a' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/></svg>";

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
    return base + name + '.png';
  }

  return PLACEHOLDER;
}
