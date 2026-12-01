import { useEffect, useState, type FormEvent } from 'react'
import type { Category, Task } from '../../domain/types'
import { todayIso } from '../../lib/dates'
import { isValidOptionalUrl } from '../../lib/url'
import { Button } from '../../components/ui/Button'
import { Field, SelectField, TextAreaField } from '../../components/ui/Field'
import { Modal } from '../../components/ui/Modal'

interface TaskFormModalProps {
  open: boolean
  onClose: () => void
  categories: Category[]
  initial?: Partial<Task> | null
  onSubmit: (values: {
    title: string
    description: string
    dueDate: string
    dueTime: string
    categoryId: string
    url: string
  }) => void
}

export function TaskFormModal({ open, onClose, categories, initial, onSubmit }: TaskFormModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [dueDate, setDueDate] = useState(todayIso())
  const [dueTime, setDueTime] = useState('')
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '')
  const [url, setUrl] = useState('')
  const [errors, setErrors] = useState<{ title?: string; url?: string }>({})

  useEffect(() => {
    if (!open) return
    setTitle(initial?.title ?? '')
    setDescription(initial?.description ?? '')
    setDueDate(initial?.dueDate ?? todayIso())
    setDueTime(initial?.dueTime ?? '')
    setCategoryId(initial?.categoryId ?? categories[0]?.id ?? '')
    setUrl(initial?.url ?? '')
    setErrors({})
  }, [open, initial, categories])

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const next: { title?: string; url?: string } = {}
    if (!title.trim()) next.title = 'Başlık gerekli'
    if (!isValidOptionalUrl(url)) next.url = 'Geçerli bir http(s) bağlantısı gir'
    setErrors(next)
    if (Object.keys(next).length) return
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      dueDate,
      dueTime,
      categoryId,
      url: url.trim(),
    })
    onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={initial?.id ? 'Görevi düzenle' : 'Yeni görev'}>
      <form className="space-y-3" onSubmit={handleSubmit}>
        <Field label="Başlık" value={title} onChange={(e) => setTitle(e.target.value)} error={errors.title} />
        <TextAreaField
          label="Açıklama"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Tarih" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
          <Field label="Saat" type="time" value={dueTime} onChange={(e) => setDueTime(e.target.value)} />
        </div>
        <SelectField label="Kategori" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
        {categories
  .filter(
    (category, index, self) =>
      self.findIndex(
        (item) =>
          item.name.trim().toLocaleLowerCase('tr-TR') ===
          category.name.trim().toLocaleLowerCase('tr-TR')
      ) === index
  )
  .map((category) => (
    <option key={category.id} value={category.id}>
      {category.name}
    </option>
  ))}
        </SelectField>
        <Field
          label="Bağlantı (isteğe bağlı)"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://"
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
