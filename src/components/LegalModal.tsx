import { memo } from 'react'
import { useLang } from '../i18n'

export type LegalTab = 'about' | 'privacy' | 'terms'

interface Props {
  tab: LegalTab | null
  onChangeTab: (tab: LegalTab) => void
  onClose: () => void
}

const LegalModal = memo(function LegalModal({ tab, onChangeTab, onClose }: Props) {
  const { lang, t } = useLang()

  if (!tab) return null

  const tabs: { id: LegalTab; label: string }[] = [
    { id: 'about', label: t.legalAboutShort },
    { id: 'privacy', label: t.legalPrivacyShort },
    { id: 'terms', label: t.legalTermsShort },
  ]

  const heading =
    tab === 'about' ? t.legalAbout : tab === 'privacy' ? t.legalPrivacy : t.legalTerms

  return (
    <div
      className="fixed inset-0 z-[1060] flex items-end md:items-center md:justify-center"
      role="dialog"
      aria-label={heading}
    >
      <div className="absolute inset-0 bg-black/65" onClick={onClose} />
      <div className="relative w-full md:w-[520px] max-h-[86vh] flex flex-col bg-[#1A1525]/98 rounded-t-3xl md:rounded-3xl border border-white/10 shadow-2xl shadow-black pb-[env(safe-area-inset-bottom)]">
        <div className="md:hidden mx-auto mt-2 h-1 w-9 rounded-full bg-white/20" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-3.5 pb-2.5">
          <h2 className="text-lg font-bold text-white leading-tight">{heading}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-8 h-8 rounded-full bg-card text-white/80 hover:text-white hover:bg-accent/30 flex items-center justify-center shrink-0 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Section switcher tabs */}
        <div className="flex gap-1.5 px-5 pb-3 shrink-0 overflow-x-auto no-scrollbar">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              className={`shrink-0 px-3 h-8 rounded-xl text-xs font-semibold border transition-colors ${
                tab === item.id
                  ? 'bg-accent border-accent text-white'
                  : 'bg-card border-white/10 text-white/75 hover:border-accent/60 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="overflow-y-auto no-scrollbar px-5 pb-5 space-y-3 text-[13px] text-white/80 leading-relaxed">
          {tab === 'about' && (
            lang === 'en' ? (
              <>
                <div className="rounded-2xl bg-card border border-accent/40 p-3.5 text-white/90">
                  <div className="text-[11px] font-extrabold tracking-widest uppercase text-accent mb-1">
                    Disclaimer
                  </div>
                  <p>
                    Unofficial fan-made interactive map. Not affiliated with, endorsed, sponsored, or approved by
                    Rockstar Games or Take-Two Interactive. All trademarks and game assets belong to their respective
                    owners.
                  </p>
                </div>

                <div className="rounded-2xl bg-card border border-white/10 p-3.5 space-y-2">
                  <h3 className="text-sm font-bold text-white">About This Map</h3>
                  <p>
                    GTA 6 Interactive Map — Leonida is a community-built companion tool designed to help players
                    explore Leonida and track 100% completion across 5,800+ locations:
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-white/75">
                    <li>Safes, towable ATMs, banks, jewelry stores, fences, and criminal compounds</li>
                    <li>Collectible cards, cocaine flamingos, doubloons, meteorites, SCOOP containers, and street art</li>
                    <li>Rare vehicles, stunt jumps, aerial stunts, random encounters, and easter eggs</li>
                    <li>Story Chapter Tracker with missable warnings before points of no return</li>
                    <li>Smart Nearest-Neighbor route planner and anonymous cross-device cloud sync</li>
                  </ul>
                </div>

                <div className="rounded-2xl bg-card border border-white/10 p-3.5 space-y-1.5">
                  <h3 className="text-sm font-bold text-white">Map Tiles & Attribution</h3>
                  <p className="text-white/70">
                    Base map tiles are attributed to{' '}
                    <a
                      href="https://map.gtadb.org"
                      target="_blank"
                      rel="noreferrer"
                      className="text-accent hover:underline"
                    >
                      gtadb.org
                    </a>{' '}
                    under the Creative Commons Attribution 4.0 International (CC BY 4.0) license.
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="rounded-2xl bg-card border border-accent/40 p-3.5 text-white/90">
                  <div className="text-[11px] font-extrabold tracking-widest uppercase text-accent mb-1">
                    Отказ от ответственности
                  </div>
                  <p>
                    Неофициальная фанатская интерактивная карта. Проект не связан с Rockstar Games или Take-Two
                    Interactive, не одобрен, не спонсируется и не поддерживается ими. Все товарные знаки и игровые
                    материалы принадлежат их законным правообладателям.
                  </p>
                </div>

                <div className="rounded-2xl bg-card border border-white/10 p-3.5 space-y-2">
                  <h3 className="text-sm font-bold text-white">О проекте</h3>
                  <p>
                    Интерактивная карта Леониды для GTA 6 — это фанатский справочник для исследования открытого мира и
                    прохождения на 100%, включающий более 5 800 отмеченных объектов:
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-white/75">
                    <li>Сейфы, буксируемые банкоматы, банки, ювелирные магазины, скупщики и базы банд</li>
                    <li>Коллекционные карты, фламинго, дублоны, метеориты, контейнеры SCOOP и стрит-арт</li>
                    <li>Редкий транспорт, трюковые прыжки, воздушные трюки, случайные встречи и пасхалки</li>
                    <li>Трекер сюжетных глав с предупреждениями о пропускаемых предметах до точек невозврата</li>
                    <li>Планировщик маршрутов и анонимная облачная синхронизация прогресса между устройствами</li>
                  </ul>
                </div>

                <div className="rounded-2xl bg-card border border-white/10 p-3.5 space-y-1.5">
                  <h3 className="text-sm font-bold text-white">Тайлы карты и лицензия</h3>
                  <p className="text-white/70">
                    Картографическая основа предоставлена{' '}
                    <a
                      href="https://map.gtadb.org"
                      target="_blank"
                      rel="noreferrer"
                      className="text-accent hover:underline"
                    >
                      gtadb.org
                    </a>{' '}
                    по лицензии Creative Commons Attribution 4.0 (CC BY 4.0).
                  </p>
                </div>
              </>
            )
          )}

          {tab === 'privacy' && (
            lang === 'en' ? (
              <>
                <div className="rounded-2xl bg-card border border-white/10 p-3.5 space-y-1.5">
                  <h3 className="text-sm font-bold text-white">1. Local Browser Storage (localStorage)</h3>
                  <p className="text-white/75">
                    Your progress (found locations, selected story chapter, custom markers, language preference, player
                    position pin, and optional sync code) is stored locally in your browser via{' '}
                    <code className="text-white/90">localStorage</code>. You can clear this data at any time through
                    your browser settings.
                  </p>
                </div>

                <div className="rounded-2xl bg-card border border-white/10 p-3.5 space-y-1.5">
                  <h3 className="text-sm font-bold text-white">2. Anonymous Cloud Sync (Cloudflare KV)</h3>
                  <p className="text-white/75">
                    If you choose to create or enter a 6-character sync code, we store only your anonymous list of
                    marked location IDs, your selected chapter ID, and a timestamp in Cloudflare Workers KV. We do not
                    collect names, email addresses, passwords, or account credentials. Anyone who possesses your sync
                    code can view or update the progress associated with that code.
                  </p>
                </div>

                <div className="rounded-2xl bg-card border border-white/10 p-3.5 space-y-1.5">
                  <h3 className="text-sm font-bold text-white">3. Infrastructure & Server Logs</h3>
                  <p className="text-white/75">
                    This site is delivered via Cloudflare&apos;s global edge network. Standard technical request
                    metadata (such as IP address, user agent, and request headers) may be processed temporarily by
                    Cloudflare for security, DDoS protection, caching, and reliable delivery.
                  </p>
                </div>

                <div className="rounded-2xl bg-card border border-white/10 p-3.5 space-y-1.5">
                  <h3 className="text-sm font-bold text-white">4. Advertising & Cookies (Google AdSense)</h3>
                  <p className="text-white/75">
                    We may display third-party advertisements through Google AdSense. Third-party vendors, including
                    Google, use cookies or similar identifiers to serve ads based on your prior visits to this or other
                    websites. You may opt out of personalized advertising at any time via{' '}
                    <a
                      href="https://adssettings.google.com"
                      target="_blank"
                      rel="noreferrer"
                      className="text-accent hover:underline"
                    >
                      Google Ads Settings
                    </a>{' '}
                    or{' '}
                    <a
                      href="https://www.aboutads.info/choices/"
                      target="_blank"
                      rel="noreferrer"
                      className="text-accent hover:underline"
                    >
                      aboutads.info
                    </a>
                    .
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="rounded-2xl bg-card border border-white/10 p-3.5 space-y-1.5">
                  <h3 className="text-sm font-bold text-white">1. Локальное хранилище браузера (localStorage)</h3>
                  <p className="text-white/75">
                    Ваш прогресс (отмеченные находки, выбранная глава, пользовательские метки, язык интерфейса, пин
                    позиции и код синхронизации) хранится локально в браузере через{' '}
                    <code className="text-white/90">localStorage</code>. Вы можете удалить эти данные в любой момент в
                    настройках браузера.
                  </p>
                </div>

                <div className="rounded-2xl bg-card border border-white/10 p-3.5 space-y-1.5">
                  <h3 className="text-sm font-bold text-white">2. Анонимная облачная синхронизация (Cloudflare KV)</h3>
                  <p className="text-white/75">
                    Если вы создаёте или вводите 6-значный код синхронизации, в хранилище Cloudflare Workers KV
                    сохраняются только список ID отмеченных меток, ID выбранной главы и время обновления. Мы не
                    собираем email, пароли, имена и любые персональные данные. Любой, кто знает ваш код, может
                    загрузить или обновить связанный с ним прогресс.
                  </p>
                </div>

                <div className="rounded-2xl bg-card border border-white/10 p-3.5 space-y-1.5">
                  <h3 className="text-sm font-bold text-white">3. Технические логи Cloudflare</h3>
                  <p className="text-white/75">
                    Сайт работает на инфраструктуре Cloudflare. Стандартные технические данные запросов (IP-адрес,
                    User-Agent, заголовки браузера) могут временно обрабатываться Cloudflare для защиты от DDoS-атак,
                    кэширования и стабильной доставки контента.
                  </p>
                </div>

                <div className="rounded-2xl bg-card border border-white/10 p-3.5 space-y-1.5">
                  <h3 className="text-sm font-bold text-white">4. Файлы cookie и реклама (Google AdSense)</h3>
                  <p className="text-white/75">
                    На сайте могут размещаться объявления рекламных сетей, включая Google AdSense. Сторонние поставщики
                    (включая Google) используют файлы cookie для показа релевантной рекламы на основе ваших визитов. Вы
                    можете отключить персонализированную рекламу в{' '}
                    <a
                      href="https://adssettings.google.com"
                      target="_blank"
                      rel="noreferrer"
                      className="text-accent hover:underline"
                    >
                      Настройках рекламы Google
                    </a>{' '}
                    или на{' '}
                    <a
                      href="https://www.aboutads.info/choices/"
                      target="_blank"
                      rel="noreferrer"
                      className="text-accent hover:underline"
                    >
                      aboutads.info
                    </a>
                    .
                  </p>
                </div>
              </>
            )
          )}

          {tab === 'terms' && (
            lang === 'en' ? (
              <>
                <div className="rounded-2xl bg-card border border-white/10 p-3.5 space-y-1.5">
                  <h3 className="text-sm font-bold text-white">1. &ldquo;As-Is&rdquo; Fan Reference</h3>
                  <p className="text-white/75">
                    This interactive map is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; for
                    informational and entertainment purposes only, without warranties of any kind. Marker coordinates,
                    descriptions, and chapter guides may change as the game receives updates.
                  </p>
                </div>

                <div className="rounded-2xl bg-card border border-white/10 p-3.5 space-y-1.5">
                  <h3 className="text-sm font-bold text-white">2. Intellectual Property</h3>
                  <p className="text-white/75">
                    Grand Theft Auto, GTA VI, Leonida, Vice City, and related names and imagery are trademarks of
                    Take-Two Interactive Software, Inc. and Rockstar Games. This is an independent, unofficial fan
                    guide and makes no claim of ownership over any game IP.
                  </p>
                </div>

                <div className="rounded-2xl bg-card border border-white/10 p-3.5 space-y-1.5">
                  <h3 className="text-sm font-bold text-white">3. Acceptable Use & Cloud Sync</h3>
                  <p className="text-white/75">
                    You agree not to abuse, flood, or attempt to scrape or overload the anonymous sync API. Keep your
                    sync code private if you do not want others to modify your saved progress; we are not liable for
                    accidental loss of locally stored or synced progress.
                  </p>
                </div>

                <div className="rounded-2xl bg-card border border-white/10 p-3.5 space-y-1.5">
                  <h3 className="text-sm font-bold text-white">4. External Links</h3>
                  <p className="text-white/75">
                    Some markers and credits link to external third-party resources (such as video guides or map tile
                    providers). We are not responsible for the content or privacy practices of third-party websites.
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="rounded-2xl bg-card border border-white/10 p-3.5 space-y-1.5">
                  <h3 className="text-sm font-bold text-white">1. Предоставление сервиса «как есть»</h3>
                  <p className="text-white/75">
                    Данный фанатский справочник предоставляется на условиях «как есть» (as is) исключительно в
                    информационных и развлекательных целях без каких-либо гарантий. Координаты меток, описания и советы
                    по главам могут уточняться по мере выхода патчей игры.
                  </p>
                </div>

                <div className="rounded-2xl bg-card border border-white/10 p-3.5 space-y-1.5">
                  <h3 className="text-sm font-bold text-white">2. Интеллектуальная собственность</h3>
                  <p className="text-white/75">
                    Grand Theft Auto, GTA VI, Leonida, Vice City и связанные с ними названия принадлежат Take-Two
                    Interactive Software, Inc. и Rockstar Games. Проект является независимым неофициальным фанатским
                    ресурсом и не претендует на права на игровую собственность.
                  </p>
                </div>

                <div className="rounded-2xl bg-card border border-white/10 p-3.5 space-y-1.5">
                  <h3 className="text-sm font-bold text-white">3. Использование и облачная синхронизация</h3>
                  <p className="text-white/75">
                    Запрещается создавать искусственную нагрузку на API синхронизации или использовать его не по
                    назначению. Храните код синхронизации в секрете, если не хотите, чтобы посторонние изменили ваш
                    прогресс; администрация не несёт ответственности за случайную потерю локальных или облачных данных.
                  </p>
                </div>

                <div className="rounded-2xl bg-card border border-white/10 p-3.5 space-y-1.5">
                  <h3 className="text-sm font-bold text-white">4. Внешние ссылки</h3>
                  <p className="text-white/75">
                    Некоторые карточки и подписи содержат ссылки на сторонние ресурсы (видео-гайды, картографические
                    источники). Мы не контролируем содержимое и политику конфиденциальности внешних сайтов.
                  </p>
                </div>
              </>
            )
          )}
        </div>
      </div>
    </div>
  )
})

export default LegalModal
