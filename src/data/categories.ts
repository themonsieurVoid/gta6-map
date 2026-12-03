import type { Category, Group } from '../types'

export const GROUPS: Group[] = [
  { id: 'video', name: 'Секреты с видео', color: '#EB1E8A' },
  { id: 'heist', name: 'Ограбления и деньги', color: '#22C55E' },
  { id: 'transport', name: 'Транспорт', color: '#3B82F6' },
  { id: 'fun', name: 'Развлечения', color: '#A855F7' },
  { id: 'collect', name: 'Коллекции', color: '#F59E0B' },
  { id: 'places', name: 'Магазины и еда', color: '#14B8A6' },
  { id: 'single', name: 'Прочее', color: '#EF4444' },
]

const g = (id: string) => GROUPS.find((x) => x.id === id)!.color

export const CATEGORIES: Category[] = [
  // Секреты с видео
  { id: 'video', name: 'С видео', group: 'video', color: g('video'), icon: '▶' },
  { id: 'easter', name: 'Пасхалки', group: 'video', color: g('video'), icon: '✦' },

  // Ограбления и деньги
  { id: 'safes', name: 'Сейфы', group: 'heist', color: g('heist'), icon: '🔐', quick: ['money'] },
  { id: 'atm_tow', name: 'Банкоматы (можно утащить)', group: 'heist', color: g('heist'), icon: '🏧', quick: ['money'] },
  { id: 'atm', name: 'Банкоматы', group: 'heist', color: g('heist'), icon: '$', quick: ['money'] },
  { id: 'banks', name: 'Банки', group: 'heist', color: g('heist'), icon: '🏦', quick: ['money'] },
  { id: 'jewelry', name: 'Ювелирные (витрины)', group: 'heist', color: g('heist'), icon: '💎', quick: ['money'] },
  { id: 'pawn', name: 'Ломбарды (скупщики)', group: 'heist', color: g('heist'), icon: '🕶', quick: ['money'] },
  { id: 'convenience', name: 'Магазины у дома', group: 'heist', color: g('heist'), icon: '🏪', quick: ['money'] },
  { id: 'shops_rob', name: 'Алкомаркеты и займы', group: 'heist', color: g('heist'), icon: '🛒', quick: ['money'] },
  { id: 'crime', name: 'Преступные группировки', group: 'heist', color: g('heist'), icon: '☠', quick: ['money', 'weapons'] },

  // Транспорт
  { id: 'rare_cars', name: 'Редкие автомобили', group: 'transport', color: g('transport'), icon: '🚗', quick: ['cars'] },
  { id: 'gas', name: 'Заправки', group: 'transport', color: g('transport'), icon: '⛽', quick: ['cars'] },
  { id: 'chargers', name: 'Зарядные станции', group: 'transport', color: g('transport'), icon: '⚡', quick: ['cars'] },
  { id: 'carwash', name: 'Автомойки', group: 'transport', color: g('transport'), icon: '💧', quick: ['cars'] },
  { id: 'tuning', name: 'Тюнинг', group: 'transport', color: g('transport'), icon: '🔧', quick: ['cars'] },
  { id: 'spray', name: "Покраска (Pay'n'Spray)", group: 'transport', color: g('transport'), icon: '🎨', quick: ['cars'] },
  { id: 'stations', name: 'Вокзалы и порты', group: 'transport', color: g('transport'), icon: '🚆', quick: ['cars'] },
  { id: 'garages', name: 'Гаражи', group: 'transport', color: g('transport'), icon: '🅿', quick: ['cars'] },

  // Развлечения
  { id: 'races', name: 'Гонки', group: 'fun', color: g('fun'), icon: '🏁', quick: ['cars'] },
  { id: 'jumps', name: 'Трюковые прыжки', group: 'fun', color: g('fun'), icon: '🚀', quick: ['cars'] },
  { id: 'aerial', name: 'Воздушные трюки', group: 'fun', color: g('fun'), icon: '✈', quick: ['cars'] },
  { id: 'base', name: 'Бейсджампинг', group: 'fun', color: g('fun'), icon: '🪂' },
  { id: 'drones', name: 'Гонки дронов', group: 'fun', color: g('fun'), icon: '🛸' },
  { id: 'range', name: 'Тиры', group: 'fun', color: g('fun'), icon: '🎯', quick: ['weapons'] },
  { id: 'fishing', name: 'Рыбалка', group: 'fun', color: g('fun'), icon: '🎣' },
  { id: 'golf', name: 'Гольф и мини-гольф', group: 'fun', color: g('fun'), icon: '⛳' },
  { id: 'games', name: 'Баскетбол, бильярд, аркады', group: 'fun', color: g('fun'), icon: '🎱' },
  { id: 'encounters', name: 'Случайные встречи', group: 'fun', color: g('fun'), icon: '❗' },

  // Коллекции
  { id: 'cards', name: 'Коллекционные карты', group: 'collect', color: g('collect'), icon: '🃏' },
  { id: 'doubloons', name: 'Дублоны', group: 'collect', color: g('collect'), icon: '🪙' },
  { id: 'flamingos', name: 'Кокаиновые фламинго', group: 'collect', color: g('collect'), icon: '🦩' },
  { id: 'meteorites', name: 'Метеориты', group: 'collect', color: g('collect'), icon: '☄' },
  { id: 'scoop', name: 'Контейнеры Scoop', group: 'collect', color: g('collect'), icon: '📦' },
  { id: 'reading', name: 'Журналы и книги', group: 'collect', color: g('collect'), icon: '📖' },
  { id: 'art', name: 'Стрит-арт и муралы', group: 'collect', color: g('collect'), icon: '🖼' },
  { id: 'misc', name: 'Прочие находки', group: 'collect', color: g('collect'), icon: '🔎' },

  // Магазины и еда
  { id: 'street_food', name: 'Уличная еда', group: 'places', color: g('places'), icon: '🌮' },
  { id: 'food', name: 'Бары и кафе', group: 'places', color: g('places'), icon: '🍔' },
  { id: 'style', name: 'Одежда и салоны', group: 'places', color: g('places'), icon: '👕' },
  { id: 'shops', name: 'Прочие магазины', group: 'places', color: g('places'), icon: '🛍' },
  { id: 'gyms', name: 'Спортзалы и клубы', group: 'places', color: g('places'), icon: '💪' },

  // Отдельно
  { id: 'ammu', name: 'Ammu-Nation', group: 'single', color: g('single'), icon: '🔫', quick: ['weapons'] },
  { id: 'weapons', name: 'Оружие (находки)', group: 'single', color: g('single'), icon: '⚔', quick: ['weapons'] },
  { id: 'safehouse', name: 'Убежища', group: 'single', color: '#F59E0B', icon: '🏠' },
  { id: 'contacts', name: 'Контакты', group: 'single', color: g('single'), icon: '📞' },
]

export const CATEGORY_BY_ID: Record<string, Category> = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]))
export const GROUP_BY_ID: Record<string, Group> = Object.fromEntries(GROUPS.map((x) => [x.id, x]))

export const CUSTOM_CATEGORY: Category = {
  id: 'custom',
  name: 'Мои метки',
  group: 'single',
  color: '#06B6D4',
  icon: '★',
}
