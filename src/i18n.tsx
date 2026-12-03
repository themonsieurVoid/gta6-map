import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Category, Group, Lang, MarkerData } from './types'

export const LANG_STORAGE_KEY = 'gta6map.lang'

export function detectInitialLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY)
    if (saved === 'en' || saved === 'ru') return saved
  } catch {
    // ignore storage errors
  }
  const nav =
    typeof navigator !== 'undefined'
      ? (navigator.language || navigator.languages?.[0] || '').toLowerCase()
      : 'en'
  if (/^(ru|uk|be)\b/.test(nav)) return 'ru'
  return 'en'
}

export function getMarkerTitle(m: MarkerData, lang: Lang): string {
  return lang === 'en' ? m.title_en || m.title_ru : m.title_ru || m.title_en
}

export function getMarkerDesc(m: MarkerData, lang: Lang): string {
  return lang === 'en' ? m.description_en || m.description_ru : m.description_ru || m.description_en
}

export function getCategoryName(cat: Category | undefined, lang: Lang): string {
  if (!cat) return lang === 'en' ? 'Location' : 'Локация'
  return lang === 'en' ? cat.name_en : cat.name_ru
}

export function getGroupName(group: Group | undefined, lang: Lang): string {
  if (!group) return lang === 'en' ? 'Other' : 'Прочее'
  return lang === 'en' ? group.name_en : group.name_ru
}

export function formatDistance(meters: number, lang: Lang): string {
  if (meters >= 1000) {
    const km = (meters / 1000).toFixed(2)
    return lang === 'en' ? `${km} km` : `${km} км`
  }
  const m = Math.round(meters)
  return lang === 'en' ? `${m} m` : `${m} м`
}

