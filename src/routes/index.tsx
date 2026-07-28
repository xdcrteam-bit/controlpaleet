import { createFileRoute } from '@tanstack/react-router'
import {
  Archive,
  ArrowUpRight,
  Check,
  Database,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { type FormEvent, useEffect, useMemo, useState } from 'react'

type RecordItem = {
  id: number
  title: string
  category: string
  status: string
  notes: string
  createdAt: string
  updatedAt: string
}

type RecordForm = Pick<RecordItem, 'title' | 'category' | 'status' | 'notes'>

const emptyForm: RecordForm = {
  title: '',
  category: 'General',
  status: 'Active',
  notes: '',
}

export const Route = createFileRoute('/')({
  component: Home,
})

function Home() {
  const [records, setRecords] = useState<RecordItem[]>([])
  const [form, setForm] = useState<RecordForm>(emptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const loadRecords = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/records')
      if (!response.ok) throw new Error('Could not load records.')
      setRecords((await response.json()) as RecordItem[])
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadRecords()
  }, [])

  const filteredRecords = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return records

    return records.filter((record) =>
      [record.title, record.category, record.status, record.notes]
        .join(' ')
        .toLowerCase()
        .includes(term),
    )
  }, [query, records])

  const activeCount = records.filter((record) => record.status === 'Active').length
  const categories = new Set(records.map((record) => record.category)).size

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
  }

  const submitRecord = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaving(true)
    setMessage('')

    try {
      const response = await fetch('/api/records', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, id: editingId }),
      })
      const payload = (await response.json()) as RecordItem | { error: string }

      if (!response.ok) {
        throw new Error('error' in payload ? payload.error : 'Could not save record.')
      }

      setRecords((current) => {
        const record = payload as RecordItem
        return editingId
          ? current.map((item) => (item.id === record.id ? record : item))
          : [record, ...current]
      })
      setMessage(editingId ? 'Record updated.' : 'Record added.')
      resetForm()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Something went wrong.')
    } finally {
      setSaving(false)
    }
  }

  const editRecord = (record: RecordItem) => {
    setEditingId(record.id)
    setForm({
      title: record.title,
      category: record.category,
      status: record.status,
      notes: record.notes,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const deleteRecord = async (id: number) => {
    if (!window.confirm('Delete this record permanently?')) return

    try {
      const response = await fetch(`/api/records?id=${id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Could not delete record.')
      setRecords((current) => current.filter((record) => record.id !== id))
      if (editingId === id) resetForm()
      setMessage('Record deleted.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Something went wrong.')
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Pocket Table home">
          <span className="brand-mark"><Database size={18} strokeWidth={2.4} /></span>
          <span>Pocket Table</span>
        </a>
        <div className="topbar-note"><span className="live-dot" /> Saved on Netlify</div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow"><Sparkles size={14} /> Your useful little database</p>
          <h1>Keep the details.<br /><em>Skip the spreadsheet.</em></h1>
          <p className="lede">A clean, free place to collect contacts, ideas, inventory, or anything else you need to remember.</p>
          <div className="hero-stats" aria-label="Database summary">
            <div><strong>{records.length}</strong><span>Total records</span></div>
            <div><strong>{activeCount}</strong><span>Active items</span></div>
            <div><strong>{categories}</strong><span>Categories</span></div>
          </div>
        </div>

        <form className="record-form" onSubmit={submitRecord}>
          <div className="form-heading">
            <div>
              <span className="form-kicker">{editingId ? 'Editing record' : 'Quick entry'}</span>
              <h2>{editingId ? 'Update the details' : 'Add something new'}</h2>
            </div>
            {editingId && <button className="icon-button" type="button" onClick={resetForm} aria-label="Cancel editing"><X size={18} /></button>}
          </div>

          <label>
            <span>Title</span>
            <input required maxLength={120} placeholder="e.g. Birch Street supplier" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
          </label>
          <div className="form-row">
            <label>
              <span>Category</span>
              <input maxLength={60} placeholder="General" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} />
            </label>
            <label>
              <span>Status</span>
              <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                <option>Active</option>
                <option>Pending</option>
                <option>Archived</option>
              </select>
            </label>
          </div>
          <label>
            <span>Notes</span>
            <textarea maxLength={1000} rows={3} placeholder="Add context, phone numbers, quantities…" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
          </label>
          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? <LoaderCircle className="spin" size={18} /> : editingId ? <Check size={18} /> : <Plus size={18} />}
            {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add to database'}
          </button>
          {message && <p className="form-message" role="status">{message}</p>}
        </form>
      </section>

      <section className="records-section">
        <div className="section-heading">
          <div>
            <p className="section-index">01 / YOUR DATA</p>
            <h2>Everything in one place</h2>
          </div>
          <label className="search-box">
            <Search size={18} />
            <input aria-label="Search records" placeholder="Search anything" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
        </div>

        <div className="table-wrap">
          {loading ? (
            <div className="empty-state"><LoaderCircle className="spin" size={24} /><p>Opening your database…</p></div>
          ) : filteredRecords.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon"><Archive size={24} /></span>
              <h3>{records.length ? 'No matching records' : 'Your database is ready'}</h3>
              <p>{records.length ? 'Try a different search.' : 'Add your first item using the form above.'}</p>
            </div>
          ) : (
            <div className="records-table" role="table" aria-label="Saved records">
              <div className="table-row table-header" role="row">
                <span>Record</span><span>Category</span><span>Status</span><span>Updated</span><span className="sr-only">Actions</span>
              </div>
              {filteredRecords.map((record) => (
                <article className="table-row" role="row" key={record.id}>
                  <div className="record-title"><span className="record-id">#{String(record.id).padStart(3, '0')}</span><div><strong>{record.title}</strong><p>{record.notes || 'No notes added'}</p></div></div>
                  <span className="category-cell">{record.category}</span>
                  <span><span className={`status status-${record.status.toLowerCase()}`}>{record.status}</span></span>
                  <time dateTime={record.updatedAt}>{new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(record.updatedAt))}</time>
                  <div className="row-actions">
                    <button type="button" onClick={() => editRecord(record)} aria-label={`Edit ${record.title}`}><Pencil size={16} /></button>
                    <button type="button" onClick={() => void deleteRecord(record.id)} aria-label={`Delete ${record.title}`}><Trash2 size={16} /></button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <footer>
        <div><span className="brand-mark"><Database size={16} /></span><strong>Pocket Table</strong></div>
        <p>Your data stays available across visits.</p>
        <a href="#top">Back to top <ArrowUpRight size={14} /></a>
      </footer>
    </main>
  )
}
