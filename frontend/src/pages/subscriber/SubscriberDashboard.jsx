import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { dashboardApi } from '../../api/client'
import { StatCard, Card, Badge, Button, Spinner, EmptyState, Avatar } from '../../components/ui'
import { Star, BookOpen, CreditCard, Lock, Unlock, Clock } from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'
import useAuthStore from '../../store/authStore'

export default function SubscriberDashboard() {
  const { user } = useAuthStore()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardApi.subscriber().then(r => setData(r.data)).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}><Spinner size={32} /></div>

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em' }}>
          My Dashboard
        </h1>
        <p style={{ color: 'var(--text-3)', fontSize: 14, marginTop: 4 }}>Welcome back, {user?.full_name || user?.username}</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, marginBottom: 28 }}>
        <StatCard label="Active Subs" value={data?.active_subscriptions?.length ?? 0} icon={Star} color="accent" />
        <StatCard label="Posts Access" value={data?.accessible_content?.length ?? 0} icon={BookOpen} color="cyan" />
        <StatCard label="Transactions" value={data?.billing_history?.length ?? 0} icon={CreditCard} color="green" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
        {/* Active subscriptions */}
        <Card>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15 }}>Active Subscriptions</h3>
            <Link to="/subscriber/subscriptions" style={{ fontSize: 12, color: 'var(--accent)' }}>Manage →</Link>
          </div>
          {!data?.active_subscriptions?.length ? (
            <EmptyState
              icon={Star} title="No active subscriptions"
              description="Subscribe to creators to access premium content."
              action={<Link to="/home"><Button size="sm">Browse Creators</Button></Link>}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {data.active_subscriptions.map(sub => (
                <div key={sub.id} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '10px 14px', background: 'var(--bg-3)',
                  borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)',
                }}>
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 600 }}>Creator #{sub.creator_id}</p>
                    <p style={{ fontSize: 11, color: 'var(--text-3)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                      <Clock size={10} />
                      Expires {sub.expiry_date ? formatDistanceToNow(new Date(sub.expiry_date), { addSuffix: true }) : '—'}
                    </p>
                  </div>
                  <Badge color="green">Active</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Billing history */}
        <Card>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15, marginBottom: 16 }}>Billing History</h3>
          {!data?.billing_history?.length ? (
            <EmptyState icon={CreditCard} title="No transactions yet" />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {data.billing_history.map(b => (
                <div key={b.id} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '10px 14px', background: 'var(--bg-3)',
                  borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)',
                }}>
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 500 }}>{b.description || 'Subscription payment'}</p>
                    <p style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 2 }}>
                      {b.created_at ? format(new Date(b.created_at), 'MMM d, yyyy') : '—'}
                    </p>
                  </div>
                  <span style={{ fontWeight: 700, color: 'var(--green)', fontSize: 14 }}>${(b.amount || 0).toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Accessible content */}
      <Card>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15 }}>Content for You</h3>
          <Link to="/home" style={{ fontSize: 12, color: 'var(--accent)' }}>Explore more →</Link>
        </div>
        {!data?.accessible_content?.length ? (
          <EmptyState
            icon={BookOpen} title="Nothing here yet"
            description="Subscribe to creators to unlock their premium content."
          />
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
            {data.accessible_content.map(c => (
              <Link key={c.id} to={`/content/${c.id}`} style={{ textDecoration: 'none' }}>
                <div style={{
                  padding: 14, background: 'var(--bg-3)', borderRadius: 'var(--radius)',
                  border: '1px solid var(--border)', cursor: 'pointer',
                  transition: 'border-color 0.15s',
                }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    {c.is_premium ? <Lock size={12} color="var(--yellow)" /> : <Unlock size={12} color="var(--green)" />}
                    <Badge color={c.is_premium ? 'yellow' : 'green'} size="sm">{c.is_premium ? 'Premium' : 'Free'}</Badge>
                  </div>
                  <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', lineHeight: 1.4, marginBottom: 4, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {c.title}
                  </p>
                  <p style={{ fontSize: 11, color: 'var(--text-3)' }}>
                    {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
