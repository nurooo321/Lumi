import { useMemo, useState } from 'react'
import { BookOpen, Check, ChevronLeft, ChevronRight, Minus, Pencil, Plus, Trash2 } from 'lucide-react'
import { differenceInCalendarDays, format, parseISO } from 'date-fns'
import { tr } from 'date-fns/locale'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { BookFormModal } from '../features/books/BookFormModal'
import { useBooks } from '../features/books/useBooks'
import type { Book } from '../lib/booksService'
import { cn } from '../lib/cn'
import { formatPrettyDate, todayIso } from '../lib/dates'

const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara']

export function BooksPage() {
  const {
    books,
    loading,
    loadError,
    actionError,
    addBook,
    editBook,
    removeBook,
    monthlyGoal,
    setMonthlyGoal,
  } = useBooks()
  const [year, setYear] = useState(() => new Date().getFullYear())
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Book | null>(null)

  const reading = books
    .filter((book) => !book.finishedOn)
    .sort((a, b) => (b.startedOn || b.createdAt).localeCompare(a.startedOn || a.createdAt))

  const finishedThisYear = useMemo(
    () =>
      books
        .filter((book) => book.finishedOn && Number(book.finishedOn.slice(0, 4)) === year)
        .sort((a, b) => b.finishedOn.localeCompare(a.finishedOn)),
    [books, year],
  )

  const perMonth = useMemo(() => {
    const counts = Array.from({ length: 12 }, () => 0)
    for (const book of finishedThisYear) counts[Number(book.finishedOn.slice(5, 7)) - 1] += 1
    return counts
  }, [finishedThisYear])

  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth()

  const listed =
    selectedMonth === null
      ? finishedThisYear
      : finishedThisYear.filter((book) => Number(book.finishedOn.slice(5, 7)) - 1 === selectedMonth)

  function changeYear(delta: number) {
    setYear((value) => value + delta)
    setSelectedMonth(null)
  }

  function openNew() {
    setEditing(null)
    setFormOpen(true)
  }

  function openEdit(book: Book) {
    setEditing(book)
    setFormOpen(true)
  }

  function confirmDelete(book: Book) {
    if (window.confirm(`“${book.title}” kitaplığından silinsin mi?`)) void removeBook(book.id)
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Okuduğun her sayfa</p>
          <h1 className="font-display text-3xl font-bold text-ink">Kitaplığım</h1>
        </div>
        <Button onClick={openNew} disabled={Boolean(loadError)}>
          <Plus size={16} />
          Kitap ekle
        </Button>
      </header>

      {loadError ? (
        <p className="rounded-2xl bg-blush/40 px-4 py-3 text-sm text-ink">
          Kitaplık yüklenemedi. Supabase’de <span className="font-semibold">supabase/books.sql</span> dosyasını
          çalıştırıp sayfayı yenile. Diğer verilerin duruyor.
        </p>
      ) : null}

      {actionError ? (
        <p className="rounded-2xl bg-danger px-4 py-3 text-sm text-ink">{actionError}</p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Şu an okunanlar */}
        <Card className="lg:col-span-7">
          <div className="mb-4">
            <h2 className="font-display text-xl font-semibold text-ink">Şu an okuduklarım</h2>
            <p className="text-xs text-muted">Bitirince “Bitirdim”e bas</p>
          </div>

          {loading ? (
            <p className="py-6 text-center text-sm text-muted">Yükleniyor...</p>
          ) : reading.length ? (
            <div className="space-y-3">
              {reading.map((book) => {
                const daysReading = book.startedOn
                  ? differenceInCalendarDays(parseISO(todayIso()), parseISO(book.startedOn)) + 1
                  : null

                return (
                  <div key={book.id} className="flex items-center gap-4 rounded-3xl bg-blush/25 p-4 sm:p-5">
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-blush/60 text-ink">
                      <BookOpen size={26} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-base font-semibold text-ink sm:text-lg">{book.title}</p>
                      <p className="mt-0.5 text-xs text-muted sm:text-sm">
                        {book.startedOn ? `${formatPrettyDate(book.startedOn)} başladın` : 'Başlangıç tarihi yok'}
                        {daysReading ? ` · ${daysReading}. gün` : ''}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <Button
                          className="px-3.5 py-1.5 text-xs"
                          onClick={() => void editBook(book.id, { ...book, finishedOn: todayIso() })}
                        >
                          <Check size={14} />
                          Bitirdim
                        </Button>
                        <button
                          type="button"
                          onClick={() => openEdit(book)}
                          aria-label="Düzenle"
                          className="rounded-full p-2 text-muted hover:bg-cream-deep"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => confirmDelete(book)}
                          aria-label="Sil"
                          className="rounded-full p-2 text-muted hover:bg-cream-deep"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <EmptyState
              title="Şu an okunan kitap yok"
              hint="Yeni bir kitaba başladığında ekleyebilirsin."
              action={
                <Button variant="soft" onClick={openNew} disabled={Boolean(loadError)}>
                  Kitap ekle
                </Button>
              }
            />
          )}
        </Card>

        {/* Bitirilen kitaplar */}
        <Card className="lg:col-span-5">
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">
                {selectedMonth === null
                  ? `${year} yılında bitirdiklerin`
                  : `${format(new Date(year, selectedMonth, 1), 'LLLL yyyy', { locale: tr })}`}
              </h2>
              <p className="text-xs text-muted">
                {selectedMonth === null ? 'Alttaki çizelgede bir aya tıklayıp sadece o ayı görebilirsin' : `${listed.length} kitap`}
              </p>
            </div>
            {selectedMonth !== null ? (
              <button
                type="button"
                onClick={() => setSelectedMonth(null)}
                className="shrink-0 rounded-full px-3 py-1 text-xs font-semibold text-muted transition hover:bg-cream-deep"
              >
                Tüm yıl
              </button>
            ) : null}
          </div>

          {loading ? null : listed.length ? (
            <div className="max-h-96 divide-y divide-line/60 overflow-y-auto">
              {listed.map((book) => (
                <BookRow key={book.id} book={book} onEdit={() => openEdit(book)} onDelete={() => confirmDelete(book)} />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Bu dönemde bitmiş kitap yok"
              hint="Bitirdiğin bir kitabı ekleyince burada görünür."
            />
          )}
        </Card>
      </div>

      {/* Aylık çizelge */}
      <Card>
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">Aylık okuma</h2>
            <p className="text-xs text-muted">
              {year} yılında {finishedThisYear.length} kitap bitirdin
              {year === currentYear ? ` · bu ay ${perMonth[currentMonth]}/${monthlyGoal}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Aylık hedef */}
            <div className="flex items-center gap-1 rounded-full bg-cream px-1 py-0.5 ring-1 ring-line">
              <button
                type="button"
                onClick={() => setMonthlyGoal(monthlyGoal - 1)}
                disabled={monthlyGoal <= 1}
                aria-label="Hedefi azalt"
                className="grid h-7 w-7 place-items-center rounded-full text-muted transition hover:bg-cream-deep disabled:opacity-40"
              >
                <Minus size={14} />
              </button>
              <span className="px-1 text-xs font-semibold text-ink">
                Hedef: ayda {monthlyGoal} kitap
              </span>
              <button
                type="button"
                onClick={() => setMonthlyGoal(monthlyGoal + 1)}
                disabled={monthlyGoal >= 50}
                aria-label="Hedefi artır"
                className="grid h-7 w-7 place-items-center rounded-full text-muted transition hover:bg-cream-deep disabled:opacity-40"
              >
                <Plus size={14} />
              </button>
            </div>

            {/* Yıl */}
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => changeYear(-1)}
                aria-label="Önceki yıl"
                className="rounded-full p-1.5 text-muted transition hover:bg-cream-deep"
              >
                <ChevronLeft size={17} />
              </button>
              <span className="min-w-12 text-center font-display text-sm font-semibold text-ink">{year}</span>
              <button
                type="button"
                onClick={() => changeYear(1)}
                aria-label="Sonraki yıl"
                className="rounded-full p-1.5 text-muted transition hover:bg-cream-deep"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-12 items-end gap-1 sm:gap-2">
          {perMonth.map((count, index) => {
            const active = selectedMonth === index
            const isNow = year === currentYear && index === currentMonth
            const reached = count >= monthlyGoal
            const fill = Math.min(1, count / monthlyGoal)

            return (
              <button
                key={MONTHS[index]}
                type="button"
                onClick={() => setSelectedMonth(active ? null : index)}
                title={`${MONTHS[index]}: ${count}/${monthlyGoal} kitap${reached ? ' · hedef tamam' : ''}`}
                className="group flex flex-col items-center gap-1"
              >
                <span
                  className={cn(
                    'h-4 text-[10px] font-semibold sm:text-[11px]',
                    reached ? 'text-accent' : 'text-muted',
                  )}
                >
                  {count ? `${count}/${monthlyGoal}` : ''}
                </span>
                <span
                  className={cn(
                    'flex h-32 w-full items-end overflow-hidden rounded-xl bg-cream/80 ring-1 sm:h-40',
                    active ? 'ring-accent' : 'ring-transparent',
                  )}
                >
                  <span
                    className={cn(
                      'w-full rounded-xl transition-all',
                      reached ? 'bg-accent' : 'bg-rose/35 group-hover:bg-rose/50',
                    )}
                    style={{ height: `${fill * 100}%` }}
                  />
                </span>
                <span
                  className={cn(
                    'text-[10px] font-semibold sm:text-xs',
                    active ? 'text-accent' : isNow ? 'text-ink' : 'text-muted',
                  )}
                >
                  {MONTHS[index]}
                </span>
              </button>
            )
          })}
        </div>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose/35" />
            Hedefe doğru
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-accent" />
            Hedef tamamlandı
          </span>
        </div>
      </Card>

      <BookFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
        initial={editing}
        onSubmit={(values) => {
          if (editing) void editBook(editing.id, values)
          else void addBook(values)
        }}
      />
    </div>
  )
}

function BookRow({ book, onEdit, onDelete }: { book: Book; onEdit: () => void; onDelete: () => void }) {
  const days =
    book.startedOn && book.finishedOn
      ? differenceInCalendarDays(parseISO(book.finishedOn), parseISO(book.startedOn)) + 1
      : null

  return (
    <div className="group flex items-start gap-3 px-1 py-2.5">
      <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-mint/60 text-ink">
        <BookOpen size={17} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">{book.title}</p>
        <p className="text-xs text-muted">
          {book.startedOn ? `${formatPrettyDate(book.startedOn)} → ` : ''}
          {formatPrettyDate(book.finishedOn)}
          {days ? ` · ${days} günde` : ''}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
        <button type="button" onClick={onEdit} aria-label="Düzenle" className="rounded-full p-1.5 text-muted hover:bg-cream-deep">
          <Pencil size={14} />
        </button>
        <button type="button" onClick={onDelete} aria-label="Sil" className="rounded-full p-1.5 text-muted hover:bg-cream-deep">
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  )
}
