import { memo, useEffect, useState, type FormEvent } from 'react'
import { useLang } from '../i18n'

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'error'

interface Props {
  open: boolean
  syncCode: string | null
  syncStatus: SyncStatus
  foundCount: number
  onCreateCode: () => Promise<void>
  onSyncNow: () => Promise<void>
  onRestoreCode: (code: string) => Promise<{ ok: boolean; error?: 'not_found' | 'invalid' | 'network' }>
  onCopyCode: (code: string) => void
  onUnlinkCode: () => void
  onClose: () => void
}

const SyncModal = memo(function SyncModal({
  open,
  syncCode,
  syncStatus,
  foundCount,
  onCreateCode,
  onSyncNow,
  onRestoreCode,
  onCopyCode,
  onUnlinkCode,
  onClose,
}: Props) {
  const { t } = useLang()
  const [inputCode, setInputCode] = useState('')
  const [creating, setCreating] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [restoring, setRestoring] = useState(false)
  const [copied, setCopied] = useState(false)
  const [createErr, setCreateErr] = useState<string | null>(null)
  const [restoreErr, setRestoreErr] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setCreateErr(null)
      setRestoreErr(null)
      setCopied(false)
    }
  }, [open])

  if (!open) return null

  const isBusySync = refreshing || syncStatus === 'syncing'

  const handleCreate = async () => {
    setCreateErr(null)
    setCreating(true)
    try {
      await onCreateCode()
    } catch {
      setCreateErr(t.syncErrNetwork)
    } finally {
      setCreating(false)
    }
  }

  const handleCopy = () => {
    if (!syncCode) return
    onCopyCode(syncCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  const handleSyncNow = async () => {
    if (isBusySync) return
    setRefreshing(true)
    try {
      await onSyncNow()
    } finally {
      setRefreshing(false)
    }
  }

  const handleRestore = async (e: FormEvent) => {
    e.preventDefault()
    setRestoreErr(null)
    const cleaned = inputCode.trim().toUpperCase()
    if (!/^[A-Z0-9]{3}-?[A-Z0-9]{3}$/.test(cleaned)) {
      setRestoreErr(t.syncErrInvalidCode)
      return
    }
    setRestoring(true)
    try {
      const res = await onRestoreCode(cleaned)
      if (!res.ok) {
        if (res.error === 'not_found') setRestoreErr(t.syncErrNotFound)
        else if (res.error === 'invalid') setRestoreErr(t.syncErrInvalidCode)
        else setRestoreErr(t.syncErrNetwork)
      } else {
        setInputCode('')
      }
    } finally {
      setRestoring(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[1050] flex items-end md:items-center md:justify-center"
      role="dialog"
      aria-label={t.syncModalTitle}
    >
      <div className="absolute inset-0 bg-black/65" onClick={onClose} />
      <div className="relative w-full md:w-[450px] max-h-[86vh] flex flex-col bg-[#1A1525]/98 rounded-t-3xl md:rounded-3xl border border-white/10 shadow-2xl shadow-black pb-[env(safe-area-inset-bottom)]">
        <div className="md:hidden mx-auto mt-2 h-1 w-9 rounded-full bg-white/20" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-3.5 pb-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-accent/15 border border-accent/45 text-accent flex items-center justify-center shrink-0">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
              </svg>
            </span>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-white leading-tight truncate">{t.syncModalTitle}</h2>
              <p className="text-xs text-white/50 truncate mt-0.5">{t.syncModalSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-8 h-8 rounded-full bg-card text-white/80 hover:text-white hover:bg-accent/30 flex items-center justify-center shrink-0 transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="overflow-y-auto no-scrollbar px-5 pb-5 pt-1 space-y-3.5">
          {/* Block 1: This Device */}
          <div className="rounded-2xl bg-card border border-white/10 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[11px] font-extrabold tracking-widest uppercase text-accent">
                {t.syncThisDeviceHeading}
              </div>
              <span className="text-[11px] text-white/50 tabular-nums">
                {t.foundPrefix}: <b className="text-white/85">{foundCount}</b>
              </span>
            </div>

            {!syncCode ? (
              <>
                <p className="text-xs text-white/70 leading-relaxed">{t.syncThisDeviceDesc}</p>
                {createErr && <p className="text-xs text-red-400">{createErr}</p>}
                <button
                  type="button"
                  disabled={creating}
                  onClick={handleCreate}
                  className="w-full h-10 rounded-xl bg-accent hover:brightness-110 disabled:opacity-60 text-sm font-semibold text-white transition-all"
                >
                  {creating ? t.syncCreatingBtn : t.syncCreateBtn}
                </button>
              </>
            ) : (
              <>
                <div className="text-xs text-white/55">{t.syncCodeLabel}</div>
                <div className="h-12 px-3.5 rounded-xl bg-[#1A1525] border border-accent/55 flex items-center justify-center font-mono text-2xl font-extrabold tracking-[0.18em] text-white select-all">
                  {syncCode}
                </div>

                {/* Action buttons: Copy | Sync Now | Unlink */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="h-10 px-3.5 rounded-xl bg-accent hover:brightness-110 text-xs font-bold text-white whitespace-nowrap transition-all shrink-0"
                  >
                    {copied ? t.syncCopiedBtn : t.syncCopyBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleSyncNow()}
                    disabled={isBusySync}
                    className="flex-1 h-10 px-3 rounded-xl bg-[#1A1525] border border-white/15 hover:border-accent/65 disabled:opacity-60 text-xs font-semibold text-white flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={isBusySync ? 'animate-spin text-accent' : 'text-accent'}
                      aria-hidden="true"
                    >
                      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                      <path d="M3 3v5h5" />
                      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                      <path d="M16 16h5v5" />
                    </svg>
                    <span>{isBusySync ? t.syncingNowBtn : t.syncNowBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onUnlinkCode}
                    className="h-10 px-3 rounded-xl bg-[#1A1525] border border-white/10 hover:border-red-400/50 text-xs font-semibold text-white/60 hover:text-red-400 whitespace-nowrap transition-colors shrink-0"
                  >
                    {t.syncUnlinkBtn}
                  </button>
                </div>

                {/* Live status */}
                <div className="flex items-center gap-1.5 text-xs">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      isBusySync
                        ? 'bg-amber-400'
                        : syncStatus === 'error'
                          ? 'bg-red-400'
                          : 'bg-emerald-400'
                    }`}
                  />
                  <span
                    className={
                      syncStatus === 'error'
                        ? 'text-red-400 font-medium'
                        : isBusySync
                          ? 'text-amber-300 font-medium'
                          : 'text-emerald-400 font-medium'
                    }
                  >
                    {isBusySync
                      ? t.syncStatusSyncing
                      : syncStatus === 'error'
                        ? t.syncStatusError
                        : t.syncStatusUpToDate}
                  </span>
                </div>

                <p className="text-[11px] text-white/50 leading-snug">{t.syncAutoHint}</p>
              </>
            )}
          </div>

          {/* Block 2: Restore from Another Device */}
          <form onSubmit={handleRestore} className="rounded-2xl bg-card border border-white/10 p-4 space-y-2.5">
            <div className="text-[11px] font-extrabold tracking-widest uppercase text-accent">
              {t.syncRestoreHeading}
            </div>
            <p className="text-xs text-white/70 leading-relaxed">{t.syncRestoreDesc}</p>
            <div className="flex gap-2">
              <input
                type="text"
                value={inputCode}
                onChange={(e) => {
                  setInputCode(e.target.value.toUpperCase())
                  if (restoreErr) setRestoreErr(null)
                }}
                maxLength={7}
                autoCapitalize="characters"
                spellCheck={false}
                placeholder={t.syncCodePlaceholder}
                className="flex-1 min-w-0 h-10 px-3 rounded-xl bg-[#1A1525] border border-white/15 focus:border-accent outline-none font-mono text-sm tracking-widest uppercase text-white placeholder:text-white/35 placeholder:tracking-normal placeholder:font-sans"
              />
              <button
                type="submit"
                disabled={restoring || !inputCode.trim()}
                className="px-4 h-10 rounded-xl bg-accent hover:brightness-110 disabled:opacity-50 text-sm font-semibold text-white whitespace-nowrap transition-all shrink-0"
              >
                {restoring ? t.syncRestoringBtn : t.syncRestoreBtn}
              </button>
            </div>
            {restoreErr && <p className="text-xs text-red-400">{restoreErr}</p>}
          </form>
        </div>
      </div>
    </div>
  )
})

export default SyncModal