export interface Translations {
  siteTitle: string
  // TopBar
  searchPlaceholder: string
  clearSearch: string
  filtersAria: string
  langToggleAria: string
  foundPrefix: string
  foundOf: string
  myChapter: string
  quickVideo: string
  quickCars: string
  quickMoney: string
  quickWeapons: string
  // FilterPanel
  filterTitle: string
  close: string
  showAll: string
  hideAll: string
  hideFound: string
  expandGroups: string
  collapseGroups: string
  myMarkers: string
  clearAllCustom: (n: number) => string
  confirmClearCustom: string
  installApp: string
  installAppSubtitle: string
  // ChapterModal
  chapterDialogAria: string
  chapterSubtitle: string
  selectChapterBtn: string
  bestMoneyHeading: string
  onMapBtn: string
  resetChapterBtn: string
  // RouteModal
  routeDialogAria: string
  routeTitle: string
  routePlayerCoords: (y: number, x: number) => string
  routeNoPlayerHint: string
  routeHereTitle: string
  routeHereDesc: string
  routeLootTitle: string
  routeLootDesc: string
  routeViewportTitle: string
  routeViewportDesc: string
  clearPlayerPin: string
  removePinBtn: string
  finishRouteCount: (n: number) => string
  // FoundMarkersModal
  foundModalTitle: string
  foundSearchPlaceholder: string
  foundAllCategories: string
  foundShowOnMap: string
  foundUnmark: string
  foundEmptyTitle: string
  foundEmptyHint: string
  foundNoFilterMatches: string
  foundResetFilters: string
  openFoundAria: string
  // MarkerCard
  myMarkersGroup: string
  locationFallback: string
  coordsLabel: string
  copyCoordsTitle: string
  openPhotoFull: string
  prevPhoto: string
  nextPhoto: string
  openVideo: string
  videoGuideLabel: string
  watchVideo: string
  imageLoadFailed: string
  tabMap: string
  tabPhoto: string
  tabVideo: string
  whereHeading: string
  prevInCategory: string
  nextInCategory: string
  ofWord: string
  foundDone: string
  foundPrompt: string
  share: string
  routeHereBtn: string
  pointBDone: string
  fromHereBtn: string
  pointADone: string
  deleteCustomBtn: string
  nearbyHeading: string
  moreInCategory: (catName: string) => string
  // CustomMarkerModal
  addCustomTitle: string
  customNameLabel: string
  customNamePlaceholder: string
  customDescLabel: string
  customDescPlaceholder: string
  customImageLabel: string
  customImagePreviewAlt: string
  cancel: string
  saveMarker: string
  defaultCustomTitle: string
  defaultCustomDesc: string
  // InstallAppModal
  installModalTitle: string
  installIosIntro: string
  installIosStep1: string
  installIosStep2: string
  installIosStep3: string
  installOtherIntro: string
  installOtherHint: string
  installGotIt: string
  // MapControls & MapView
  zoomIn: string
  zoomOut: string
  centerMap: string
  yourPosition: string
  // App banners, buttons & toasts
  stopProgress: (current: number, total: number) => string
  jumpCurrentStopTitle: string
  nextStopBtn: string
  finishRouteBtn: string
  showFullRouteTitle: string
  resetRouteBtn: string
  pickPlayerAria: string
  pickPlayerTitle: string
  routePlannerAria: string
  addMarkerBtn: string
  addMarkerPicking: string
  devModeBtn: string
  mapCredit: string
  toastMarkerNotFound: string
  toastChapterMarkerNotFound: string
  toastNoUnfoundStops: string
  toastRouteBuilt: (count: number, dist: string) => string
  toastPickPlayer: string
  toastPlayerCleared: string
  toastRouteCompleted: string
  toastCoordsCopied: (coords: string) => string
  toastCoordsFallback: (coords: string) => string
  toastLinkCopied: string
  toastCopyLinkPrompt: string
  toastPointASet: string
  toastPointBSet: string
  toastABRouteBuilt: (dist: string) => string
  toastDevCopied: (y: number, x: number) => string
  toastDevFallback: (y: number, x: number) => string
  toastCustomAdded: string
  toastAddModeHint: string
  toastDevModeHint: string
  toastAppInstalled: string
  // Cloud Sync
  syncAria: string
  syncModalTitle: string
  syncModalSubtitle: string
  syncThisDeviceHeading: string
  syncThisDeviceDesc: string
  syncCreateBtn: string
  syncCreatingBtn: string
  syncCodeLabel: string
  syncCopyBtn: string
  syncCopiedBtn: string
  syncAutoHint: string
  syncStatusSyncing: string
  syncStatusSynced: string
  syncStatusUpToDate: string
  syncStatusError: string
  syncNowBtn: string
  syncingNowBtn: string
  syncUnlinkBtn: string
  syncRestoreHeading: string
  syncRestoreDesc: string
  syncCodePlaceholder: string
  syncRestoreBtn: string
  syncRestoringBtn: string
  syncErrNotFound: string
  syncErrInvalidCode: string
  syncErrNetwork: string
  toastSyncCreated: (code: string) => string
  toastSyncCopied: (code: string) => string
  toastSyncRestored: (count: number) => string
  toastSyncUnlinked: string
  // Legal links & tabs
  legalAbout: string
  legalPrivacy: string
  legalTerms: string
  legalAboutShort: string
  legalPrivacyShort: string
  legalTermsShort: string
}

