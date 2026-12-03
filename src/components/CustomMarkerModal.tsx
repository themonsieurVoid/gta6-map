import { memo, useEffect, useState, type FormEvent } from 'react'

export interface CustomMarkerDraft {
  title: string
  description: string
  image: string
}

interface Props {
  coords: [number, number] | null
  onSave: (draft: CustomMarkerDraft) => void
  onClose: () => void
}

const CustomMarkerModal = memo(function CustomMarkerModal({ coords, onSave, onClose }: Props) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [image, setImage] = useState('')
  const [previewErr, setPreviewErr] = useState(false)

  useEffect(() => {
    if (coords) {
      setTitle('')
      setDescription('')
      setImage('')
      setPreviewErr(false)
    }
  }, [coords])

  if (!coords) return null

  const trimmedImg = image.trim()
  const showPreview = /^https?:\/\/.+/i.test(trimmedImg) && !previewErr

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onSave({
      title: title.trim() || 'Моя метка',
      description: description.trim() || 'Пользовательская метка, сохранённая на вашем устройстве.',
      image: /^https?:\/\/.+/i.test(trimmedImg) ? trimmedImg : '',
    })
  }

  return (
    <div
      className="fixed inset-0 z-[1050] flex items-end md:items-center md:justify-center"
      role="dialog"
      aria-label="Добавить свою метку"
    >
      <div className="absolute inset-0 bg-black/65" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        className="relative w-full md:w-[420px] max-h-[86vh] flex flex-col bg-[#1A1525]/98 rounded-t-3xl md:rounded-3xl border border-white/10 shadow-2xl shadow-black pb-[env(safe-area-inset-bottom)]"
      >
        <div className="md:hidden mx-auto mt-2 h-1 w-9 rounded-full bg-white/20" />

        <div className="flex items-center justify-between px-5 pt-3.5 pb-2.5">
          <div>
            <h2 className="text-lg font-bold text-white leading-tight">Добавить свою метку</h2>
            <p className="text-xs text-white/50 font-mono mt-0.5">
              Координаты: {Math.round(coords[0])}, {Math.round(coords[1])}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="w-8 h-8 rounded-full bg-card text-white/80 hover:text-white hover:bg-accent/30 flex items-center justify-center transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="overflow-y-auto no-scrollbar px-5 pb-5 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-white/75 mb-1">Название</label>
            <input
              type="text"
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Например: Тайник у пирса"
              className="w-full h-10 px-3 rounded-xl bg-card border border-white/10 focus:border-accent outline-none text-sm text-white placeholder:text-white/35"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/75 mb-1">Описание (необязательно)</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Где лежит, код от двери или заметка..."
              className="w-full px-3 py-2 rounded-xl bg-card border border-white/10 focus:border-accent outline-none text-sm text-white placeholder:text-white/35 resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/75 mb-1">
              Ссылка на скриншот (необязательно)
            </label>
            <input
              type="url"
              value={image}
              onChange={(e) => {
                setImage(e.target.value)
                setPreviewErr(false)
              }}
              placeholder="https://example.com/screenshot.jpg"
              className="w-full h-10 px-3 rounded-xl bg-card border border-white/10 focus:border-accent outline-none text-sm text-white placeholder:text-white/35"
            />
            {showPreview && (
              <div className="mt-2 h-28 rounded-xl overflow-hidden border border-white/10 bg-card">
                <img
                  src={trimmedImg}
                  alt="Предпросмотр скриншота"
                  onError={() => setPreviewErr(true)}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-10 rounded-xl bg-card border border-white/10 hover:border-white/25 text-sm font-semibold text-white/80 hover:text-white transition-colors"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="flex-1 h-10 rounded-xl bg-accent hover:brightness-110 text-sm font-semibold text-white transition-all"
            >
              Сохранить метку
            </button>
          </div>
        </div>
      </form>
    </div>
  )
})

export default CustomMarkerModal
