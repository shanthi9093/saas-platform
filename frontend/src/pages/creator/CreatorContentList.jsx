import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { contentApi } from '../../api/client'
import useAuthStore from '../../store/authStore'
import { Card, Badge, Button, Spinner, EmptyState } from '../../components/ui'
import { Plus, Edit2, Trash2, Lock, Unlock, Eye, BookOpen } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

export default function CreatorContent() {
  const { user } = useAuthStore()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(null)

  const load = () => {
    setLoading(true)
    contentApi.list({ creator_id: user.id, limit: 50 })
      .then(r => setItems(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this post permanently?')) return
    setDeleting(id)
    try { await contentApi.delete(id); load() } catch (e) { alert(e.response?.data?.detail) }
    setDeleting(null)
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}><Spinner size={32} /></div>

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800 }}>My Content</h1>
          <p style={{ color: 'var(--text-3)', fontSize: 14, marginTop: 4 }}>{items.length} posts published</p>
        </div>
        <Link to="/creator/content/new">
          <Button><Plus size={15} /> New Post</Button>
        </Link>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={BookOpen} title="No posts yet"
          description="Start creating content for your subscribers."
          action={<Link to="/creator/content/new"><Button><Plus size={13} /> Create your first post</Button></Link>}
        />
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {items.map(item => (
            <Card key={item.id} style={{ display: 'flex', gap: 16, alignItems: 'center', padding: '14px 18px' }}>
              <div style={{
                width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                background: item.is_premium ? 'rgba(245,158,11,0.12)' : 'rgba(34,197,94,0.12)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {item.is_premium ? <Lock size={16} color="var(--yellow)" /> : <Unlock size={16} color="var(--green)" />}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 300 }}>
                    {item.title}
                  </h3>
                  <Badge color={item.is_premium ? 'yellow' : 'green'}>{item.is_premium ? 'Premium' : 'Free'}</Badge>
                  {!item.is_published && <Badge color="default">Draft</Badge>}
                </div>
                <div style={{ display: 'flex', gap: 12, marginTop: 4, fontSize: 12, color: 'var(--text-3)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Eye size={11} /> {item.view_count} views</span>
                  <span>{formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}</span>
                  <span style={{ textTransform: 'capitalize' }}>{item.content_type}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <Link to={`/creator/content/${item.id}/edit`}>
                  <Button variant="secondary" size="sm"><Edit2 size={13} /> Edit</Button>
                </Link>
                <Button
                  variant="danger" size="sm"
                  loading={deleting === item.id}
                  onClick={() => handleDelete(item.id)}
                >
                  <Trash2 size={13} />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