const EN: Translations = {
  siteTitle: 'GTA 6 Interactive Map — Leonida',
  searchPlaceholder: 'Safe, cars, district...',
  clearSearch: 'Clear',
  filtersAria: 'Filters',
  langToggleAria: 'Switch language',
  foundPrefix: 'Found',
  foundOf: '/',
  myChapter: 'My Chapter',
  quickVideo: 'With Video',
  quickCars: 'Cars',
  quickMoney: 'Money',
  quickWeapons: 'Weapons',
  filterTitle: 'Show on Map',
  close: 'Close',
  showAll: 'Show All',
  hideAll: 'Hide All',
  hideFound: 'Hide Found',
  expandGroups: 'Expand Groups',
  collapseGroups: 'Collapse Groups',
  myMarkers: 'My Markers',
  clearAllCustom: (n) => `Delete all my markers (${n})`,
  confirmClearCustom: 'Delete all your custom markers?',
  installApp: 'Install App',
  installAppSubtitle: 'Add to Home Screen for fullscreen access',
  chapterDialogAria: 'Story Tracker',
  chapterSubtitle: 'Story progress, best cash methods & missables',
  selectChapterBtn: 'Select',
  bestMoneyHeading: 'Best Cash Methods at This Stage',
  onMapBtn: 'On Map',
  resetChapterBtn: 'Clear Selected Chapter',
  routeDialogAria: 'Route Planner',
  routeTitle: 'Route',
  routePlayerCoords: (y, x) => `Player: ${y}, ${x}`,
  routeNoPlayerHint: 'Starts from your pin or current map center',
  routeHereTitle: 'I am here: tap map to set player position',
  routeHereDesc: 'Drop a player position pin on the map and immediately plot the optimal route from there.',
  routeLootTitle: 'Nearby loot run: cash, collectibles, cars',
  routeLootDesc: 'Shortest route (Nearest Neighbor) through 12 closest unfound safes, cash spots, collectibles, and rare cars.',
  routeViewportTitle: 'Sweep everything visible on screen (up to 30)',
  routeViewportDesc: 'Collects up to 30 active unfound markers inside the current viewport in shortest-path order.',
  clearPlayerPin: 'Remove "I am here" pin',
  removePinBtn: 'Remove pin',
  finishRouteCount: (n) => `End Route (${n})`,
  foundModalTitle: 'Found Markers',
  foundSearchPlaceholder: 'Search found spots…',
  foundAllCategories: 'All',
  foundShowOnMap: 'Show',
  foundUnmark: 'Unmark',
  foundEmptyTitle: 'No found markers yet',
  foundEmptyHint: 'Tap any pin on the map and press "Found?" to track your 100% progress across Leonida.',
  foundNoFilterMatches: 'No found markers match your search or category filter.',
  foundResetFilters: 'Reset filter',
  openFoundAria: 'Open found markers list',
  myMarkersGroup: 'MY MARKERS',
  locationFallback: 'Location',
  coordsLabel: 'Coords:',
  copyCoordsTitle: 'Copy in-game coordinates',
  openPhotoFull: 'Open full-size image',
  prevPhoto: 'Previous photo',
  nextPhoto: 'Next photo',
  openVideo: '▶ Open video',
  videoGuideLabel: 'Location video guide',
  watchVideo: '▶ Watch video',
  imageLoadFailed: '▶ Failed to load image',
  tabMap: 'Map',
  tabPhoto: 'Photo',
  tabVideo: 'Video',
  whereHeading: 'WHERE',
  prevInCategory: 'Previous in category',
  nextInCategory: 'Next in category',
  ofWord: 'of',
  foundDone: 'Found',
  foundPrompt: 'Found?',
  share: 'Share',
  routeHereBtn: 'Route Here',
  pointBDone: 'Point B ✓',
  fromHereBtn: 'From Here',
  pointADone: 'Point A ✓',
  deleteCustomBtn: 'Delete My Marker',
  nearbyHeading: 'Nearby',
  moreInCategory: (catName) => `More in "${catName}"`,
  addCustomTitle: 'Add Custom Marker',
  customNameLabel: 'Title',
  customNamePlaceholder: 'e.g. Stash by the pier',
  customDescLabel: 'Description (optional)',
  customDescPlaceholder: 'Where it is, door code, or note...',
  customImageLabel: 'Screenshot URL (optional)',
  customImagePreviewAlt: 'Screenshot preview',
  cancel: 'Cancel',
  saveMarker: 'Save Marker',
  defaultCustomTitle: 'My Marker',
  defaultCustomDesc: 'Custom marker saved on your device.',
  installModalTitle: 'Install GTA 6 Map',
  installIosIntro: 'Add this map to your iPhone or iPad Home Screen for an app-like fullscreen experience:',
  installIosStep1: 'Tap the Share button at the bottom of Safari.',
  installIosStep2: 'Scroll down and tap "Add to Home Screen".',
  installIosStep3: 'Tap "Add" in the top-right corner.',
  installOtherIntro: 'Install this map as a standalone app for quick fullscreen access:',
  installOtherHint: 'Open your browser menu (⋮ or ⋯) and select "Install app" or "Add to Home Screen".',
  installGotIt: 'Got it',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  centerMap: 'Center map',
  yourPosition: 'Your position',
  stopProgress: (cur, total) => `Stop ${cur} of ${total}`,
  jumpCurrentStopTitle: 'Focus current route stop',
  nextStopBtn: 'Next',
  finishRouteBtn: 'End Route',
  showFullRouteTitle: 'Fit entire route',
  resetRouteBtn: 'Clear Route',
  pickPlayerAria: 'Set player position',
  pickPlayerTitle: 'I am here: tap map to set your character position',
  routePlannerAria: 'Route planner',
  addMarkerBtn: 'Add Custom Marker',
  addMarkerPicking: 'Tap on the map…',
  devModeBtn: 'Dev Mode (coords)',
  mapCredit: 'Map: gtadb.org · CC BY 4.0',
  toastMarkerNotFound: 'Shared marker not found',
  toastChapterMarkerNotFound: 'Marker not found on the map',
  toastNoUnfoundStops: 'No unfound spots available for a route',
  toastRouteBuilt: (count, dist) => `Route: ${count} stops · ${dist}`,
  toastPickPlayer: 'Tap the map where your character is',
  toastPlayerCleared: 'Player position pin removed',
  toastRouteCompleted: 'Route complete! All stops found ✓',
  toastCoordsCopied: (coords) => `Coordinates copied: ${coords}`,
  toastCoordsFallback: (coords) => `Coordinates: ${coords}`,
  toastLinkCopied: 'Link copied',
  toastCopyLinkPrompt: 'Copy link:',
  toastPointASet: 'Point A set. Pick a destination and tap "Route Here"',
  toastPointBSet: 'Point B set. Pick a start and tap "From Here"',
  toastABRouteBuilt: (dist) => `Route built: ${dist}`,
  toastDevCopied: (y, x) => `Copied: [${y}, ${x}]`,
  toastDevFallback: (y, x) => `Coordinates: [${y}, ${x}]`,
  toastCustomAdded: 'Marker added to "My Markers"',
  toastAddModeHint: 'Tap anywhere on the map to place your marker',
  toastDevModeHint: 'Dev Mode: clicking the map copies coordinates',
  toastAppInstalled: 'App installed!',
  syncAria: 'Cloud Sync',
  syncModalTitle: 'Cloud Sync',
  syncModalSubtitle: 'Sync your found locations & story chapter across devices',
  syncThisDeviceHeading: 'This Device',
  syncThisDeviceDesc: 'Generate an anonymous 6-character code to back up your progress without an email or password.',
  syncCreateBtn: 'Create Sync Code',
  syncCreatingBtn: 'Creating…',
  syncCodeLabel: 'Your sync code',
  syncCopyBtn: 'Copy',
  syncCopiedBtn: 'Copied ✓',
  syncAutoHint: 'Changes to found spots and chapter auto-sync in the background.',
  syncStatusSyncing: 'Syncing…',
  syncStatusSynced: 'Progress is up to date',
  syncStatusUpToDate: 'Progress is up to date',
  syncStatusError: 'Sync error — retry below',
  syncNowBtn: 'Sync Now',
  syncingNowBtn: 'Syncing…',
  syncUnlinkBtn: 'Unlink',
  syncRestoreHeading: 'Restore from Another Device',
  syncRestoreDesc: 'Enter a sync code from another device to load its progress and keep both devices linked.',
  syncCodePlaceholder: 'e.g. LND-482',
  syncRestoreBtn: 'Restore',
  syncRestoringBtn: 'Loading…',
  syncErrNotFound: 'Code not found. Double-check the characters and try again.',
  syncErrInvalidCode: 'Enter a valid 6-character code like LND-482.',
  syncErrNetwork: 'Could not reach sync server. Please try again later.',
  toastSyncCreated: (code) => `Sync code created: ${code}`,
  toastSyncCopied: (code) => `Sync code copied: ${code}`,
  toastSyncRestored: (count) => `Progress restored: ${count} found spots ✓`,
  toastSyncUnlinked: 'Sync code unlinked from this device',
  legalAbout: 'About & Disclaimer',
  legalPrivacy: 'Privacy Policy',
  legalTerms: 'Terms of Use',
  legalAboutShort: 'About',
  legalPrivacyShort: 'Privacy',
  legalTermsShort: 'Terms',
}

