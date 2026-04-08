import React, { useEffect, useState, useCallback } from 'react'
import { adminApi } from '../../api/client'
import { Table, Badge, Pagination, Card } from '../../components/ui'
import { formatDistanceToNow, format } from 'date-fns'

const STATUS_COLOR = { active: 'green', expired: 'red', pending: 'yellow', cancelled: 'default' }

export default function AdminSubscriptions() {
  const [data, setData] = useState({ items: [], total: 0, page: 1, per_page: 20 })
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, per_page: 20 }
      if (status) params.status = status
      const { data: d } = await adminApi.subscriptions(params)
      setData(d)
    } catch (e) { console.error(e) }
    setLoading(false)
  }, [page, status])

  useEffect(() => { load() }, [load])

  const columns = [
    {
      key: 'id', label: 'ID',
      render: v => <span style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--text-3)' }}>#{v}</span>,
    },
    {
      key: 'subscriber_id', label: 'Subscriber',
      render: v => <span style={{ fontSize: 13 }}>User #{v}</span>,
    },
    {
      key: 'creator_id', label: 'Creator',
      render: v => <span style={{ fontSize: 13 }}>Creator #{v}</span>,
    },
    {
      key: 'status', label: 'Status',
      render: v => <Badge color={STATUS_COLOR[v] || 'default'}>{v}</Badge>,
    },
    {
      key: 'amount_paid', label: 'Amount',
      render: v => <span style={{ fontWeight: 600, color: 'var(--green)', fontSize: 13 }}>${(v || 0).toFixed(2)}</span>,
    },
    {
      key: 'start_date', label: 'Started',
      render: v => v ? <span style={{ fontSize: 12, color: 'var(--text-3)' }}>{format(new Date(v), 'MMM d, yyyy')}</span> : '—',
    },
    {
      key: 'expiry_date', label: 'Expires',
      render: (v, row) => {
        if (!v) return '—'
        const date = new Date(v)
        const isExpired = date < new Date()
        return (
          <span style={{ fontSize: 12, color: isExpired ? 'var(--red)' : 'var(--text-2)' }}>
            {isExpired ? 'Expired ' : ''}{formatDistanceToNow(date, { addSuffix: true })}
          </span>
        )
      },
    },
    {
      key: 'stripe_session_id', label: 'Stripe',
      render: v => v ? (
        <span style={{ fontFamily: 'monospace', fontSize: 10, color: 'var(--text-3)', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', display: 'block', whiteSpace: 'nowrap' }}>
          {v}
        </span>
      ) : '—',
    },
  ]

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, marginBottom: 4 }}>Subscription Monitor</h1>
        <p style={{ color: 'var(--text-3)', fontSize: 14 }}>{data.total} total subscriptions</p>
      </div>

      <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1) }} style={{ width: 160 }}>
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="expired">Expired</option>
          <option value="pending">Pending</option>
          <option value="cancelled">Cancelled</option>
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
