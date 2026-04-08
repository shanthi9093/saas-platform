import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { contentApi } from '../../api/client'
import { Card, Button, Input, Textarea, Select, Toggle } from '../../components/ui'
import { Save, ArrowLeft, Loader } from 'lucide-react'

const DEFAULTS = { title: '', description: '', body: '', content_type: 'text', content_url: '', thumbnail_url: '', is_premium: false }

export default function ContentForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const [form, setForm] = useState(DEFAULTS)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(isEdit)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isEdit) return
    contentApi.get(id)
      .then(r => setForm({ ...DEFAULTS, ...r.data }))
      .catch(() => navigate('/creator/content'))
      .finally(() => setFetching(false))
  }, [id])

  const set = k => e => setForm(f => ({ ...f, [k]: typeof e === 'boolean' ? e : e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(''); setLoading(true)
    try {
      if (isEdit) await contentApi.update(id, form)
      else await contentApi.create(form)
      navigate('/creator/content')
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save content')
    }
    setLoading(false)
  }

  if (fetching) return <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}><Loader size={28} color="var(--accent)" style={{ animation: 'spin 1s linear infinite' }} /></div>

  return (
    <div style={{ animation: 'fadeIn 0.3s ease', maxWidth: 720 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
        <Button variant="ghost" size="sm" onClick={() => navigate('/creator/content')}>
          <ArrowLeft size={15} /> Back
        </Button>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800 }}>
            {isEdit ? 'Edit Post' : 'New Post'}
          </h1>
          <p style={{ color: 'var(--text-3)', fontSize: 13, marginTop: 2 }}>
            {isEdit ? 'Update your content' : 'Create content for your subscribers'}
          </p>
        </div>
      </div>

      {error && (
        <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 'var(--radius-sm)', padding: '10px 14px', color: 'var(--red)', fontSize: 13, marginBottom: 16 }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Card>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 14, marginBottom: 16, color: 'var(--text-2)' }}>CONTENT DETAILS</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Input label="Title *" value={form.title} onChange={set('title')} placeholder="Give your post a great title" required />
              <Textarea label="Description" value={form.description} onChange={set('description')} placeholder="Brief description of your content…" rows={2} />
              <Textarea label="Content Body" value={form.body} onChange={set('body')} placeholder="Write your full content here…" rows={8} />
            </div>
          </Card>

          <Card>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 14, marginBottom: 16, color: 'var(--text-2)' }}>MEDIA & TYPE</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <Select label="Content Type" value={form.content_type} onChange={set('content_type')}>
                <option value="text">Text Article</option>
                <option value="video">Video</option>
                <option value="file">File / Download</option>
              </Select>
              {form.content_type !== 'text' && (
                <Input label="Content URL" value={form.content_url} onChange={set('content_url')} placeholder="https://…" />
              )}
              <Input label="Thumbnail URL" value={form.thumbnail_url} onChange={set('thumbnail_url')} placeholder="https://… (optional)" />
            </div>
          </Card>

          <Card>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 14, marginBottom: 16, color: 'var(--text-2)' }}>ACCESS SETTINGS</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <Toggle
                checked={form.is_premium}
                onChange={v => setForm(f => ({ ...f, is_premium: v }))}
                label="Premium content (subscribers only)"
              />
              {isEdit && (
                <Toggle
                  checked={form.is_published}
                  onChange={v => setForm(f => ({ ...f, is_published: v }))}
                  label="Published (visible to users)"
                />
              )}
              <p style={{ fontSize: 12, color: 'var(--text-3)' }}>
                {form.is_premium
                  ? '🔒 Only paying subscribers can access this content.'
                  : '🌐 This content is visible to everyone for free.'}
              </p>
            </div>
          </Card>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <Button type="button" variant="secondary" onClick={() => navigate('/creator/content')}>Cancel</Button>
            <Button type="submit" loading={loading}>
              <Save size={14} /> {isEdit ? 'Update Post' : 'Publish Post'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
