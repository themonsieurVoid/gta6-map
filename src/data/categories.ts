import type { Category, Group } from '../types'

export const GROUPS: Group[] = [
  { id: 'video', name: 'Секреты с видео', color: '#FACC15' },
  { id: 'heist', name: 'Ограбления и деньги', color: '#FB7185' },
  { id: 'transport', name: 'Транспорт', color: '#38BDF8' },
  { id: 'fun', name: 'Развлечения', color: '#C084FC' },
  { id: 'collect', name: 'Коллекции', color: '#FACC15' },
  { id: 'places', name: 'Магазины и еда', color: '#22D3EE' },
  { id: 'single', name: 'Прочее', color: '#4ADE80' },
]

export const CATEGORIES: Category[] = [
  // Секреты с видео и пасхалки -> золотой #FACC15
  { id: 'video', name: 'С видео', group: 'video', color: '#FACC15', icon: '▶' },
  { id: 'easter', name: 'Пасхалки', group: 'video', color: '#FACC15', icon: '✦' },

  // Ограбления и деньги
  { id: 'safes', name: 'Сейфы', group: 'heist', color: '#F59E0B', icon: '🔐', quick: ['money'] },
  { id: 'atm_tow', name: 'Банкоматы (можно утащить)', group: 'heist', color: '#38BDF8', icon: '🏧', quick: ['money'] },
  { id: 'atm', name: 'Банкоматы', group: 'heist', color: '#38BDF8', icon: '$', quick: ['money'] },
  { id: 'banks', name: 'Банки', group: 'heist', color: '#FB7185', icon: '🏦', quick: ['money'] },
  { id: 'jewelry', name: 'Ювелирные (витрины)', group: 'heist', color: '#FB7185', icon: '💎', quick: ['money'] },
  { id: 'pawn', name: 'Ломбарды (скупщики)', group: 'heist', color: '#FB7185', icon: '🕶', quick: ['money'] },
  { id: 'convenience', name: 'Магазины у дома', group: 'heist', color: '#22D3EE', icon: '🏪', quick: ['money'] },
  { id: 'shops_rob', name: 'Алкомаркеты и займы', group: 'heist', color: '#FB7185', icon: '🛒', quick: ['money'] },
  { id: 'crime', name: 'Преступные группировки', group: 'heist', color: '#FB7185', icon: '☠', quick: ['money', 'weapons'] },

  // Транспорт
  { id: 'rare_cars', name: 'Редкие автомобили', group: 'transport', color: '#38BDF8', icon: '🚗', quick: ['cars'] },
  { id: 'gas', name: 'Заправки', group: 'transport', color: '#22D3EE', icon: '⛽', quick: ['cars'] },
  { id: 'chargers', name: 'Зарядные станции', group: 'transport', color: '#22D3EE', icon: '⚡', quick: ['cars'] },
  { id: 'carwash', name: 'Автомойки', group: 'transport', color: '#22D3EE', icon: '💧', quick: ['cars'] },
  { id: 'tuning', name: 'Тюнинг', group: 'transport', color: '#22D3EE', icon: '🔧', quick: ['cars'] },
  { id: 'spray', name: "Покраска (Pay'n'Spray)", group: 'transport', color: '#22D3EE', icon: '🎨', quick: ['cars'] },
  { id: 'stations', name: 'Вокзалы и порты', group: 'transport', color: '#22D3EE', icon: '🚆', quick: ['cars'] },
  { id: 'garages', name: 'Гаражи', group: 'transport', color: '#F59E0B', icon: '🅿', quick: ['cars'] },

  // Развлечения
  { id: 'races', name: 'Гонки', group: 'fun', color: '#C084FC', icon: '🏁', quick: ['cars'] },
  { id: 'jumps', name: 'Трюковые прыжки', group: 'fun', color: '#C084FC', icon: '🚀', quick: ['cars'] },
  { id: 'aerial', name: 'Воздушные трюки', group: 'fun', color: '#C084FC', icon: '✈', quick: ['cars'] },
  { id: 'base', name: 'Бейсджампинг', group: 'fun', color: '#C084FC', icon: '🪂' },
  { id: 'drones', name: 'Гонки дронов', group: 'fun', color: '#C084FC', icon: '🛸' },
  { id: 'range', name: 'Тиры', group: 'fun', color: '#4ADE80', icon: '🎯', quick: ['weapons'] },
  { id: 'fishing', name: 'Рыбалка', group: 'fun', color: '#C084FC', icon: '🎣' },
  { id: 'golf', name: 'Гольф и мини-гольф', group: 'fun', color: '#C084FC', icon: '⛳' },
  { id: 'games', name: 'Баскетбол, бильярд, аркады', group: 'fun', color: '#C084FC', icon: '🎱' },
  { id: 'encounters', name: 'Случайные встречи', group: 'fun', color: '#C084FC', icon: '❗' },

  // Коллекции -> золотой #FACC15
  { id: 'cards', name: 'Коллекционные карты', group: 'collect', color: '#FACC15', icon: '🃏' },
  { id: 'doubloons', name: 'Дублоны', group: 'collect', color: '#FACC15', icon: '🪙' },
  { id: 'flamingos', name: 'Кокаиновые фламинго', group: 'collect', color: '#FACC15', icon: '🦩' },
  { id: 'meteorites', name: 'Метеориты', group: 'collect', color: '#FACC15', icon: '☄' },
  { id: 'scoop', name: 'Контейнеры Scoop', group: 'collect', color: '#FACC15', icon: '📦' },
  { id: 'reading', name: 'Журналы и книги', group: 'collect', color: '#FACC15', icon: '📖' },
  { id: 'art', name: 'Стрит-арт и муралы', group: 'collect', color: '#FACC15', icon: '🖼' },
  { id: 'misc', name: 'Прочие находки', group: 'collect', color: '#FACC15', icon: '🔎' },

  // Магазины и еда
  { id: 'street_food', name: 'Уличная еда', group: 'places', color: '#FB923C', icon: '🌮' },
  { id: 'food', name: 'Бары и кафе', group: 'places', color: '#22D3EE', icon: '🍔' },
  { id: 'style', name: 'Одежда и салоны', group: 'places', color: '#22D3EE', icon: '👕' },
  { id: 'shops', name: 'Прочие магазины', group: 'places', color: '#22D3EE', icon: '🛍' },
  { id: 'gyms', name: 'Спортзалы и клубы', group: 'places', color: '#22D3EE', icon: '💪' },

  // Отдельно
  { id: 'ammu', name: 'Ammu-Nation', group: 'single', color: '#4ADE80', icon: '🔫', quick: ['weapons'] },
  { id: 'weapons', name: 'Оружие (находки)', group: 'single', color: '#4ADE80', icon: '⚔', quick: ['weapons'] },
  { id: 'safehouse', name: 'Убежища', group: 'single', color: '#4ADE80', icon: '🏠' },
  { id: 'contacts', name: 'Контакты', group: 'single', color: '#FB7185', icon: '📞' },
]

export const CATEGORY_BY_ID: Record<string, Category> = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]))
export const GROUP_BY_ID: Record<string, Group> = Object.fromEntries(GROUPS.map((x) => [x.id, x]))

export const CUSTOM_CATEGORY: Category = {
  id: 'custom',
  name: 'Мои метки',
  group: 'single',
  color: '#EB1E8A',
  icon: '★',
}
