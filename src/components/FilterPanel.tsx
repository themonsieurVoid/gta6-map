import { memo, useState } from 'react'
import { CATEGORIES, CUSTOM_CATEGORY, GROUPS } from '../data/categories'
import type { Category } from '../types'

interface Props {
  open: boolean
  onClose: () => void
  enabled: Set<string>
  counts: Record<string, number>
  onToggleCategory: (id: string) => void
  onToggleMany: (ids: string[], on: boolean) => void
  onShowAll: () => void
  onHideAll: () => void
  hideFound: boolean
  onToggleHideFound: () => void
  customCount: number
  onClearCustom: () => void
}

function Check({ state }: { state: 'on' | 'off' | 'mixed' }) {
  return (
    <span
      className={`w-5 h-5 rounded-md border-2 flex items-center justify-center text-[11px] font-black shrink-0 ${
        state === 'off' ? 'border-white/30' : 'border-accent bg-accent'
      }`}
    >
      {state === 'on' ? '✓' : state === 'mixed' ? '–' : ''}
    </span>
  )
}

function Dot({ cat }: { cat: Category }) {
  return (
    <span
      className="w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0"
      style={{ background: cat.color, boxShadow: `0 0 10px ${cat.color}80` }}
    >
      {cat.icon}
    </span>
  )
}

const FilterPanel = memo(function FilterPanel(p: Props) {
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set())

  if (!p.open) return null

  const toggleGroup = (id: string) =>
    setCollapsed((s) => {
      const n = new Set(s)
      n.has(id) ? n.delete(id) : n.add(id)
      return n
    })

  const Row = ({ cat }: { cat: Category }) => (
    <button
      onClick={() => p.onToggleCategory(cat.id)}
      className="w-full flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5 text-left"
    >
      <Dot cat={cat} />
      <span className="flex-1 text-sm">{cat.name}</span>
      <span className="text-xs text-white/50 tabular-nums">{p.counts[cat.id] ?? 0}</span>
      <Check state={p.enabled.has(cat.id) ? 'on' : 'off'} />
    </button>
  )

  const act = 'px-3 h-9 rounded-xl bg-card text-sm font-medium border border-white/10 hover:border-accent/60 active:bg-accent/30'

  const collapsibleGroups = GROUPS.filter((g) => g.id !== 'single')
  const allCollapsed = collapsibleGroups.every((g) => collapsed.has(g.id))

  return (
    <div className="fixed inset-0 z-[1000] flex items-end md:items-center md:justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={p.onClose} />
      <div className="relative w-full md:w-[460px] max-h-[85vh] flex flex-col bg-panel rounded-t-3xl md:rounded-3xl border border-white/10 shadow-2xl shadow-black pb-[env(safe-area-inset-bottom)]">
        <div className="md:hidden mx-auto mt-2 h-1.5 w-10 rounded-full bg-white/20" />
        <div className="flex items-center justify-between px-5 pt-4 pb-3">
          <h2 className="text-lg font-bold">Что показывать</h2>
          <button onClick={p.onClose} aria-label="Закрыть" className="w-9 h-9 rounded-full bg-card hover:bg-accent/30">✕</button>
        </div>

        <div className="flex flex-wrap gap-2 px-5 pb-3">
          <button className={act} onClick={p.onShowAll}>Показать всё</button>
          <button className={act} onClick={p.onHideAll}>Скрыть всё</button>
          <button className={`${act} ${p.hideFound ? '!bg-accent !border-accent' : ''}`} onClick={p.onToggleHideFound}>
            Скрыть найденные
          </button>
          <button
            className={act}
            onClick={() =>
              setCollapsed(allCollapsed ? new Set() : new Set(collapsibleGroups.map((g) => g.id)))
            }
          >
            {allCollapsed ? 'Развернуть группы' : 'Свернуть группы'}
          </button>
        </div>

        <div className="overflow-y-auto px-3 pb-4 space-y-3 no-scrollbar">
          {GROUPS.filter((g) => g.id !== 'single').map((g) => {
            const cats = CATEGORIES.filter((c) => c.group === g.id)
            const onCount = cats.filter((c) => p.enabled.has(c.id)).length
            const state = onCount === 0 ? 'off' : onCount === cats.length ? 'on' : 'mixed'
            const isCollapsed = collapsed.has(g.id)
            return (
              <div key={g.id} className="rounded-2xl bg-card/60 p-1.5">
                <div className="flex items-center gap-2 px-3 py-2">
                  <button onClick={() => toggleGroup(g.id)} className="flex-1 flex items-center gap-2 text-left">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: g.color }} />
                    <span className="font-semibold text-sm">{g.name}</span>
                    <span className="text-white/40 text-xs">{isCollapsed ? '▸' : '▾'}</span>
                  </button>
                  <button onClick={() => p.onToggleMany(cats.map((c) => c.id), state !== 'on')}>
                    <Check state={state} />
                  </button>
                </div>
                {!isCollapsed && cats.map((c) => <Row key={c.id} cat={c} />)}
              </div>
            )
          })}

          <div className="rounded-2xl bg-card/60 p-1.5">
            {CATEGORIES.filter((c) => c.group === 'single').map((c) => <Row key={c.id} cat={c} />)}
          </div>

          <div className="rounded-2xl bg-card/60 p-1.5">
            <div className="px-3 pt-2 pb-1 font-semibold text-sm">Мои метки</div>
            <Row cat={CUSTOM_CATEGORY} />
            {p.customCount > 0 && (
              <button onClick={p.onClearCustom} className="mx-3 mb-2 text-xs text-red-400 hover:underline">
                Удалить все мои метки ({p.customCount})
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
})

export default FilterPanel
