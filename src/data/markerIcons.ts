/**
 * Набор векторных SVG-иконок (14px, viewBox 24x24, stroke-width 2.2) для бейджей маркеров на карте.
 * Все пути используют currentColor, чтобы окрашиваться в цвет рамки категории.
 */
const SVG_PATHS: Record<string, string> = {
  // Секреты, пасхалки и коллекции (#FACC15)
  video: '<polygon points="6 4 20 12 6 20 6 4"/>',
  easter: '<path d="M2 18h20l-2-11-5 4-3-6-3 6-5-4-2 11z"/>',
  cards: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M12 8l2 4-2 4-2-4 2-4z"/>',
  doubloons: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10.5h5M9.5 13.5h5"/>',
  flamingos: '<path d="M12 3l2.6 5.6L21 9.5l-4.6 4.2 1.2 6.3L12 17l-5.6 3 1.2-6.3L3 9.5l6.4-.9L12 3z"/>',
  meteorites: '<polygon points="12 2 19 9 16 21 8 21 5 9 12 2"/>',
  scoop: '<path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3.3 8L12 13l8.7-5M12 13v9"/>',
  reading: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 18.5v-13z"/><path d="M8 7h8M8 11h6"/>',
  art: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  misc: '<polygon points="12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9 12 2"/>',

  // Банкоматы (#38BDF8)
  atm: '<line x1="12" y1="2" x2="12" y2="22"/><path d="M17 6.5c0-1.9-2.2-3.5-5-3.5s-5 1.6-5 3.5S9.2 10 12 10s5 1.6 5 3.5-2.2 3.5-5 3.5-5-1.6-5-3.5"/>',
  atm_tow: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 8v8M14.5 10c0-1-1.1-1.5-2.5-1.5S9.5 9 9.5 10s1.1 1.5 2.5 1.5 2.5.5 2.5 1.5-1.1 1.5-2.5 1.5-2.5-.5-2.5-1.5"/>',

  // Сейфы, кодовые двери и закрытые гаражи (#F59E0B)
  safes: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><circle cx="12" cy="16" r="1.2"/>',
  keypad_doors: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3M19 4l2 2"/>',
  garages: '<rect x="3" y="9" width="18" height="12" rx="1.5"/><path d="M3 9l9-5 9 5M7 14h10M7 18h10"/>',

  // Редкие автомобили (#38BDF8)
  rare_cars: '<path d="M5 17h14M4 13l2-5h12l2 5v4h-2v-1H6v1H4v-4z"/><circle cx="7.5" cy="14.5" r="1"/><circle cx="16.5" cy="14.5" r="1"/>',

  // Магазины у дома, заправки, зарядки, тюнинг, бары (#22D3EE)
  convenience: '<path d="M6 6h15l-1.5 9h-12z"/><path d="M6 6L5 3H2"/><circle cx="9" cy="20" r="1.2"/><circle cx="17" cy="20" r="1.2"/>',
  gas: '<path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16"/><path d="M3 21h13M7 7h5v4H7zM15 9h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V9l-2-2"/>',
  chargers: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  tuning: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4l-6 6a1.5 1.5 0 0 0 2.1 2.1l6-6a4 4 0 0 0 5.4-5.4l-2.3 2.3-2.1-2.1 2.3-2.3z"/>',
  spray: '<path d="M12 2.7l5.7 5.7a8 8 0 1 1-11.4 0L12 2.7z"/>',
  carwash: '<path d="M12 3s6 6.8 6 11a6 6 0 1 1-12 0c0-4.2 6-11 6-11z"/>',
  stations: '<rect x="5" y="3" width="14" height="14" rx="2"/><path d="M5 11h14M8 21l2-4M16 21l-2-4"/>',
  food: '<path d="M8 22h8M12 15v7M5 3h14l-7 12L5 3z"/>',
  style: '<path d="M20 7l-4-3-4 2-4-2-4 3 2 4h2v10h8V11h2l2-4z"/>',
  shops: '<path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7V5a3 3 0 0 1 6 0v2"/>',
  gyms: '<path d="M6.5 7v10M17.5 7v10M3.5 9v6M20.5 9v6M6.5 12h11"/>',

  // Уличная еда (#FB923C)
  street_food: '<path d="M4 11h16a7 7 0 0 0-16 0zM3 15h18M5 19h14a2 2 0 0 0 2-2v-2H3v2a2 2 0 0 0 2 2z"/>',

  // Убежища и оружие (#4ADE80)
  safehouse: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6.5h-5V21H4a1 1 0 0 1-1-1v-9.5z"/>',
  ammu: '<circle cx="12" cy="12" r="7"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/>',
  weapons: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/>',
  range: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',

  // Ювелирные налёты, банки, нелегальные точки (#FB7185)
  jewelry: '<polygon points="6 3 18 3 22 9 12 21 2 9 6 3"/><path d="M2 9h20M12 21L8.5 9 12 3l3.5 6L12 21z"/>',
  banks: '<path d="M3 10h18M5 10v8M10 10v8M14 10v8M19 10v8M2 20h20M12 3l9 5H3l9-5z"/>',
  crime: '<circle cx="12" cy="10" r="6"/><path d="M9 16v3h6v-3M9.5 10h.01M14.5 10h.01"/>',
  pawn: '<path d="M9 4h6l1 4c3 1.5 4 5 4 8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4c0-3 1-6.5 4-8l1-4z"/><path d="M9 8h6"/>',
  shops_rob: '<path d="M9 4h6l1 4c3 1.5 4 5 4 8a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4c0-3 1-6.5 4-8l1-4z"/><line x1="12" y1="11" x2="12" y2="17"/>',
  contacts: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7A2 2 0 0 1 22 16.9z"/>',

  // Развлечения (#C084FC)
  races: '<path d="M4 21V4"/><path d="M4 4h14l-2.5 5L18 14H4"/>',
  jumps: '<path d="M4 19L19 6M13 6h6v6M4 19h16"/>',
  aerial: '<path d="M2 16l9-4V4.5a1.5 1.5 0 0 1 3 0V12l8 4v2l-8-2v4l2 1.5V23l-3.5-1-3.5 1v-1.5L11 20v-4l-9 2v-2z"/>',
  base: '<path d="M4 11a8 8 0 0 1 16 0H4z"/><path d="M4 11l8 9 8-9M12 11v9"/>',
  drones: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8 8l8 8M16 8l-8 8"/>',
  fishing: '<path d="M18 12c-2.5-3.5-6-5-10-4-1.5 1.2-2.5 2.5-3 4 .5 1.5 1.5 2.8 3 4 4 1 7.5-.5 10-4z"/><path d="M18 12l4-3v6l-4-3z"/>',
  golf: '<path d="M7 21V4l10 4-10 4M4 21h10"/>',
  games: '<rect x="3" y="7" width="18" height="10" rx="4"/><path d="M7 12h4M9 10v4M15.5 11h.01M17.5 13h.01"/>',
  encounters: '<line x1="12" y1="5" x2="12" y2="14"/><circle cx="12" cy="18.5" r="1.2"/>',

  // Пользовательская метка
  custom: '<path d="M12 3l2.6 5.6L21 9.5l-4.6 4.2 1.2 6.3L12 17l-5.6 3 1.2-6.3L3 9.5l6.4-.9L12 3z"/>',
}

const FALLBACK_PATH = '<circle cx="12" cy="12" r="4"/>'

/** Возвращает чистый 14px SVG-элемент категории для L.divIcon. */
export function getMarkerSvg(categoryId: string, size = 14): string {
  const path = SVG_PATHS[categoryId] ?? FALLBACK_PATH
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`
}
