import { useEffect, useState, type FormEvent } from 'react'
import type { Category, Note } from '../../domain/types'
import { isValidOptionalUrl } from '../../lib/url'
import { Button } from '../../components/ui/Button'
import { Field, SelectField, TextAreaField } from '../../components/ui/Field'
import { Modal } from '../../components/ui/Modal'

export function NoteFormModal({
  open,
  onClose,
  categories,
  initial,
  onSubmit,
}: {
  open: boolean
  onClose: () => void
  categories: Category[]
  initial?: Note | null
  onSubmit: (values: { title: string; body: string; categoryId: string | null; url: string }) => void
}) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [url, setUrl] = useState('')
  const [errors, setErrors] = useState<{ title?: string; url?: string }>({})

  useEffect(() => {
    if (!open) return
    setTitle(initial?.title ?? '')
    setBody(initial?.body ?? '')
    setCategoryId(initial?.categoryId ?? '')
    setUrl(initial?.url ?? '')
    setErrors({})
  }, [open, initial])

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const next: { title?: string; url?: string } = {}
    if (!title.trim()) next.title = 'Başlık gerekli'
    if (!isValidOptionalUrl(url)) next.url = 'Geçerli bir http(s) bağlantısı gir'
    setErrors(next)
    if (Object.keys(next).length) return
    onSubmit({
      title: title.trim(),
      body: body.trim(),
      categoryId: categoryId || null,
      url: url.trim(),
    })
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Notu düzenle' : 'Yeni not'}>
      <form className="space-y-3" onSubmit={handleSubmit}>
        <Field label="Başlık" value={title} onChange={(e) => setTitle(e.target.value)} error={errors.title} />
        <TextAreaField label="İçerik" value={body} onChange={(e) => setBody(e.target.value)} className="min-h-36" />
        <SelectField label="Kategori" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">Kategori yok</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </SelectField>
        <Field
          label="Bağlantı (isteğe bağlı)"
          value={url}
          placeholder="https://"
          onChange={(e) => setUrl(e.target.value)}
          error={errors.url}
        />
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
