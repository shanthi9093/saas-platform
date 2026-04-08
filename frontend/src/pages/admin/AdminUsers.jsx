import React, { useEffect, useState, useCallback } from 'react'
import { adminApi } from '../../api/client'
import { Table, Badge, Button, Pagination, Avatar, Card } from '../../components/ui'
import { Search, Shield, UserX, Trash2, Users } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

const ROLE_COLOR = { admin: 'red', creator: 'accent', subscriber: 'cyan' }

export default function AdminUsers() {
  const [data, setData] = useState({ items: [], total: 0, page: 1, per_page: 20 })
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [page, setPage] = useState(1)
  const [actionId, setActionId] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, per_page: 20 }
      if (search) params.search = search
      if (role) params.role = role
      const { data: d } = await adminApi.users(params)
      setData(d)
    } catch (e) { console.error(e) }
    setLoading(false)
  }, [page, search, role])

  useEffect(() => { load() }, [load])

  const handleBlock = async (id) => {
    setActionId(id)
    try { await adminApi.blockUser(id); await load() } catch (e) { alert(e.response?.data?.detail) }
    setActionId(null)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this user?')) return
    setActionId(id)
    try { await adminApi.deleteUser(id); await load() } catch (e) { alert(e.response?.data?.detail) }
    setActionId(null)
  }

  const columns = [
    {
      key: 'username', label: 'User',
      render: (_, row) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Avatar user={row} size={30} />
          <div>
            <p style={{ fontWeight: 600, color: 'var(--text)', fontSize: 13 }}>{row.full_name || row.username}</p>
            <p style={{ fontSize: 11, color: 'var(--text-3)' }}>@{row.username}</p>
          </div>
        </div>
      ),
    },
    { key: 'email', label: 'Email', render: v => <span style={{ color: 'var(--text-3)', fontSize: 12 }}>{v}</span> },
    {
      key: 'role', label: 'Role',
      render: v => <Badge color={ROLE_COLOR[v] || 'default'}>{v}</Badge>,
    },
    {
      key: 'is_blocked', label: 'Status',
      render: (v, row) => (
        <Badge color={!row.is_active ? 'red' : v ? 'red' : 'green'}>
          {!row.is_active ? 'Inactive' : v ? 'Blocked' : 'Active'}
        </Badge>
      ),
    },
    {
      key: 'created_at', label: 'Joined',
      render: v => v ? <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{formatDistanceToNow(new Date(v), { addSuffix: true })}</span> : '—',
    },
    {
      key: 'id', label: 'Actions',
      render: (id, row) => (
        <div style={{ display: 'flex', gap: 6 }}>
          {row.role !== 'admin' && (
            <>
              <Button
                variant="secondary" size="sm"
                loading={actionId === id}
                onClick={() => handleBlock(id)}
                style={{ gap: 4 }}
              >
                {row.is_blocked ? <Shield size={12} /> : <UserX size={12} />}
                {row.is_blocked ? 'Unblock' : 'Block'}
              </Button>
              <Button
                variant="danger" size="sm"
                loading={actionId === id}
                onClick={() => handleDelete(id)}
              >
                <Trash2 size={12} />
              </Button>
            </>
          )}
        </div>
      ),
    },
  ]

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, marginBottom: 4 }}>User Management</h1>
        <p style={{ color: 'var(--text-3)', fontSize: 14 }}>
          {data.total} total users registered
        </p>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 240px' }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
          <input
            placeholder="Search by name or email…"
            value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
            style={{ paddingLeft: 36 }}
          />
        </div>
        <select value={role} onChange={e => { setRole(e.target.value); setPage(1) }} style={{ width: 140 }}>
          <option value="">All roles</option>
          <option value="admin">Admin</option>
          <option value="creator">Creator</option>
          <option value="subscriber">Subscriber</option>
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
