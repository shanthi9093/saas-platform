import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { subsApi } from '../../api/client'
import { Card, Badge, Button, Spinner, EmptyState } from '../../components/ui'
import { Star, Clock, CheckCircle, XCircle } from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'

const STATUS_ICON = {
  active: <CheckCircle size={14} color="var(--green)" />,
  expired: <XCircle size={14} color="var(--red)" />,
  pending: <Clock size={14} color="var(--yellow)" />,
  cancelled: <XCircle size={14} color="var(--text-3)" />,
}
const STATUS_COLOR = { active: 'green', expired: 'red', pending: 'yellow', cancelled: 'default' }

export default function SubscriberSubscriptions() {
  const [subs, setSubs] = useState([])
  const [loading, setLoading] = useState(true)
  const [activating, setActivating] = useState(null)

  const load = () => {
    subsApi.status().then(r => setSubs(r.data)).catch(console.error).finally(() => setLoading(false))
  }

  useEffect(load, [])

  const activateDemo = async (id) => {
    setActivating(id)
    try { await subsApi.activateDemo(id); load() } catch (e) { alert(e.response?.data?.detail) }
    setActivating(null)
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}><Spinner size={32} /></div>

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800 }}>My Subscriptions</h1>
        <p style={{ color: 'var(--text-3)', fontSize: 14, marginTop: 4 }}>{subs.length} total subscriptions</p>
      </div>

      {subs.length === 0 ? (
        <EmptyState
          icon={Star} title="No subscriptions yet"
          description="Browse creators and subscribe to access their premium content."
          action={<Link to="/home"><Button>Browse Creators</Button></Link>}
        />
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {subs.map(sub => (
            <Card key={sub.id} style={{ display: 'flex', gap: 16, alignItems: 'center', padding: '16px 20px' }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                background: sub.status === 'active' ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.08)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: `1px solid ${sub.status === 'active' ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.15)'}`,
              }}>
                <Star size={18} color={sub.status === 'active' ? 'var(--green)' : 'var(--text-3)'} />
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <h3 style={{ fontSize: 14, fontWeight: 700 }}>Creator #{sub.creator_id}</h3>
                  <Badge color={STATUS_COLOR[sub.status]}>{sub.status}</Badge>
                </div>
                <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text-3)', flexWrap: 'wrap' }}>
                  {sub.start_date && <span>Started {format(new Date(sub.start_date), 'MMM d, yyyy')}</span>}
                  {sub.expiry_date && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={10} />
                      {new Date(sub.expiry_date) > new Date()
                        ? `Renews ${formatDistanceToNow(new Date(sub.expiry_date), { addSuffix: true })}`
                        : `Expired ${formatDistanceToNow(new Date(sub.expiry_date), { addSuffix: true })}`
                      }
                    </span>
                  )}
                  <span style={{ color: 'var(--green)', fontWeight: 600 }}>${(sub.amount_paid || 0).toFixed(2)} paid</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                {sub.status === 'pending' && (
                  <Button size="sm" variant="success" onClick={() => activateDemo(sub.id)} loading={activating === sub.id}>
                    Activate Demo
                  </Button>
                )}
                <Link to={`/home?creator=${sub.creator_id}`}>
                  <Button variant="secondary" size="sm">View Content</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
