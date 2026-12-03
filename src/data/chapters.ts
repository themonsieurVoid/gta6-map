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
  missablesHeading: string
  missables: ChapterMissable[]
}

export const CHAPTER_STORAGE_KEY = 'gta6map.chapter'

export const CHAPTERS: ChapterInfo[] = [
  {
    id: 'ch1',
    shortLabel: 'Глава 1',
    title: 'Глава 1 — Леонида-Кис',
    subtitle: 'Дом Джейсона в Key Lento, скупщики Брайан и Донни',
    unlockedAreas: ['Key Lento', 'Leonida Keys', 'Southwind', 'Permit Keys', 'Maroon Key'],
    statusText:
      'Стартовая база — дом Джейсона на сваях в Key Lento (от Брайана). Открыты магазины у дома вдоль шоссе 1A, первые сейфы и скупщики Брайан (Brian’s Lockup) и Донни. Точка невозврата главы — миссия «Home Sweet Home», после которой дом сгорает.',
    bestMoney: [
      {
        title: 'Скупщик Брайан — Brian’s Lockup',
        detail: 'Первая точка сбыта на островах: принимает украшения, наркотики и меченые купюры в Key Lento.',
        markerId: 'og_fence-005',
      },
      {
        title: 'Сейф в Fleeca Bank (Key Lento)',
        detail: 'Быстрый стартовый куш на архипелаге до выезда на материк.',
        markerId: 'native_safe_6d32d4eae793e96c',
      },
    ],
    missablesHeading: 'Не пропустите до точки невозврата',
    missables: [
      {
        title: 'Медитация с Лусией в доме Джейсона',
        warning: 'Строго пропускаемая в Главе 1: после утреннего разговора на кухне выйдите с Лусией на балкон с тренажёрами (идёт в зачёт всех медитаций).',
        markerId: 'og_meditation-002',
      },
      {
        title: 'Одежда на дворовой распродаже (Yard Sale)',
        warning: 'Эксклюзивная футболка, кроссовки и очки — распродажа исчезает навсегда после завершения Главы 1.',
        markerId: 'og_clothing-pickups-002',
      },
      {
        title: "Трофейный пистолет Donnie's H&L .38",
        warning: 'Пропускаемое уникальное оружие: доступно только по пути к трейлеру Донни в Главе 1.',
        markerId: 'og_unique-weapon-039',
      },
      {
        title: 'Книги в доме Джейсона (Ashes of Glory / Lethal by Design)',
        warning: 'Соберите коллекционные книги в спальне и столовой до пожара в миссии «Home Sweet Home».',
        markerId: 'og_magazine-040',
      },
    ],
  },
  {
    id: 'ch2',
    shortLabel: 'Глава 2',
    title: 'Глава 2 — Порт-Геллхорн',
    subtitle: 'Starlet Motel, округ Келли и скупщики Данк и Мозес',
    unlockedAreas: ['Port Gellhorn', 'Kelly County', 'Capri', 'Ambrosia', 'Grassrivers'],
    statusText:
      'Убежище героев — номер в Starlet Motel (Port Gellhorn). Открываются скупщик Данк (Dunk’s Trailer) и автомеханик-скупщик Мозес, который выкупает и регистрирует угнанные машины. Точка невозврата главы — миссия «Checking Out» (окончательный переезд в Вайс-Сити).',
    bestMoney: [
      {
        title: 'Скупщик Данк — Dunk’s Trailer',
        detail: 'Открывается во 2-й главе: принимает краденые товары, меченые купюры и сумки из случайных стычек.',
        markerId: 'og_fence-008',
      },
      {
        title: 'Скупщик авто Мозес (Port Gellhorn)',
        detail: 'Выкупает неразыскиваемые машины, перекрашивает и оформляет редкий транспорт в личный.',
        markerId: 'og_fence-007',
      },
    ],
    missablesHeading: 'Не пропустите до точки невозврата',
    missables: [
      {
        title: 'Карточка Delights: Vicki в Starlet Motel',
        warning: 'Лежит на полу туалета в офисе за стойкой ресепшена Starlet Motel — становится недоступна после Главы 2.',
        markerId: 'og_card-delights-002',
      },
      {
        title: 'Соседка Ширли (2 задания в мотеле)',
        warning: 'Пропускаемая мини-ветка в Главе 2: принесите Ширли ром и угоните скутер подруги, чтобы получить доступ к её авто.',
        markerId: 'og_random-event-075',
      },
      {
        title: 'Случайные встречи у мотеля (Dumpster Diver и разговор о Заке)',
        warning: 'Уникальные сценки в Port Gellhorn, привязанные к проживанию в Starlet Motel до миссии «Checking Out».',
        markerId: 'og_random-event-059',
      },
      {
        title: 'Револьвер Couch Potato Mustang .357 у трейлера Данка',
        warning: 'Сбейте выстрелом верёвку дивана на дереве перед трейлером Данка и сядьте на него, чтобы забрать трофей.',
        markerId: 'og_weapon-spawn-078',
      },
    ],
  },
  {
    id: 'ch3',
    shortLabel: 'Глава 3',
    title: 'Глава 3 — Вайс-Сити',
    subtitle: 'Bayside Apartments, 201 и подготовка к The Cartel Heist',
    unlockedAreas: ['Vice City', 'Downtown', 'Bayside', 'La Perle', 'Vice Beach', 'Ocean Beach'],
    statusText:
      'Буби Айк предоставляет квартиру Bayside Apartments, 201. Открывается скупщик Рэнди (заказы на редкие авто) и резак для контейнеров SCOOP. Главная точка невозврата — финал миссии «The Cartel Heist».',
    bestMoney: [
      {
        title: 'Скупщик Рэнди и налёты в Даунтауне',
        detail: 'С 3-й главы Рэнди открывает заказы на редкие машины и выгодный сбыт ювелирных украшений в Бальсеро.',
        markerId: 'og_fence-009',
      },
      {
        title: 'Ювелирные Richardson Jewelry & Icegem (Downtown)',
        detail: 'Крупная выручка за быстрый налёт в центре Вайс-Сити с удобным отходом к ближайшей покраске.',
        markerId: 'native_shop_region_f881c000_1132372909',
      },
    ],
    missablesHeading: 'Не пропустите до точки невозврата',
    missables: [
      {
        title: "Розовый Pfister Growler (Vanessa's Growler) — La Perle",
        warning:
          'Обязательно заберите в личный гараж до финала The Cartel Heist! Пароль от ноутбука в квартире: MuffinsQueen15, код гаража Del Rio Boulevard Garage: 92665.',
        markerId: 'og_standout-vehicle-112',
      },
      {
        title: 'Редкое авто у Y Hotel (Piccia Dragon Gate Furia)',
        warning: 'Уникальный спорткар постояльца у Y Hotel на Vice Beach — заберите до перестройки миссий после The Cartel Heist.',
        markerId: 'og_standout-vehicle-215',
      },
      {
        title: "Трофейный пистолет Monty's 1992 Pistol",
        warning: 'Уникальный пистолет из миссии «The Missing Link» — если не успели подобрать в миссии, сразу вернитесь на задний двор к лестнице бассейна.',
        markerId: 'og_unique-weapon-091',
      },
      {
        title: 'Гонка с Яго, сюжетная ветка Галифакса и вызов Лусии',
        warning:
          'Закройте гонку с Яго, вызов Лусии и миссию Галифакса «Dubious Provenance» (открывает редкий Vapid Hustler на складе Галифакса) до старта The Cartel Heist.',
        markerId: 'og_vehicle-spawn-180',
      },
      {
        title: "Invetero Coquette Classic (Raul's) и книги в Bayside",
        warning: 'Просканируйте/заберите ретро-спорткар Рауля до ограбления и соберите книги (Two Pricks in the Bush) в квартире Bayside до переезда в Главе 4.',
        markerId: 'og_vehicle-spawn-153',
      },
    ],
  },
  {
    id: 'ch4',
    shortLabel: 'Глава 4',
    title: 'Глава 4 — Вайс-Бич и Север',
    subtitle: 'Люкс Y Hotel (Room 701), Ocean Beach и миссия Headliners',
    unlockedAreas: ['Vice Beach', 'Washington Beach', 'Leonard County', 'Lummox County', 'Belville'],
    statusText:
      'Валентина селит Джейсона и Лусию в люксе Y Hotel, Room 701 на Вайс-Бич. Открыты северные дороги, заказы Рэнди в округах Леонард и Ламмокс и ключевая сюжетная миссия «Headliners» в Club VYB.',
    bestMoney: [
      {
        title: 'Заказы Рэнди на суперкары (Vice Beach и Север)',
        detail: 'Доставка Pegassi Vitello, Granforma Zorrusso и Ascot Paragon приносит крупнейшие выплаты в Главе 4.',
        markerId: 'og_vehicle-request-013',
      },
      {
        title: 'Отделение Fleeca — Washington Beach',
        detail: 'Удобное ограбление рядом с базой в Y Hotel.',
        markerId: 'native_shop_region_f8863000_3842831305',
      },
    ],
    missablesHeading: 'Не пропустите до точки невозврата',
    missables: [
      {
        title: "Уникальный пистолет DWNPLY's K17 (Club VYB)",
        warning:
          'Строго пропускаемый в миссии Главы 4 «Headliners»! После драки с DWNPLY выберите остаться в Club VYB, пройдите за диджейский пульт в подсобку слева от лестницы и заберите пистолет.',
        markerId: 'og_unique-weapon-092',
      },
      {
        title: 'Люкс Y Hotel, Room 701',
        warning: 'Проверьте все заметки и личные предметы в номере 701 на 7-м этаже до переезда в Pegassi Residences в Главе 5.',
        markerId: 'og_safehouse-005',
      },
      {
        title: 'Редкие заказы Рэнди до финальной главы',
        warning: 'Закройте доставку Pegassi Tempesta у озера Таллалоко и Pegassi Vitello в Leaf Links до финала Главы 4.',
        markerId: 'og_vehicle-request-002',
      },
    ],
  },
  {
    id: 'ch5',
    shortLabel: 'Глава 5',
    title: 'Глава 5 — Финал сюжета',
    subtitle: 'Pegassi Residences и гараж планирования Рауля в Stockyard',
    unlockedAreas: ['Вся Леонида', 'Vice-Dale County', 'Stockyard', 'Peacock Bay', 'Leaf Links'],
    statusText:
      'База героев — Pegassi Residences, а в Stockyard открывается гараж планирования ограбления Рауля. Перед финальной развязкой закройте сюжетные трофеи и находки, привязанные к локациям Главы 5.',
    bestMoney: [
      {
        title: 'Тайник $10,000+ в гараже Рауля (Stockyard)',
        detail: 'Более $10,000 наличными лежат на втором этаже гаража планирования ограбления.',
        markerId: 'og_hidden-package-273',
      },
      {
        title: 'Крупные банки Lombank и Shorefront',
        detail: 'Максимальные выплаты в Peacock Bay и Downtown перед финальным делом.',
        markerId: 'native_catalog_9daaa2f6',
      },
    ],
    missablesHeading: 'Не пропустите до точки невозврата',
    missables: [
      {
        title: 'Книга «Orca: A Whole Different Animal» (пентхаус Джорджио)',
        warning: 'Лежит на столе в пентхаусе Джорджио в Главе 5 — легко пропустить во время сюжетного визита.',
        markerId: 'og_magazine-116',
      },
      {
        title: "Трофейный пистолет Raul's 1922 (гараж в Stockyard)",
        warning: 'Появляется в Главе 5 на столе в офисе Рауля на втором этаже гаража планирования (остаётся доступен и после сюжета).',
        markerId: 'og_unique-weapon-086',
      },
      {
        title: "Солнцезащитные очки Рауля (Raul's Sunglasses)",
        warning: 'Заберите уникальный аксессуар в ящике стола опустевшего офиса склада после событий Главы 5.',
        markerId: 'og_clothing-pickups-004',
      },
      {
        title: 'Оставшиеся заказы Рэнди (Pegassi Vitello / Ascot Paragon)',
        warning: 'Проверьте список заказов Рэнди в Leaf Links и Belville перед запуском финальной миссии.',
        markerId: 'og_vehicle-request-006',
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
      'Сюжетных точек невозврата больше нет: открыта вся карта, постсюжетные трофеи и полная зачистка коллекций, редких авто, трюков и секретов на 100%.',
    bestMoney: [
      {
        title: 'Крупные банки, сейфы и буксируемые банкоматы',
        detail: 'Фарм наличных через отделения Shorefront / Lombank, кодовые сейфы и банкоматы (можно утащить).',
        markerId: 'native_shop_region_f881c000_2545769052',
      },
      {
        title: 'Скупщики и ломбарды по всему штату',
        detail: 'Сдавайте собранные украшения, часы и дублоны в ломбардах Вайс-Сити и Порт-Геллхорна.',
        markerId: 'og_fence-009',
      },
    ],
    missablesHeading: 'Что добить на 100% после сюжета',
    missables: [
      {
        title: "Трофейный пистолет Brian's 1922 (гараж в Hamlet)",
        warning: 'Гараж рядом с первой машиной Джейсона открывается только после прохождения основного сюжета.',
        markerId: 'og_unique-weapon-087',
      },
      {
        title: "Тайник Джейсона «Rainy Day Funds» (Key Lento)",
        warning: 'Вернитесь на место старого сгоревшего дома Джейсона в Key Lento — деньги спрятаны в металлической коробке.',
        markerId: 'og_hidden-package-124',
      },
      {
        title: 'Редкие авто в SCOOP-контейнерах и заказы Рэнди',
        warning: 'Вскройте оставшиеся контейнеры SCOOP резаком и соберите редкие модели (Pfister, Pegassi, Bravado) в личные гаражи.',
        markerId: 'og_vehicle-request-008',
      },
      {
        title: 'Коллекции на 100%: карточки, фламинго, дублоны, метеориты',
        warning: 'Используйте фильтр «Скрыть найденные» и группу «Коллекции», чтобы закрыть оставшиеся точки без пропусков.',
        markerId: 'native_vice_city_portal_tower',
      },
    ],
  },
]

export const CHAPTER_BY_ID: Record<ChapterId, ChapterInfo> = Object.fromEntries(
  CHAPTERS.map((c) => [c.id, c]),
) as Record<ChapterId, ChapterInfo>
