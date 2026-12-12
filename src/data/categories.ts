import type { Category, Group } from '../types'

export const GROUPS: Group[] = [
  { id: 'video', name_en: 'Video Secrets & Easter Eggs', name_ru: 'Секреты с видео', color: '#FACC15' },
  { id: 'heist', name_en: 'Heists & Cash', name_ru: 'Ограбления и деньги', color: '#FB7185' },
  { id: 'transport', name_en: 'Transport', name_ru: 'Транспорт', color: '#38BDF8' },
  { id: 'fun', name_en: 'Activities', name_ru: 'Развлечения', color: '#C084FC' },
  { id: 'collect', name_en: 'Collectibles', name_ru: 'Коллекции', color: '#FACC15' },
  { id: 'places', name_en: 'Shops & Food', name_ru: 'Магазины и еда', color: '#22D3EE' },
  { id: 'single', name_en: 'Other', name_ru: 'Прочее', color: '#4ADE80' },
]

export const CATEGORIES: Category[] = [
  // Video secrets & easter eggs
  { id: 'video', name_en: 'With Video', name_ru: 'С видео', group: 'video', color: '#FACC15', icon: '▶' },
  { id: 'easter', name_en: 'Easter Eggs', name_ru: 'Пасхалки', group: 'video', color: '#FACC15', icon: '✦' },

  // Heists & Cash
  { id: 'safes', name_en: 'Safes', name_ru: 'Сейфы', group: 'heist', color: '#F59E0B', icon: '🔐', quick: ['money'] },
  { id: 'keypad_doors', name_en: 'Keypad Doors', name_ru: 'Кодовые двери', group: 'heist', color: '#F59E0B', icon: '🔑', quick: ['money'] },
  { id: 'atm_tow', name_en: 'Towable ATMs', name_ru: 'Банкоматы (можно утащить)', group: 'heist', color: '#38BDF8', icon: '🏧', quick: ['money'] },
  { id: 'atm', name_en: 'ATMs', name_ru: 'Банкоматы', group: 'heist', color: '#38BDF8', icon: '$', quick: ['money'] },
  { id: 'banks', name_en: 'Banks', name_ru: 'Банки', group: 'heist', color: '#FB7185', icon: '🏦', quick: ['money'] },
  { id: 'jewelry', name_en: 'Jewelry Stores', name_ru: 'Ювелирные (витрины)', group: 'heist', color: '#FB7185', icon: '💎', quick: ['money'] },
  { id: 'pawn', name_en: 'Pawn Shops & Fences', name_ru: 'Ломбарды (скупщики)', group: 'heist', color: '#FB7185', icon: '🕶', quick: ['money'] },
  { id: 'convenience', name_en: 'Convenience Stores', name_ru: 'Магазины у дома', group: 'heist', color: '#22D3EE', icon: '🏪', quick: ['money'] },
  { id: 'shops_rob', name_en: 'Liquor & Loan Shops', name_ru: 'Алкомаркеты и займы', group: 'heist', color: '#FB7185', icon: '🛒', quick: ['money'] },
  { id: 'crime', name_en: 'Criminal Compounds', name_ru: 'Преступные группировки', group: 'heist', color: '#FB7185', icon: '☠', quick: ['money', 'weapons'] },

  // Transport
  { id: 'rare_cars', name_en: 'Rare Vehicles', name_ru: 'Редкие автомобили', group: 'transport', color: '#38BDF8', icon: '🚗', quick: ['cars'] },
  { id: 'gas', name_en: 'Gas Stations', name_ru: 'Заправки', group: 'transport', color: '#22D3EE', icon: '⛽', quick: ['cars'] },
  { id: 'chargers', name_en: 'EV Chargers', name_ru: 'Зарядные станции', group: 'transport', color: '#22D3EE', icon: '⚡', quick: ['cars'] },
  { id: 'carwash', name_en: 'Car Washes', name_ru: 'Автомойки', group: 'transport', color: '#22D3EE', icon: '💧', quick: ['cars'] },
  { id: 'tuning', name_en: 'Mod Shops', name_ru: 'Тюнинг', group: 'transport', color: '#22D3EE', icon: '🔧', quick: ['cars'] },
  { id: 'spray', name_en: "Pay'n'Spray", name_ru: "Покраска (Pay'n'Spray)", group: 'transport', color: '#22D3EE', icon: '🎨', quick: ['cars'] },
  { id: 'stations', name_en: 'Stations & Ferries', name_ru: 'Вокзалы и порты', group: 'transport', color: '#22D3EE', icon: '🚆', quick: ['cars'] },
  { id: 'garages', name_en: 'Garages', name_ru: 'Гаражи', group: 'transport', color: '#F59E0B', icon: '🅿', quick: ['cars'] },

  // Activities
  { id: 'races', name_en: 'Races', name_ru: 'Гонки', group: 'fun', color: '#C084FC', icon: '🏁', quick: ['cars'] },
  { id: 'jumps', name_en: 'Stunt Jumps', name_ru: 'Трюковые прыжки', group: 'fun', color: '#C084FC', icon: '🚀', quick: ['cars'] },
  { id: 'aerial', name_en: 'Aerial Stunts', name_ru: 'Воздушные трюки', group: 'fun', color: '#C084FC', icon: '✈', quick: ['cars'] },
  { id: 'base', name_en: 'Base Jumps', name_ru: 'Бейсджампинг', group: 'fun', color: '#C084FC', icon: '🪂' },
  { id: 'drones', name_en: 'Drone Races', name_ru: 'Гонки дронов', group: 'fun', color: '#C084FC', icon: '🛸' },
  { id: 'range', name_en: 'Shooting Ranges', name_ru: 'Тиры', group: 'fun', color: '#4ADE80', icon: '🎯', quick: ['weapons'] },
  { id: 'fishing', name_en: 'Fishing Hotspots', name_ru: 'Рыбалка', group: 'fun', color: '#C084FC', icon: '🎣' },
  { id: 'golf', name_en: 'Golf & Mini-Golf', name_ru: 'Гольф и мини-гольф', group: 'fun', color: '#C084FC', icon: '⛳' },
  { id: 'games', name_en: 'Basketball, Pool & Arcades', name_ru: 'Баскетбол, бильярд, аркады', group: 'fun', color: '#C084FC', icon: '🎱' },
  { id: 'encounters', name_en: 'Random Encounters', name_ru: 'Случайные встречи', group: 'fun', color: '#C084FC', icon: '❗' },

  // Collectibles
  { id: 'cards', name_en: 'Collectible Cards', name_ru: 'Коллекционные карты', group: 'collect', color: '#FACC15', icon: '🃏' },
  { id: 'doubloons', name_en: 'Doubloons', name_ru: 'Дублоны', group: 'collect', color: '#FACC15', icon: '🪙' },
  { id: 'flamingos', name_en: 'Cocaine Flamingos', name_ru: 'Кокаиновые фламинго', group: 'collect', color: '#FACC15', icon: '🦩' },
  { id: 'meteorites', name_en: 'Meteorites', name_ru: 'Метеориты', group: 'collect', color: '#FACC15', icon: '☄' },
  { id: 'scoop', name_en: 'SCOOP Containers', name_ru: 'Контейнеры Scoop', group: 'collect', color: '#FACC15', icon: '📦' },
  { id: 'reading', name_en: 'Magazines & Books', name_ru: 'Журналы и книги', group: 'collect', color: '#FACC15', icon: '📖' },
  { id: 'art', name_en: 'Street Art & Murals', name_ru: 'Стрит-арт и муралы', group: 'collect', color: '#FACC15', icon: '🖼' },
  { id: 'misc', name_en: 'Other Collectibles', name_ru: 'Прочие находки', group: 'collect', color: '#FACC15', icon: '🔎' },

  // Shops & Food
  { id: 'street_food', name_en: 'Street Food', name_ru: 'Уличная еда', group: 'places', color: '#FB923C', icon: '🌮' },
  { id: 'food', name_en: 'Bars & Cafes', name_ru: 'Бары и кафе', group: 'places', color: '#22D3EE', icon: '🍔' },
  { id: 'style', name_en: 'Clothing & Salons', name_ru: 'Одежда и салоны', group: 'places', color: '#22D3EE', icon: '👕' },
  { id: 'shops', name_en: 'Other Shops', name_ru: 'Прочие магазины', group: 'places', color: '#22D3EE', icon: '🛍' },
  { id: 'gyms', name_en: 'Gyms & Clubs', name_ru: 'Спортзалы и клубы', group: 'places', color: '#22D3EE', icon: '💪' },

  // Standalone
  { id: 'ammu', name_en: 'Ammu-Nation', name_ru: 'Ammu-Nation', group: 'single', color: '#4ADE80', icon: '🔫', quick: ['weapons'] },
  { id: 'weapons', name_en: 'Weapon Pickups', name_ru: 'Оружие (находки)', group: 'single', color: '#4ADE80', icon: '⚔', quick: ['weapons'] },
  { id: 'safehouse', name_en: 'Safehouses', name_ru: 'Убежища', group: 'single', color: '#4ADE80', icon: '🏠' },
  { id: 'contacts', name_en: 'Contacts', name_ru: 'Контакты', group: 'single', color: '#FB7185', icon: '📞' },
]

export const CATEGORY_BY_ID: Record<string, Category> = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]))
export const GROUP_BY_ID: Record<string, Group> = Object.fromEntries(GROUPS.map((x) => [x.id, x]))

export const CUSTOM_CATEGORY: Category = {
  id: 'custom',
  name_en: 'My Markers',
  name_ru: 'Мои метки',
  group: 'single',
  color: '#EB1E8A',
  icon: '★',
}
