import React, { useEffect, useState, useCallback } from 'react'
import { adminApi } from '../../api/client'
import { Table, Badge, Button, Pagination, Card } from '../../components/ui'
import { Search, Flag, Trash2, Lock, Unlock } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

export default function AdminContent() {
  const [data, setData] = useState({ items: [], total: 0, page: 1, per_page: 20 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [flagged, setFlagged] = useState('')
  const [page, setPage] = useState(1)
  const [actionId, setActionId] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, per_page: 20 }
      if (search) params.search = search
      if (flagged !== '') params.is_flagged = flagged === 'true'
      const { data: d } = await adminApi.content(params)
      setData(d)
    } catch (e) { console.error(e) }
    setLoading(false)
  }, [page, search, flagged])

  useEffect(() => { load() }, [load])

  const handleFlag = async (id) => {
    setActionId(id)
    try { await adminApi.flagContent(id); await load() } catch (e) { alert(e.response?.data?.detail) }
    setActionId(null)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this content?')) return
    setActionId(id)
    try { await adminApi.deleteContent(id); await load() } catch (e) { alert(e.response?.data?.detail) }
    setActionId(null)
  }

  const columns = [
    {
      key: 'title', label: 'Title',
      render: (v, row) => (
        <div>
          <p style={{ fontWeight: 600, color: 'var(--text)', fontSize: 13, maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v}</p>
          <p style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>by creator #{row.creator_id}</p>
        </div>
      ),
    },
    {
      key: 'content_type', label: 'Type',
      render: v => <Badge color="default">{v}</Badge>,
    },
    {
      key: 'is_premium', label: 'Access',
      render: v => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {v ? <Lock size={11} color="var(--yellow)" /> : <Unlock size={11} color="var(--green)" />}
          <Badge color={v ? 'yellow' : 'green'}>{v ? 'Premium' : 'Free'}</Badge>
        </div>
      ),
    },
    {
      key: 'is_flagged', label: 'Status',
      render: (v, row) => (
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {v && <Badge color="red">Flagged</Badge>}
          {!row.is_published && <Badge color="yellow">Draft</Badge>}
          {row.is_published && !v && <Badge color="green">Published</Badge>}
        </div>
      ),
    },
    {
      key: 'view_count', label: 'Views',
      render: v => <span style={{ color: 'var(--text-2)', fontSize: 13 }}>{v ?? 0}</span>,
    },
    {
      key: 'created_at', label: 'Posted',
      render: v => v ? <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{formatDistanceToNow(new Date(v), { addSuffix: true })}</span> : '—',
    },
    {
      key: 'id', label: 'Actions',
      render: (id, row) => (
        <div style={{ display: 'flex', gap: 6 }}>
          <Button
            variant="secondary" size="sm"
            loading={actionId === id}
            onClick={() => handleFlag(id)}
            style={{ gap: 4 }}
          >
            <Flag size={12} />
            {row.is_flagged ? 'Unflag' : 'Flag'}
          </Button>
          <Button
            variant="danger" size="sm"
            loading={actionId === id}
            onClick={() => handleDelete(id)}
          >
            <Trash2 size={12} />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, marginBottom: 4 }}>Content Moderation</h1>
        <p style={{ color: 'var(--text-3)', fontSize: 14 }}>{data.total} total posts across the platform</p>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 240px' }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
          <input
            placeholder="Search content…"
            value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
            style={{ paddingLeft: 36 }}
          />
        </div>
        <select value={flagged} onChange={e => { setFlagged(e.target.value); setPage(1) }} style={{ width: 140 }}>
          <option value="">All content</option>
          <option value="true">Flagged only</option>
          <option value="false">Not flagged</option>
        </select>
      </div>

      <Card style={{ padding: 0 }}>
        <Table columns={columns} data={data.items} loading={loading} />
        <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)' }}>
          <Pagination page={page} total={data.total} perPage={data.per_page} onChange={setPage} />
        </div>
      </Card>
    </div>
  )
}
