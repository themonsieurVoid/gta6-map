import { memo } from 'react'
import { useLang } from '../i18n'

interface Props {
  open: boolean
  isIos: boolean
  onClose: () => void
}

const InstallAppModal = memo(function InstallAppModal({ open, isIos, onClose }: Props) {
  const { t } = useLang()

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-[1060] flex items-end md:items-center md:justify-center"
      role="dialog"
      aria-label={t.installModalTitle}
    >
      <div className="absolute inset-0 bg-black/65" onClick={onClose} />
      <div className="relative w-full md:w-[400px] bg-[#1A1525]/98 rounded-t-3xl md:rounded-3xl border border-white/10 shadow-2xl shadow-black pb-[env(safe-area-inset-bottom)]">
        <div className="md:hidden mx-auto mt-2 h-1 w-9 rounded-full bg-white/20" />

        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-accent text-white text-xs font-extrabold tracking-wider flex items-center justify-center shrink-0">
              VI
            </span>
            <h2 className="text-base font-bold text-white leading-tight">{t.installModalTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-8 h-8 rounded-full bg-card text-white/80 hover:text-white hover:bg-accent/30 flex items-center justify-center transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="px-5 pb-5 pt-1 space-y-3">
          {isIos ? (
            <>
              <p className="text-xs text-white/70 leading-relaxed">{t.installIosIntro}</p>
              <ol className="space-y-2 text-[13px] text-white/90">
                <li className="flex items-center gap-2.5 rounded-xl bg-card border border-white/10 px-3 py-2.5">
                  <span className="w-6 h-6 rounded-full bg-accent/20 text-accent text-xs font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span className="flex-1">{t.installIosStep1}</span>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-accent shrink-0"
                    aria-hidden="true"
                  >
                    <path d="M12 3v12" />
                    <path d="m8 7 4-4 4 4" />
                    <path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
                  </svg>
                </li>
                <li className="flex items-center gap-2.5 rounded-xl bg-card border border-white/10 px-3 py-2.5">
                  <span className="w-6 h-6 rounded-full bg-accent/20 text-accent text-xs font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span className="flex-1">{t.installIosStep2}</span>
                  <span className="w-5 h-5 rounded-md border border-white/30 text-white/80 text-xs font-bold flex items-center justify-center shrink-0">
                    +
                  </span>
                </li>
                <li className="flex items-center gap-2.5 rounded-xl bg-card border border-white/10 px-3 py-2.5">
                  <span className="w-6 h-6 rounded-full bg-accent/20 text-accent text-xs font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <span className="flex-1">{t.installIosStep3}</span>
                </li>
              </ol>
            </>
          ) : (
            <>
              <p className="text-xs text-white/70 leading-relaxed">{t.installOtherIntro}</p>
              <div className="rounded-xl bg-card border border-white/10 px-3.5 py-3 text-[13px] text-white/85 leading-snug">
                {t.installOtherHint}
              </div>
            </>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full h-10 rounded-xl bg-accent hover:brightness-110 text-sm font-semibold text-white transition-all"
          >
            {t.installGotIt}
          </button>
        </div>
      </div>
    </div>
  )
})

export default InstallAppModal
