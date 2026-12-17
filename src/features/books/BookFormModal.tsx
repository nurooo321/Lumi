import { useEffect, useState, type FormEvent } from 'react'
import { Button } from '../../components/ui/Button'
import { Field } from '../../components/ui/Field'
import { Modal } from '../../components/ui/Modal'
import type { Book, BookInput } from '../../lib/booksService'
import { todayIso } from '../../lib/dates'

export function BookFormModal({
  open,
  onClose,
  initial,
  onSubmit,
}: {
  open: boolean
  onClose: () => void
  initial?: Book | null
  onSubmit: (values: BookInput) => void
}) {
  const [title, setTitle] = useState('')
  const [startedOn, setStartedOn] = useState('')
  const [finishedOn, setFinishedOn] = useState('')
  const [errors, setErrors] = useState<{ title?: string; finishedOn?: string }>({})

  useEffect(() => {
    if (!open) return
    setTitle(initial?.title ?? '')
    setStartedOn(initial ? initial.startedOn : todayIso())
    setFinishedOn(initial?.finishedOn ?? '')
    setErrors({})
  }, [open, initial])

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const next: { title?: string; finishedOn?: string } = {}
    if (!title.trim()) next.title = 'Kitabın adını yaz'
    if (startedOn && finishedOn && finishedOn < startedOn) {
      next.finishedOn = 'Bitirme tarihi başlangıçtan önce olamaz'
    }
    setErrors(next)
    if (Object.keys(next).length) return

    onSubmit({ title: title.trim(), startedOn, finishedOn })
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Kitabı düzenle' : 'Kitap ekle'}>
      <form className="space-y-3" onSubmit={handleSubmit}>
        <Field
          label="Kitabın adı"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          error={errors.title}
          placeholder="Örneğin: Küçük Prens"
          autoFocus
        />
        <div className="grid grid-cols-2 gap-3">
          <Field
            label="Başlangıç"
            type="date"
            value={startedOn}
            onChange={(e) => setStartedOn(e.target.value)}
          />
          <Field
            label="Bitirme"
            type="date"
            value={finishedOn}
            onChange={(e) => setFinishedOn(e.target.value)}
            error={errors.finishedOn}
          />
        </div>
        <p className="text-xs text-muted">
          Hâlâ okuyorsan bitirme tarihini boş bırak. Bitirince “Bitirdim” butonuna basman yeter.
        </p>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Vazgeç
          </Button>
          <Button type="submit">Kaydet</Button>
        </div>
      </form>
    </Modal>
  )
}
