export type ChapterId = 'ch1' | 'ch2' | 'ch3' | 'ch4' | 'ch5' | 'freeplay'

export interface ChapterMoneyTip {
  title_en: string
  title_ru: string
  description_en: string
  description_ru: string
  markerId?: string
}

export interface ChapterMissable {
  title_en: string
  title_ru: string
  description_en: string
  description_ru: string
  markerId: string
}

export interface ChapterInfo {
  id: ChapterId
  shortLabel_en: string
  shortLabel_ru: string
  title_en: string
  title_ru: string
  subtitle_en: string
  subtitle_ru: string
  unlockedAreas_en: string[]
  unlockedAreas_ru: string[]
  description_en: string
  description_ru: string
  bestMoney: ChapterMoneyTip[]
  missablesHeading_en: string
  missablesHeading_ru: string
  missables: ChapterMissable[]
}

export const CHAPTER_STORAGE_KEY = 'gta6map.chapter'

export const CHAPTERS: ChapterInfo[] = [
  {
    id: 'ch1',
    shortLabel_en: 'Chapter 1',
    shortLabel_ru: 'Глава 1',
    title_en: 'Chapter 1 — Leonida Keys',
    title_ru: 'Глава 1 — Леонида-Кис',
    subtitle_en: "Jason's house in Key Lento, fences Brian and Donnie",
    subtitle_ru: 'Дом Джейсона в Key Lento, скупщики Брайан и Донни',
    unlockedAreas_en: ['Key Lento', 'Leonida Keys', 'Southwind', 'Permit Keys', 'Maroon Key'],
    unlockedAreas_ru: ['Key Lento', 'Leonida Keys', 'Southwind', 'Permit Keys', 'Maroon Key'],
    description_en:
      'Your starting safehouse is Jason\'s stilt house in Key Lento (from Brian). Convenience stores along Route 1A, early safes, and fences Brian (Brian\'s Lockup) and Donnie are open. Point of no return: the mission "Home Sweet Home", after which the house burns down.',
    description_ru:
      'Стартовая база — дом Джейсона на сваях в Key Lento (от Брайана). Открыты магазины у дома вдоль шоссе 1A, первые сейфы и скупщики Брайан (Brian’s Lockup) и Донни. Точка невозврата главы — миссия «Home Sweet Home», после которой дом сгорает.',
    bestMoney: [
      {
        title_en: "Brian's Lockup (Fence)",
        title_ru: 'Скупщик Брайан — Brian’s Lockup',
        description_en: 'First fence in the Keys: buys jewelry, narcotics, and marked bills in Key Lento.',
        description_ru: 'Первая точка сбыта на островах: принимает украшения, наркотики и меченые купюры в Key Lento.',
        markerId: 'og_fence-005',
      },
      {
        title_en: 'Fleeca Bank Safe (Key Lento)',
        title_ru: 'Сейф в Fleeca Bank (Key Lento)',
        description_en: 'Quick early cash score in the Keys before crossing to the mainland.',
        description_ru: 'Быстрый стартовый куш на архипелаге до выезда на материк.',
        markerId: 'native_safe_6d32d4eae793e96c',
      },
    ],
    missablesHeading_en: "Don't Miss Before Point of No Return",
    missablesHeading_ru: 'Не пропустите до точки невозврата',
    missables: [
      {
        title_en: "Meditation with Lucia at Jason's House",
        title_ru: 'Медитация с Лусией в доме Джейсона',
        description_en:
          'Strictly missable in Chapter 1: after the morning kitchen talk, step onto the gym balcony with Lucia (counts toward all meditations).',
        description_ru:
          'Строго пропускаемая в Главе 1: после утреннего разговора на кухне выйдите с Лусией на балкон с тренажёрами (идёт в зачёт всех медитаций).',
        markerId: 'og_meditation-002',
      },
      {
        title_en: 'Yard Sale Clothing Pickup',
        title_ru: 'Одежда на дворовой распродаже (Yard Sale)',
        description_en: 'Exclusive T-shirt, sneakers, and glasses — the yard sale disappears permanently after Chapter 1.',
        description_ru: 'Эксклюзивная футболка, кроссовки и очки — распродажа исчезает навсегда после завершения Главы 1.',
        markerId: 'og_clothing-pickups-002',
      },
      {
        title_en: "Donnie's H&L .38 Trophy Pistol",
        title_ru: "Трофейный пистолет Donnie's H&L .38",
        description_en: "Missable unique firearm: only available along the way to Donnie's trailer in Chapter 1.",
        description_ru: 'Пропускаемое уникальное оружие: доступно только по пути к трейлеру Донни в Главе 1.',
        markerId: 'og_unique-weapon-039',
      },
      {
        title_en: "Books in Jason's House (Ashes of Glory / Lethal by Design)",
        title_ru: 'Книги в доме Джейсона (Ashes of Glory / Lethal by Design)',
        description_en: 'Collect the books in the bedroom and dining room before the fire in "Home Sweet Home".',
        description_ru: 'Соберите коллекционные книги в спальне и столовой до пожара в миссии «Home Sweet Home».',
        markerId: 'og_magazine-040',
      },
    ],
  },
  {
    id: 'ch2',
    shortLabel_en: 'Chapter 2',
    shortLabel_ru: 'Глава 2',
    title_en: 'Chapter 2 — Port Gellhorn',
    title_ru: 'Глава 2 — Порт-Геллхорн',
    subtitle_en: 'Starlet Motel, Kelly County, and fences Dunk & Moses',
    subtitle_ru: 'Starlet Motel, округ Келли и скупщики Данк и Мозес',
    unlockedAreas_en: ['Port Gellhorn', 'Kelly County', 'Capri', 'Ambrosia', 'Grassrivers'],
    unlockedAreas_ru: ['Port Gellhorn', 'Kelly County', 'Capri', 'Ambrosia', 'Grassrivers'],
    description_en:
      'Your safehouse moves to Starlet Motel in Port Gellhorn. Fence Dunk (Dunk\'s Trailer) and vehicle mechanic/fence Moses unlock, letting you sell and register stolen cars. Point of no return: the mission "Checking Out" (permanent move to Vice City).',
    description_ru:
      'Убежище героев — номер в Starlet Motel (Port Gellhorn). Открываются скупщик Данк (Dunk’s Trailer) и автомеханик-скупщик Мозес, который выкупает и регистрирует угнанные машины. Точка невозврата главы — миссия «Checking Out» (окончательный переезд в Вайс-Сити).',
    bestMoney: [
      {
        title_en: "Dunk's Trailer (Fence)",
        title_ru: 'Скупщик Данк — Dunk’s Trailer',
        description_en: 'Unlocks in Chapter 2: buys stolen goods, marked bills, and loot bags from street encounters.',
        description_ru: 'Открывается во 2-й главе: принимает краденые товары, меченые купюры и сумки из случайных стычек.',
        markerId: 'og_fence-008',
      },
      {
        title_en: 'Moses Vehicle Fence (Port Gellhorn)',
        title_ru: 'Скупщик авто Мозес (Port Gellhorn)',
        description_en: 'Buys unflagged vehicles, resprays them, and registers rare cars as personal rides.',
        description_ru: 'Выкупает неразыскиваемые машины, перекрашивает и оформляет редкий транспорт в личный.',
        markerId: 'og_fence-007',
      },
    ],
    missablesHeading_en: "Don't Miss Before Point of No Return",
    missablesHeading_ru: 'Не пропустите до точки невозврата',
    missables: [
      {
        title_en: 'Delights Card: Vicki at Starlet Motel',
        title_ru: 'Карточка Delights: Vicki в Starlet Motel',
        description_en:
          'Lying on the restroom floor inside the Starlet Motel office behind reception — unavailable after Chapter 2.',
        description_ru:
          'Лежит на полу туалета в офисе за стойкой ресепшена Starlet Motel — становится недоступна после Главы 2.',
        markerId: 'og_card-delights-002',
      },
      {
        title_en: 'Neighbor Shirley (2 Motel Side Tasks)',
        title_ru: 'Соседка Ширли (2 задания в мотеле)',
        description_en:
          "Missable Chapter 2 mini-questline: bring Shirley rum and steal her friend's scooter to unlock access to her car.",
        description_ru:
          'Пропускаемая мини-ветка в Главе 2: принесите Ширли ром и угоните скутер подруги, чтобы получить доступ к её авто.',
        markerId: 'og_random-event-075',
      },
      {
        title_en: 'Motel Random Encounters (Dumpster Diver & Zack Talk)',
        title_ru: 'Случайные встречи у мотеля (Dumpster Diver и разговор о Заке)',
        description_en: 'Unique Port Gellhorn scenes tied to staying at Starlet Motel before "Checking Out".',
        description_ru: 'Уникальные сценки в Port Gellhorn, привязанные к проживанию в Starlet Motel до миссии «Checking Out».',
        markerId: 'og_random-event-059',
      },
      {
        title_en: "Couch Potato Mustang .357 Revolver at Dunk's Trailer",
        title_ru: 'Револьвер Couch Potato Mustang .357 у трейлера Данка',
        description_en: "Shoot the rope holding the couch in the tree outside Dunk's Trailer and sit on it to claim the trophy.",
        description_ru: 'Сбейте выстрелом верёвку дивана на дереве перед трейлером Данка и сядьте на него, чтобы забрать трофей.',
        markerId: 'og_weapon-spawn-078',
      },
    ],
  },
  {
    id: 'ch3',
    shortLabel_en: 'Chapter 3',
    shortLabel_ru: 'Глава 3',
    title_en: 'Chapter 3 — Vice City',
    title_ru: 'Глава 3 — Вайс-Сити',
    subtitle_en: 'Bayside Apartments, 201 and prep for The Cartel Heist',
    subtitle_ru: 'Bayside Apartments, 201 и подготовка к The Cartel Heist',
    unlockedAreas_en: ['Vice City', 'Downtown', 'Bayside', 'La Perle', 'Vice Beach', 'Ocean Beach'],
    unlockedAreas_ru: ['Vice City', 'Downtown', 'Bayside', 'La Perle', 'Vice Beach', 'Ocean Beach'],
    description_en:
      'Boobie Ike sets you up at Bayside Apartments, 201. Fence Randy (rare car requests) and the SCOOP container cutter unlock here. Major point of no return: the finale of "The Cartel Heist".',
    description_ru:
      'Буби Айк предоставляет квартиру Bayside Apartments, 201. Открывается скупщик Рэнди (заказы на редкие авто) и резак для контейнеров SCOOP. Главная точка невозврата — финал миссии «The Cartel Heist».',
    bestMoney: [
      {
        title_en: 'Fence Randy & Downtown Jewelry Raids',
        title_ru: 'Скупщик Рэнди и налёты в Даунтауне',
        description_en: 'From Chapter 3 onward, Randy unlocks rare car requests and top jewelry payouts in Balsero.',
        description_ru: 'С 3-й главы Рэнди открывает заказы на редкие машины и выгодный сбыт ювелирных украшений в Бальсеро.',
        markerId: 'og_fence-009',
      },
      {
        title_en: 'Richardson Jewelry & Icegem (Downtown)',
        title_ru: 'Ювелирные Richardson Jewelry & Icegem (Downtown)',
        description_en: "High-value downtown smash-and-grab with an easy escape to a nearby Pay'n'Spray.",
        description_ru: 'Крупная выручка за быстрый налёт в центре Вайс-Сити с удобным отходом к ближайшей покраске.',
        markerId: 'native_shop_region_f881c000_1132372909',
      },
    ],
    missablesHeading_en: "Don't Miss Before Point of No Return",
    missablesHeading_ru: 'Не пропустите до точки невозврата',
    missables: [
      {
        title_en: "Pink Pfister Growler (Vanessa's Growler) — La Perle",
        title_ru: "Розовый Pfister Growler (Vanessa's Growler) — La Perle",
        description_en:
          'Store it in your personal garage before finishing The Cartel Heist! Apartment laptop password: MuffinsQueen15, Del Rio Boulevard Garage code: 92665.',
        description_ru:
          'Обязательно заберите в личный гараж до финала The Cartel Heist! Пароль от ноутбука в квартире: MuffinsQueen15, код гаража Del Rio Boulevard Garage: 92665.',
        markerId: 'og_standout-vehicle-112',
      },
      {
        title_en: 'Rare Car at Y Hotel (Piccia Dragon Gate Furia)',
        title_ru: 'Редкое авто у Y Hotel (Piccia Dragon Gate Furia)',
        description_en: 'Unique guest sports car parked outside Y Hotel on Vice Beach — grab it before The Cartel Heist.',
        description_ru: 'Уникальный спорткар постояльца у Y Hotel на Vice Beach — заберите до перестройки миссий после The Cartel Heist.',
        markerId: 'og_standout-vehicle-215',
      },
      {
        title_en: "Monty's 1992 Trophy Pistol",
        title_ru: "Трофейный пистолет Monty's 1992 Pistol",
        description_en:
          'Unique pistol from "The Missing Link" — if you missed it mid-mission, head right back to the backyard by the pool stairs.',
        description_ru:
          'Уникальный пистолет из миссии «The Missing Link» — если не успели подобрать в миссии, сразу вернитесь на задний двор к лестнице бассейна.',
        markerId: 'og_unique-weapon-091',
      },
      {
        title_en: "Iago Race, Halifax Questline & Lucia's Challenge",
        title_ru: 'Гонка с Яго, сюжетная ветка Галифакса и вызов Лусии',
        description_en:
          'Finish Iago\'s race, Lucia\'s challenge, and Halifax\'s "Dubious Provenance" (unlocks the rare Vapid Hustler at Halifax\'s warehouse) before starting The Cartel Heist.',
        description_ru:
          'Закройте гонку с Яго, вызов Лусии и миссию Галифакса «Dubious Provenance» (открывает редкий Vapid Hustler на складе Галифакса) до старта The Cartel Heist.',
        markerId: 'og_vehicle-spawn-180',
      },
      {
        title_en: "Invetero Coquette Classic (Raul's) & Bayside Books",
        title_ru: "Invetero Coquette Classic (Raul's) и книги в Bayside",
        description_en:
          "Scan/claim Raul's retro sports car before the heist and grab the books (Two Pricks in the Bush) in Bayside Apartments before moving out in Chapter 4.",
        description_ru:
          'Просканируйте/заберите ретро-спорткар Рауля до ограбления и соберите книги (Two Pricks in the Bush) в квартире Bayside до переезда в Главе 4.',
        markerId: 'og_vehicle-spawn-153',
      },
    ],
  },
  {
    id: 'ch4',
    shortLabel_en: 'Chapter 4',
    shortLabel_ru: 'Глава 4',
    title_en: 'Chapter 4 — Vice Beach & North',
    title_ru: 'Глава 4 — Вайс-Бич и Север',
    subtitle_en: 'Y Hotel Suite (Room 701), Ocean Beach & Headliners',
    subtitle_ru: 'Люкс Y Hotel (Room 701), Ocean Beach и миссия Headliners',
    unlockedAreas_en: ['Vice Beach', 'Washington Beach', 'Leonard County', 'Lummox County', 'Belville'],
    unlockedAreas_ru: ['Vice Beach', 'Washington Beach', 'Leonard County', 'Lummox County', 'Belville'],
    description_en:
      'Valentina puts Jason and Lucia up in Y Hotel, Room 701 on Vice Beach. Northern highways, Randy\'s requests in Leonard & Lummox Counties, and the key story mission "Headliners" at Club VYB open up.',
    description_ru:
      'Валентина селит Джейсона и Лусию в люксе Y Hotel, Room 701 на Вайс-Бич. Открыты северные дороги, заказы Рэнди в округах Леонард и Ламмокс и ключевая сюжетная миссия «Headliners» в Club VYB.',
    bestMoney: [
      {
        title_en: "Randy's Supercar Requests (Vice Beach & North)",
        title_ru: 'Заказы Рэнди на суперкары (Vice Beach и Север)',
        description_en: 'Delivering Pegassi Vitello, Granforma Zorrusso, and Ascot Paragon yields the biggest Chapter 4 payouts.',
        description_ru: 'Доставка Pegassi Vitello, Granforma Zorrusso и Ascot Paragon приносит крупнейшие выплаты в Главе 4.',
        markerId: 'og_vehicle-request-013',
      },
      {
        title_en: 'Fleeca Branch — Washington Beach',
        title_ru: 'Отделение Fleeca — Washington Beach',
        description_en: 'Convenient heist target right next to your Y Hotel base.',
        description_ru: 'Удобное ограбление рядом с базой в Y Hotel.',
        markerId: 'native_shop_region_f8863000_3842831305',
      },
    ],
    missablesHeading_en: "Don't Miss Before Point of No Return",
    missablesHeading_ru: 'Не пропустите до точки невозврата',
    missables: [
      {
        title_en: "Unique Pistol DWNPLY's K17 (Club VYB)",
        title_ru: "Уникальный пистолет DWNPLY's K17 (Club VYB)",
        description_en:
          'Strictly missable in Chapter 4 mission "Headliners"! After fighting DWNPLY, choose to stay in Club VYB, walk behind the DJ booth into the back room left of the stairs, and pick up the pistol.',
        description_ru:
          'Строго пропускаемый в миссии Главы 4 «Headliners»! После драки с DWNPLY выберите остаться в Club VYB, пройдите за диджейский пульт в подсобку слева от лестницы и заберите пистолет.',
        markerId: 'og_unique-weapon-092',
      },
      {
        title_en: 'Y Hotel Suite, Room 701',
        title_ru: 'Люкс Y Hotel, Room 701',
        description_en: 'Check all notes and personal items in Room 701 on the 7th floor before moving to Pegassi Residences in Chapter 5.',
        description_ru: 'Проверьте все заметки и личные предметы в номере 701 на 7-м этаже до переезда в Pegassi Residences в Главе 5.',
        markerId: 'og_safehouse-005',
      },
      {
        title_en: "Randy's Rare Requests Before Final Chapter",
        title_ru: 'Редкие заказы Рэнди до финальной главы',
        description_en: 'Deliver the Pegassi Tempesta at Lake Tallaloko and Pegassi Vitello at Leaf Links before Chapter 4 ends.',
        description_ru: 'Закройте доставку Pegassi Tempesta у озера Таллалоко и Pegassi Vitello в Leaf Links до финала Главы 4.',
        markerId: 'og_vehicle-request-002',
      },
    ],
  },
  {
    id: 'ch5',
    shortLabel_en: 'Chapter 5',
    shortLabel_ru: 'Глава 5',
    title_en: 'Chapter 5 — Story Finale',
    title_ru: 'Глава 5 — Финал сюжета',
    subtitle_en: "Pegassi Residences & Raul's heist garage in Stockyard",
    subtitle_ru: 'Pegassi Residences и гараж планирования Рауля в Stockyard',
    unlockedAreas_en: ['All of Leonida', 'Vice-Dale County', 'Stockyard', 'Peacock Bay', 'Leaf Links'],
    unlockedAreas_ru: ['Вся Леонида', 'Vice-Dale County', 'Stockyard', 'Peacock Bay', 'Leaf Links'],
    description_en:
      "Your safehouse is Pegassi Residences, and Raul's heist planning garage opens in Stockyard. Before triggering the finale, wrap up story trophies and pickups tied to Chapter 5 locations.",
    description_ru:
      'База героев — Pegassi Residences, а в Stockyard открывается гараж планирования ограбления Рауля. Перед финальной развязкой закройте сюжетные трофеи и находки, привязанные к локациям Главы 5.',
    bestMoney: [
      {
        title_en: "$10,000+ Cash Stash in Raul's Garage (Stockyard)",
        title_ru: 'Тайник $10,000+ в гараже Рауля (Stockyard)',
        description_en: 'Over $10,000 in cash waiting on the second floor of the heist planning garage.',
        description_ru: 'Более $10,000 наличными лежат на втором этаже гаража планирования ограбления.',
        markerId: 'og_hidden-package-273',
      },
      {
        title_en: 'Major Banks: Lombank & Shorefront',
        title_ru: 'Крупные банки Lombank и Shorefront',
        description_en: 'Maximum cash payouts in Peacock Bay and Downtown before the final job.',
        description_ru: 'Максимальные выплаты в Peacock Bay и Downtown перед финальным делом.',
        markerId: 'native_catalog_9daaa2f6',
      },
    ],
    missablesHeading_en: "Don't Miss Before Point of No Return",
    missablesHeading_ru: 'Не пропустите до точки невозврата',
    missables: [
      {
        title_en: 'Book "Orca: A Whole Different Animal" (Giorgio\'s Penthouse)',
        title_ru: 'Книга «Orca: A Whole Different Animal» (пентхаус Джорджио)',
        description_en: "Sitting on a table in Giorgio's penthouse during Chapter 5 — easy to overlook during the mission.",
        description_ru: 'Лежит на столе в пентхаусе Джорджио в Главе 5 — легко пропустить во время сюжетного визита.',
        markerId: 'og_magazine-116',
      },
      {
        title_en: "Raul's 1922 Trophy Pistol (Stockyard Garage)",
        title_ru: "Трофейный пистолет Raul's 1922 (гараж в Stockyard)",
        description_en: "Appears in Chapter 5 on the desk in Raul's second-floor office (remains available in Freeplay too).",
        description_ru: 'Появляется в Главе 5 на столе в офисе Рауля на втором этаже гаража планирования (остаётся доступен и после сюжета).',
        markerId: 'og_unique-weapon-086',
      },
      {
        title_en: "Raul's Sunglasses",
        title_ru: "Солнцезащитные очки Рауля (Raul's Sunglasses)",
        description_en: 'Claim the unique eyewear inside the desk drawer of the emptied warehouse office after Chapter 5 events.',
        description_ru: 'Заберите уникальный аксессуар в ящике стола опустевшего офиса склада после событий Главы 5.',
        markerId: 'og_clothing-pickups-004',
      },
      {
        title_en: "Remaining Randy Requests (Pegassi Vitello / Ascot Paragon)",
        title_ru: 'Оставшиеся заказы Рэнди (Pegassi Vitello / Ascot Paragon)',
        description_en: "Check Randy's request list in Leaf Links and Belville before launching the final mission.",
        description_ru: 'Проверьте список заказов Рэнди в Leaf Links и Belville перед запуском финальной миссии.',
        markerId: 'og_vehicle-request-006',
      },
    ],
  },
  {
    id: 'freeplay',
    shortLabel_en: 'Freeplay',
    shortLabel_ru: 'Фриплей',
    title_en: 'Freeplay (Story Complete)',
    title_ru: 'Фриплей (сюжет пройден)',
    subtitle_en: 'Open exploration & 100% completion across Leonida',
    subtitle_ru: 'Свободное исследование и 100% зачистка Леониды',
    unlockedAreas_en: ['All of Leonida (100%)', 'Vice City', 'Port Gellhorn', 'Leonida Keys', 'Lummox County'],
    unlockedAreas_ru: ['Вся Леонида (100%)', 'Vice City', 'Port Gellhorn', 'Leonida Keys', 'Lummox County'],
    description_en:
      'No more story points of no return: the entire map, post-story trophies, collectibles, rare vehicles, stunts, and secrets are wide open for 100% completion.',
    description_ru:
      'Сюжетных точек невозврата больше нет: открыта вся карта, постсюжетные трофеи и полная зачистка коллекций, редких авто, трюков и секретов на 100%.',
    bestMoney: [
      {
        title_en: 'Major Banks, Safes & Towable ATMs',
        title_ru: 'Крупные банки, сейфы и буксируемые банкоматы',
        description_en: 'Farm cash via Shorefront / Lombank branches, combination safes, and towable ATMs.',
        description_ru: 'Фарм наличных через отделения Shorefront / Lombank, кодовые сейфы и банкоматы (можно утащить).',
        markerId: 'native_shop_region_f881c000_2545769052',
      },
      {
        title_en: 'Fences & Pawn Shops Statewide',
        title_ru: 'Скупщики и ломбарды по всему штату',
        description_en: 'Cash in collected jewelry, luxury watches, and doubloons at Vice City and Port Gellhorn pawn shops.',
        description_ru: 'Сдавайте собранные украшения, часы и дублоны в ломбардах Вайс-Сити и Порт-Геллхорна.',
        markerId: 'og_fence-009',
      },
    ],
    missablesHeading_en: 'Post-Story 100% Checklist',
    missablesHeading_ru: 'Что добить на 100% после сюжета',
    missables: [
      {
        title_en: "Brian's 1922 Trophy Pistol (Hamlet Garage)",
        title_ru: "Трофейный пистолет Brian's 1922 (гараж в Hamlet)",
        description_en: "The garage next to Jason's first car unlocks only after completing the main story.",
        description_ru: 'Гараж рядом с первой машиной Джейсона открывается только после прохождения основного сюжета.',
        markerId: 'og_unique-weapon-087',
      },
      {
        title_en: 'Jason\'s Stash "Rainy Day Funds" (Key Lento)',
        title_ru: "Тайник Джейсона «Rainy Day Funds» (Key Lento)",
        description_en: "Return to the ruins of Jason's burned house in Key Lento — cash is hidden inside a metal box.",
        description_ru: 'Вернитесь на место старого сгоревшего дома Джейсона в Key Lento — деньги спрятаны в металлической коробке.',
        markerId: 'og_hidden-package-124',
      },
      {
        title_en: "Rare Cars in SCOOP Containers & Randy's Requests",
        title_ru: 'Редкие авто в SCOOP-контейнерах и заказы Рэнди',
        description_en: 'Cut open remaining SCOOP containers and collect rare models (Pfister, Pegassi, Bravado) into your garages.',
        description_ru: 'Вскройте оставшиеся контейнеры SCOOP резаком и соберите редкие модели (Pfister, Pegassi, Bravado) в личные гаражи.',
        markerId: 'og_vehicle-request-008',
      },
      {
        title_en: '100% Collectibles: Cards, Flamingos, Doubloons, Meteorites',
        title_ru: 'Коллекции на 100%: карточки, фламинго, дублоны, метеориты',
        description_en: 'Toggle "Hide Found" and filter by Collectibles to sweep every remaining item cleanly.',
        description_ru: 'Используйте фильтр «Скрыть найденные» и группу «Коллекции», чтобы закрыть оставшиеся точки без пропусков.',
        markerId: 'native_vice_city_portal_tower',
      },
    ],
  },
]

export const CHAPTER_BY_ID: Record<ChapterId, ChapterInfo> = Object.fromEntries(
  CHAPTERS.map((c) => [c.id, c]),
) as Record<ChapterId, ChapterInfo>
