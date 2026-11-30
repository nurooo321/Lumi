import { useEffect, useState, type FormEvent } from 'react'
import type { Category } from '../../domain/types'
import { Button } from '../../components/ui/Button'
import { Field } from '../../components/ui/Field'
import { Modal } from '../../components/ui/Modal'
import { CATEGORY_COLORS, CATEGORY_ICON_MAP, CATEGORY_ICON_OPTIONS } from './icons'

export function CategoryFormModal({
  open,
  onClose,
  initial,
  onSubmit,
}: {
  open: boolean
  onClose: () => void
  initial?: Category | null
  onSubmit: (values: { name: string; color: string; icon: string }) => void
}) {
  const [name, setName] = useState('')
  const [color, setColor] = useState(CATEGORY_COLORS[0])
  const [icon, setIcon] = useState('sparkles')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setName(initial?.name ?? '')
    setColor(initial?.color ?? CATEGORY_COLORS[0])
    setIcon(initial?.icon ?? 'sparkles')
    setError('')
  }, [open, initial])

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) {
      setError('Kategori adı gerekli')
      return
    }
    onSubmit({ name: name.trim(), color, icon })
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Kategoriyi düzenle' : 'Yeni kategori'}>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field label="Ad" value={name} onChange={(e) => setName(e.target.value)} error={error} />
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Renk</p>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_COLORS.map((swatch) => (
              <button
                key={swatch}
                type="button"
                onClick={() => setColor(swatch)}
                className="h-8 w-8 rounded-full ring-offset-2 ring-offset-card"
                style={{
                  background: swatch,
                  boxShadow: color === swatch ? `0 0 0 2px ${swatch}` : undefined,
                }}
              />
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">İkon</p>
          <div className="grid grid-cols-8 gap-2">
            {CATEGORY_ICON_OPTIONS.map((key) => {
              const Icon = CATEGORY_ICON_MAP[key]
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setIcon(key)}
                  className={`grid h-9 w-9 place-items-center rounded-xl ${icon === key ? 'bg-blush' : 'bg-cream'}`}
                >
                  <Icon size={16} />
                </button>
              )
            })}
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Vazgeç
          </Button>
          <Button type="submit">Kaydet</Button>
        </div>
      </form>
    </Modal>
  )
}
