export type ChapterId = 'ch1' | 'ch2' | 'ch3' | 'ch4' | 'ch5' | 'freeplay'

export interface ChapterMoneyTip {
  title: string
  detail: string
  markerId?: string
}

export interface ChapterMissable {
  title: string
  warning: string
  markerId: string
}

export interface ChapterInfo {
  id: ChapterId
  shortLabel: string
  title: string
  subtitle: string
  unlockedAreas: string[]
  statusText: string
  bestMoney: ChapterMoneyTip[]
  missables: ChapterMissable[]
}

export const CHAPTER_STORAGE_KEY = 'gta6map.chapter'

export const CHAPTERS: ChapterInfo[] = [
  {
    id: 'ch1',
    shortLabel: 'Глава 1',
    title: 'Глава 1 — Леонида-Кис',
    subtitle: 'Старт истории, архипелаг и первые вылазки',
    unlockedAreas: ['Key Lento', 'Leonida Keys', 'Southwind', 'Permit Keys', 'Maroon Key'],
    statusText:
      'Доступен архипелаг Леонида-Кис, стартовое убежище Джейсона, магазины у дома, первые сейфы, рыбалка и тайники с оружием на островах.',
    bestMoney: [
      {
        title: 'Сейф в Fleeca Bank (Key Lento)',
        detail: 'Быстрый стартовый куш на островах — проверьте кодовый сейф до выезда на материк.',
        markerId: 'native_safe_6d32d4eae793e96c',
      },
      {
        title: 'Магазины у дома вдоль шоссе 1A',
        detail: '247 и Xero Food Mart на Кис дают стабильные наличные с минимальным уровнем розыска.',
        markerId: 'native_shop_region_f887f000_683890743',
      },
    ],
    missables: [
      {
        title: 'Sniper SM69 — ранняя снайперка',
        warning: 'Заберите на Ки-Ленто в начале прохождения, пока район спокоен и нет сюжетных блокпостов.',
        markerId: 'og_weapon-spawn-005',
      },
      {
        title: 'Legendary Shotgun на Permit Keys',
        warning: 'Уникальный дробовик на малом острове — легко пропустить после переезда в Вайс-Сити.',
        markerId: 'og_weapon-spawn-003',
      },
      {
        title: 'Башня «Портал Вайс-Сити» (с видео)',
        warning: 'Первая точка секрета на Ки-Ленто — лучше активировать сразу на старте.',
        markerId: 'native_vice_city_portal_tower',
      },
    ],
  },
  {
    id: 'ch2',
    shortLabel: 'Глава 2',
    title: 'Глава 2 — Вайс-Сити',
    subtitle: 'Выход в мегаполис, налёты на витрины и скупщики',
    unlockedAreas: ['Vice City', 'Downtown', 'Vice Beach', 'Ocean Beach', 'Balsero', 'Crosstown'],
    statusText:
      'Открыт Вайс-Сити и Вайс-Бич: ювелирные витрины, ломбарды и скупщик Рэнди, тюнинг-ателье, уличные гонки, банкоматы для буксировки и заказы на редкие авто.',
    bestMoney: [
      {
        title: 'Налёты на ювелирные в Даунтауне',
        detail: 'Высокая прибыль за один заезд — сдавайте добычу скупщику Рэнди в Бальсеро.',
        markerId: 'native_shop_region_f881c000_940493067',
      },
      {
        title: 'Отделение Fleeca — Washington Beach',
        detail: 'Удобный отход по набережной и ближайший Pay’n’Spray рядом.',
        markerId: 'native_shop_region_f8863000_3842831305',
      },
    ],
    missables: [
      {
        title: "Pegassi '96 Infernus (заказ Рэнди)",
        warning: 'Завершите ранние заказы Рэнди до сюжетного переезда из центра, чтобы не потерять бонусы.',
        markerId: 'og_vehicle-request-011',
      },
      {
        title: 'Granforma Zorrusso (заказ Рэнди)',
        warning: 'Редкий суперкар на Оушен-Бич — появляется в свободных окнах между миссиями главы 2.',
        markerId: 'og_vehicle-request-013',
      },
      {
        title: 'Скупщик Рэнди в Бальсеро',
        warning: 'Откройте точку сбыта до финала главы, пока доступны выгодные расценки на украшения.',
        markerId: 'og_fence-009',
      },
    ],
  },
  {
    id: 'ch3',
    shortLabel: 'Глава 3',
    title: 'Глава 3 — Порт-Геллхорн и Келли',
    subtitle: 'Западное побережье, Амброзия и нелегальные точки',
    unlockedAreas: ['Port Gellhorn', 'Kelly County', 'Ambrosia', 'Capri', 'Grassrivers', 'Watson Bay'],
    statusText:
      'Открыты округ Келли, промышленный Порт-Геллхорн, Амброзия и болота Грассриверс: нелегальные логова, новые гаражи для покупки, гонки по бездорожью и редкие маслкары.',
    bestMoney: [
      {
        title: 'Ювелирный Victoria Lee (Капри)',
        detail: 'Спокойная точка на западе с простым выходом на шоссе 404.',
        markerId: 'native_shop_region_f8890000_2098234933',
      },
      {
        title: 'Нелегальная точка Backroom Weed Front',
        detail: 'Зачистка криминальных баз в округе Келли приносит крупные пачки наличных и оружие.',
        markerId: 'native_criminal_compound_7fc09fac',
      },
    ],
    missables: [
      {
        title: 'Машина Уаймана (свалка Южного Келли)',
        warning: 'Уникальный автомобиль Уаймана — заберите до смены контроля районов в конце главы 3.',
        markerId: 'wyman_scrapyard',
      },
      {
        title: "Bravado Devil's Rope Gauntlet",
        warning: 'Сюжетный редкий маслкар в Амброзии — после завершения ветки Келли его сложнее поймать.',
        markerId: 'native_story_vehicle_d6b5257b',
      },
      {
        title: 'Шляпа Артура Моргана (пасхалка)',
        warning: 'Пасхалка на дворовой распродаже в Геллхорне — проверьте, пока активна локация.',
        markerId: 'native_arthur_morgan_hat_yard_sale',
      },
    ],
  },
  {
    id: 'ch4',
    shortLabel: 'Глава 4',
    title: 'Глава 4 — Округ Леонард и горы Ламмокс',
    subtitle: 'Озеро Леонида, Белвилл и северные перевалы',
    unlockedAreas: ['Leonard County', 'Belville', 'Waning Sands', 'Lummox County', 'Grayson', 'Mount Kalaga'],
    statusText:
      'Открыт север штата: озеро Леонида, нацпарк горы Калага, Грейсон и Моро. Доступны бейсджампинг, воздушные трюки, горные сейфы и редкие заказы на транспорт.',
    bestMoney: [
      {
        title: 'Сейф RV Safe у озера Таллалоко',
        detail: 'Выгодный тайник на северной плантации в округе Ламмокс.',
        markerId: 'native_safe_7dcd239b5a61ebbe',
      },
      {
        title: 'Заказы Рэнди в Белвилле и у Таллалоко',
        detail: 'Доставка редких спорткаров на севере приносит максимальные выплаты.',
        markerId: 'og_vehicle-request-008',
      },
    ],
    missables: [
      {
        title: 'Pegassi Tempesta (заказ Рэнди)',
        warning: 'Редкая машина у озера Таллалоко — закройте заказ до перехода к финальной главе.',
        markerId: 'og_vehicle-request-002',
      },
      {
        title: 'Призрачный кот Грейсона',
        warning: 'Ночная пасхалка в Грейсоне — проверьте в 4-й главе до обострения обстановки на севере.',
        markerId: 'grayson_ghost_cat_benson_rentals',
      },
      {
        title: 'Смотровая вышка Моро (пасхалка)',
        warning: 'Скрытая тайна в горах Ламмокс — удобно забрать по пути через Моро.',
        markerId: 'native_moreau_mysteries_watchtower',
      },
    ],
  },
  {
    id: 'ch5',
    shortLabel: 'Глава 5',
    title: 'Глава 5 — Финал (точка невозврата)',
    subtitle: 'Кульминация в Вайс-Сити и подготовка к финальному делу',
    unlockedAreas: ['Вся Леонида', 'Vice-Dale County', 'Peacock Bay', 'Rialto Islands', 'Leaf Links'],
    statusText:
      'Открыта вся карта Леониды, но перед запуском финальной цепочки миссий часть побочных контактов и заказов временно блокируется — закройте важные цели заранее.',
    bestMoney: [
      {
        title: 'Lombank и Shorefront (крупные банки)',
        detail: 'Крупнейшие банковские отделения в Пикок-Бэй и Даунтауне для максимального капитала.',
        markerId: 'native_catalog_9daaa2f6',
      },
      {
        title: 'Особняк преступников на Риальто',
        detail: 'Богатый криминальный объект на островах — много добычи и элитных машин.',
        markerId: 'native_criminal_compound_4058221e',
      },
    ],
    missables: [
      {
        title: 'Pegassi Vitello (заказ Рэнди — Лиф-Линкс)',
        warning: 'Точка невозврата! Успейте доставить финальный заказ Рэнди до старта концовки.',
        markerId: 'og_vehicle-request-006',
      },
      {
        title: 'Подстанция «Портал Вайс-Сити» (с видео)',
        warning: 'Проверьте ключевые подстанции секрета в Вайс-Дейл до финала главы.',
        markerId: 'native_vice_city_portal_substation_01',
      },
      {
        title: 'Убежища и гаражи для покупки',
        warning: 'Скупите нужные гаражи в Вайс-Бич заранее, чтобы сохранить коллекцию редких авто.',
        markerId: 'native_activity_location_b1d2df11',
      },
    ],
  },
  {
    id: 'freeplay',
    shortLabel: 'Фриплей',
    title: 'Фриплей (сюжет пройден)',
    subtitle: 'Свободное исследование и 100% зачистка Леониды',
    unlockedAreas: ['Вся Леонида (100%)', 'Vice City', 'Port Gellhorn', 'Leonida Keys', 'Lummox County'],
    statusText:
      'Сюжет завершён: без ограничений доступны все 5 855 точек — коллекции карт, фламинго, дублоны, метеориты, трюковые прыжки, воздушные трюки и секреты с видео.',
    bestMoney: [
      {
        title: 'Лаборатория Оушен-Бич и логова',
        detail: 'Повторные зачистки криминальных баз и буксировка банкоматов по всему штату.',
        markerId: 'native_criminal_compound_865ff13b',
      },
      {
        title: 'Крупный банк Shorefront — Даунтаун',
        detail: 'Максимальный фарм наличных вместе с сейфами в центральных кварталах.',
        markerId: 'native_shop_region_f881c000_2545769052',
      },
    ],
    missables: [
      {
        title: 'Серия «Портал Вайс-Сити» (14 точек)',
        warning: 'Соберите все подстанции пасхалки — используйте фильтр «С видео» для 100% закрытия.',
        markerId: 'native_vice_city_portal_substation_04',
      },
      {
        title: 'Bravado DriveShaft Gauntlet (Грейсон)',
        warning: 'Редкий коллекционный автомобиль на севере — отличный экспонат для гаража.',
        markerId: 'native_vehicle_0dd261bfb20b24e6',
      },
      {
        title: 'Hobo Shotgun (склад Marabunta Grande)',
        warning: 'Уникальное оружие в Хемлете для полной коллекции арсенала.',
        markerId: 'og_weapon-spawn-006',
      },
    ],
  },
]

export const CHAPTER_BY_ID: Record<ChapterId, ChapterInfo> = Object.fromEntries(
  CHAPTERS.map((c) => [c.id, c]),
) as Record<ChapterId, ChapterInfo>