const RU: Translations = {
  siteTitle: 'GTA 6 — Интерактивная карта Леониды',
  searchPlaceholder: 'Сейф, тачки, район...',
  clearSearch: 'Очистить',
  filtersAria: 'Фильтры',
  langToggleAria: 'Переключить язык',
  foundPrefix: 'Нашёл',
  foundOf: 'из',
  myChapter: 'Моя глава',
  quickVideo: 'С видео',
  quickCars: 'Машины',
  quickMoney: 'Деньги',
  quickWeapons: 'Оружие',
  filterTitle: 'Что показывать',
  close: 'Закрыть',
  showAll: 'Показать всё',
  hideAll: 'Скрыть всё',
  hideFound: 'Скрыть найденные',
  expandGroups: 'Развернуть группы',
  collapseGroups: 'Свернуть группы',
  myMarkers: 'Мои метки',
  clearAllCustom: (n) => `Удалить все мои метки (${n})`,
  confirmClearCustom: 'Удалить все свои метки?',
  installApp: 'Установить на экран',
  installAppSubtitle: 'Добавить ярлык на главный экран для полноэкранного режима',
  chapterDialogAria: 'Трекер сюжета',
  chapterSubtitle: 'Трекер сюжета, заработка и пропускаемых находок',
  selectChapterBtn: 'Выбрать',
  bestMoneyHeading: 'Лучший заработок на этом этапе',
  onMapBtn: 'На карте',
  resetChapterBtn: 'Сбросить выбранную главу',
  routeDialogAria: 'Планировщик маршрута',
  routeTitle: 'Маршрут',
  routePlayerCoords: (y, x) => `Персонаж: ${y}, ${x}`,
  routeNoPlayerHint: 'Старт от позиции персонажа или центра экрана',
  routeHereTitle: 'Я здесь: нажать на карте, где персонаж',
  routeHereDesc: 'Поставьте пин своей позиции на карте и сразу постройте оптимальный путь от неё.',
  routeLootTitle: 'Объехать ближайшие: деньги, коллекции, тачки',
  routeLootDesc: 'Кратчайший маршрут (Nearest Neighbor) через 12 ближайших ненайденных сейфов, денег, коллекций и редких авто.',
  routeViewportTitle: 'Объехать всё видимое на экране (до 30 мест)',
  routeViewportDesc: 'Собирает до 30 активных ненайденных меток на текущем экране и выстраивает кратчайший порядок обхода.',
  clearPlayerPin: 'Убрать пин «Я здесь»',
  removePinBtn: 'Убрать пин',
  finishRouteCount: (n) => `Завершить маршрут (${n})`,
  foundModalTitle: 'Найденные метки',
  foundSearchPlaceholder: 'Поиск среди найденных…',
  foundAllCategories: 'Все',
  foundShowOnMap: 'На карте',
  foundUnmark: 'Убрать',
  foundEmptyTitle: 'Пока нет найденных меток',
  foundEmptyHint: 'Нажмите на любую точку на карте и выберите «Нашёл?», чтобы отмечать прогресс прохождения на 100%.',
  foundNoFilterMatches: 'По текущему поиску или фильтру ничего не найдено.',
  foundResetFilters: 'Сбросить фильтр',
  openFoundAria: 'Открыть список найденных меток',
  myMarkersGroup: 'МОИ МЕТКИ',
  locationFallback: 'Локация',
  coordsLabel: 'Координаты:',
  copyCoordsTitle: 'Скопировать игровые координаты',
  openPhotoFull: 'Открыть фото в полном размере',
  prevPhoto: 'Предыдущее фото',
  nextPhoto: 'Следующее фото',
  openVideo: '▶ Открыть видео',
  videoGuideLabel: 'Видео-гайд по локации',
  watchVideo: '▶ Смотреть видео',
  imageLoadFailed: '▶ Не удалось загрузить изображение',
  tabMap: 'Карта',
  tabPhoto: 'Фото',
  tabVideo: 'Видео',
  whereHeading: 'ГДЕ',
  prevInCategory: 'Предыдущая точка в категории',
  nextInCategory: 'Следующая точка в категории',
  ofWord: 'из',
  foundDone: 'Найдено',
  foundPrompt: 'Нашёл?',
  share: 'Поделиться',
  routeHereBtn: 'Маршрут сюда',
  pointBDone: 'Точка B ✓',
  fromHereBtn: 'Отсюда',
  pointADone: 'Точка A ✓',
  deleteCustomBtn: 'Удалить мою метку',
  nearbyHeading: 'Рядом',
  moreInCategory: (catName) => `Ещё в категории «${catName}»`,
  addCustomTitle: 'Добавить свою метку',
  customNameLabel: 'Название',
  customNamePlaceholder: 'Например: Тайник у пирса',
  customDescLabel: 'Описание (необязательно)',
  customDescPlaceholder: 'Где лежит, код от двери или заметка...',
  customImageLabel: 'Ссылка на скриншот (необязательно)',
  customImagePreviewAlt: 'Предпросмотр скриншота',
  cancel: 'Отмена',
  saveMarker: 'Сохранить метку',
  defaultCustomTitle: 'Моя метка',
  defaultCustomDesc: 'Пользовательская метка, сохранённая на вашем устройстве.',
  installModalTitle: 'Установить на экран',
  installIosIntro: 'Добавьте карту на экран «Домой» iPhone или iPad, чтобы открывать её как полноценное приложение:',
  installIosStep1: 'Нажмите кнопку «Поделиться» в нижней панели Safari.',
  installIosStep2: 'Пролистайте вниз и выберите «На экран „Домой“».',
  installIosStep3: 'Нажмите «Добавить» в правом верхнем углу.',
  installOtherIntro: 'Установите карту как отдельное приложение для быстрого запуска на весь экран:',
  installOtherHint: 'Откройте меню браузера (⋮ или ⋯) и выберите «Установить приложение» или «На экран „Домой“».',
  installGotIt: 'Понятно',
  zoomIn: 'Приблизить',
  zoomOut: 'Отдалить',
  centerMap: 'Центрировать карту',
  yourPosition: 'Ваша позиция',
  stopProgress: (cur, total) => `Точка ${cur} из ${total}`,
  jumpCurrentStopTitle: 'Перейти к текущей точке маршрута',
  nextStopBtn: 'Следующая',
  finishRouteBtn: 'Завершить маршрут',
  showFullRouteTitle: 'Показать маршрут целиком',
  resetRouteBtn: 'Сбросить маршрут',
  pickPlayerAria: 'Указать позицию персонажа',
  pickPlayerTitle: 'Я здесь: указать позицию персонажа на карте',
  routePlannerAria: 'Планировщик маршрута',
  addMarkerBtn: 'Добавить свою метку',
  addMarkerPicking: 'Нажмите на карту…',
  devModeBtn: 'Режим разработчика (координаты)',
  mapCredit: 'Карта: gtadb.org · CC BY 4.0',
  toastMarkerNotFound: 'Метка по ссылке не найдена',
  toastChapterMarkerNotFound: 'Точка не найдена на карте',
  toastNoUnfoundStops: 'Нет ненайденных точек для построения маршрута',
  toastRouteBuilt: (count, dist) => `Маршрут: ${count} точек · ${dist}`,
  toastPickPlayer: 'Нажмите на карту, где находится персонаж',
  toastPlayerCleared: 'Пин позиции персонажа убран',
  toastRouteCompleted: 'Маршрут пройден! Все точки найдены ✓',
  toastCoordsCopied: (coords) => `Координаты скопированы: ${coords}`,
  toastCoordsFallback: (coords) => `Координаты: ${coords}`,
  toastLinkCopied: 'Ссылка скопирована',
  toastCopyLinkPrompt: 'Скопируйте ссылку:',
  toastPointASet: 'Точка A выбрана. Выберите цель и нажмите «Маршрут сюда»',
  toastPointBSet: 'Точка B выбрана. Выберите старт и нажмите «Отсюда»',
  toastABRouteBuilt: (dist) => `Маршрут построен: ${dist}`,
  toastDevCopied: (y, x) => `Скопировано: [${y}, ${x}]`,
  toastDevFallback: (y, x) => `Координаты: [${y}, ${x}]`,
  toastCustomAdded: 'Метка добавлена в «Мои метки»',
  toastAddModeHint: 'Нажмите на карту, чтобы поставить метку',
  toastDevModeHint: 'Режим разработчика: клик копирует координаты',
  toastAppInstalled: 'Приложение установлено!',
  syncAria: 'Облачная синхронизация',
  syncModalTitle: 'Синхронизация',
  syncModalSubtitle: 'Перенос найденных меток и главы между устройствами',
  syncThisDeviceHeading: 'Это устройство',
  syncThisDeviceDesc: 'Создайте анонимный 6-значный код, чтобы сохранять прогресс без регистрации, почты и паролей.',
  syncCreateBtn: 'Создать код синхронизации',
  syncCreatingBtn: 'Создание…',
  syncCodeLabel: 'Ваш код синхронизации',
  syncCopyBtn: 'Копировать',
  syncCopiedBtn: 'Скопировано ✓',
  syncAutoHint: 'Отмеченные метки и выбранная глава синхронизируются автоматически в фоне.',
  syncStatusSyncing: 'Синхронизация…',
  syncStatusSynced: 'Прогресс актуален',
  syncStatusUpToDate: 'Прогресс актуален',
  syncStatusError: 'Ошибка синхронизации',
  syncNowBtn: 'Обновить сейчас',
  syncingNowBtn: 'Обновление…',
  syncUnlinkBtn: 'Отвязать',
  syncRestoreHeading: 'Загрузить с другого устройства',
  syncRestoreDesc: 'Введите код с другого устройства, чтобы перенести прогресс и связать оба устройства.',
  syncCodePlaceholder: 'Например: LND-482',
  syncRestoreBtn: 'Загрузить',
  syncRestoringBtn: 'Загрузка…',
  syncErrNotFound: 'Код не найден. Проверьте правильность ввода и попробуйте снова.',
  syncErrInvalidCode: 'Введите 6-значный код вида LND-482.',
  syncErrNetwork: 'Не удалось связаться с сервером синхронизации. Попробуйте позже.',
  toastSyncCreated: (code) => `Код синхронизации создан: ${code}`,
  toastSyncCopied: (code) => `Код скопирован: ${code}`,
  toastSyncRestored: (count) => `Прогресс загружен: ${count} найденных меток ✓`,
  toastSyncUnlinked: 'Код синхронизации отвязан от устройства',
  legalAbout: 'О проекте и дисклеймер',
  legalPrivacy: 'Политика конфиденциальности',
  legalTerms: 'Условия использования',
  legalAboutShort: 'О проекте',
  legalPrivacyShort: 'Конфиденциальность',
  legalTermsShort: 'Условия',
}

interface LangContextValue {
  lang: Lang
  setLang: (next: Lang) => void
  t: Translations
}

const LangContext = createContext<LangContextValue>({
  lang: 'en',
  setLang: () => {},
  t: EN,
})

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(detectInitialLang)

  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next)
    } catch {
      // ignore storage errors
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const value = useMemo<LangContextValue>(
    () => ({ lang, setLang, t: lang === 'en' ? EN : RU }),
    [lang, setLang],
  )

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export function useLang() {
  return useContext(LangContext)
}
