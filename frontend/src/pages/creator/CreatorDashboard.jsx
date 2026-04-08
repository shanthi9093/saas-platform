import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { dashboardApi } from '../../api/client'
import { StatCard, Card, Badge, Button, Spinner, EmptyState } from '../../components/ui'
import { Users, DollarSign, BookOpen, Plus, TrendingUp, Lock, Unlock, Eye } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import useAuthStore from '../../store/authStore'

export default function CreatorDashboard() {
  const { user } = useAuthStore()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardApi.creator().then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}><Spinner size={32} /></div>
  )

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em' }}>
            Hello, {user?.full_name?.split(' ')[0] || user?.username} 👋
          </h1>
          <p style={{ color: 'var(--text-3)', fontSize: 14, marginTop: 4 }}>Here's how your content is performing</p>
        </div>
        <Link to="/creator/content/new">
          <Button size="md">
            <Plus size={15} /> New Post
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 28 }}>
        <StatCard label="Subscribers" value={data?.total_subscribers ?? 0} icon={Users} color="accent" />
        <StatCard label="Total Revenue" value={`$${(data?.total_revenue ?? 0).toFixed(2)}`} icon={DollarSign} color="green" />
        <StatCard label="Published Posts" value={data?.content_count ?? 0} icon={BookOpen} color="cyan" />
        <StatCard label="Avg per Sub" value={data?.total_subscribers ? `$${(data.total_revenue / data.total_subscribers).toFixed(2)}` : '$0'} icon={TrendingUp} color="yellow" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Recent content */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15 }}>Recent Posts</h3>
            <Link to="/creator/content" style={{ fontSize: 12, color: 'var(--accent)' }}>View all →</Link>
          </div>
          {!data?.recent_content?.length ? (
            <EmptyState icon={BookOpen} title="No posts yet" description="Create your first post to get started." action={
              <Link to="/creator/content/new"><Button size="sm"><Plus size={13} /> Create Post</Button></Link>
            } />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {data.recent_content.map(c => (
                <div key={c.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 12px', background: 'var(--bg-3)',
                  borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)',
                }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                    background: c.is_premium ? 'rgba(245,158,11,0.12)' : 'rgba(34,197,94,0.12)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {c.is_premium ? <Lock size={14} color="var(--yellow)" /> : <Unlock size={14} color="var(--green)" />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</p>
                    <p style={{ fontSize: 11, color: 'var(--text-3)' }}>{formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--text-3)' }}>
                    <Eye size={11} /> {c.view_count}
                  </div>
                  <Link to={`/creator/content/${c.id}/edit`}>
                    <Button variant="ghost" size="sm">Edit</Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Recent subscribers */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15 }}>Recent Subscribers</h3>
            <Badge color="green">{data?.total_subscribers ?? 0} total</Badge>
          </div>
          {!data?.recent_subscribers?.length ? (
            <EmptyState icon={Users} title="No subscribers yet" description="Share your profile to attract subscribers." />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {data.recent_subscribers.map(s => (
                <div key={s.id} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 12px', background: 'var(--bg-3)',
                  borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)',
                }}>
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 500 }}>Subscriber #{s.subscriber_id}</p>
                    <p style={{ fontSize: 11, color: 'var(--text-3)' }}>{formatDistanceToNow(new Date(s.created_at), { addSuffix: true })}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <Badge color={s.status === 'active' ? 'green' : 'red'}>{s.status}</Badge>
                    <p style={{ fontSize: 11, color: 'var(--green)', marginTop: 4, fontWeight: 600 }}>${(s.amount_paid || 0).toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
