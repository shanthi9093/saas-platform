import React, { useEffect, useState, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { contentApi, subsApi } from '../../api/client'
import { Badge, Button, Spinner, EmptyState, Card } from '../../components/ui'
import { Search, Lock, Unlock, Eye, Filter, TrendingUp } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import useAuthStore from '../../store/authStore'

export default function ContentBrowse() {
  const { user } = useAuthStore()
  const [searchParams] = useSearchParams()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [userSubs, setUserSubs] = useState([])
  const [subscribing, setSubscribing] = useState(null)

  const creatorFilter = searchParams.get('creator')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = { limit: 40 }
      if (search) params.search = search
      if (filter === 'free') params.is_premium = false
      if (filter === 'premium') params.is_premium = true
      if (creatorFilter) params.creator_id = creatorFilter
      const { data } = await contentApi.list(params)
      setItems(data)
    } catch (e) { console.error(e) }
    setLoading(false)
  }, [search, filter, creatorFilter])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    if (user) {
      subsApi.status().then(r => setUserSubs(r.data.filter(s => s.status === 'active'))).catch(() => {})
    }
  }, [user])

  const hasAccess = (content) => {
    if (!content.is_premium) return true
    if (!user) return false
    if (user.role === 'admin') return true
    if (user.role === 'creator' && content.creator_id === user.id) return true
    return userSubs.some(s => s.creator_id === content.creator_id)
  }

  const handleSubscribe = async (creatorId) => {
    if (!user) { window.location.href = '/login'; return }
    setSubscribing(creatorId)
    try {
      const { data } = await subsApi.createSession({ creator_id: creatorId })
      if (data.checkout_url.includes('demo_session')) {
        // Demo mode — auto-activate
        const sessionId = data.session_id
        const subId = sessionId.split('_').pop()
        await subsApi.activateDemo(parseInt(subId))
        const { data: subs } = await subsApi.status()
        setUserSubs(subs.filter(s => s.status === 'active'))
        alert('✅ Demo subscription activated! You now have access to this creator\'s premium content.')
      } else {
        window.location.href = data.checkout_url
      }
    } catch (e) {
      alert(e.response?.data?.detail || 'Failed to create subscription')
    }
    setSubscribing(null)
  }

  // Group content by creator for "subscribe" CTAs
  const creatorIds = [...new Set(items.filter(i => i.is_premium).map(i => i.creator_id))]
  const subscribedCreatorIds = new Set(userSubs.map(s => s.creator_id))

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      {/* Hero header */}
      <div style={{
        marginBottom: 28,
        padding: '28px 32px',
        background: 'linear-gradient(135deg, rgba(124,106,255,0.1) 0%, rgba(168,85,247,0.06) 100%)',
        border: '1px solid rgba(124,106,255,0.15)',
        borderRadius: 'var(--radius-lg)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <TrendingUp size={18} color="var(--accent)" />
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>
            {creatorFilter ? `Creator #${creatorFilter}'s Content` : 'Explore Content'}
          </h1>
        </div>
        <p style={{ color: 'var(--text-3)', fontSize: 14 }}>
          Discover premium content from talented creators
        </p>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: '1 1 240px' }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
          <input
            placeholder="Search posts…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ paddingLeft: 36 }}
          />
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {['all', 'free', 'premium'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '8px 14px', borderRadius: 'var(--radius-sm)',
                border: `1px solid ${filter === f ? 'var(--accent)' : 'var(--border)'}`,
                background: filter === f ? 'rgba(124,106,255,0.12)' : 'var(--bg-3)',
                color: filter === f ? 'var(--accent)' : 'var(--text-2)',
                fontSize: 13, fontWeight: filter === f ? 600 : 400,
                cursor: 'pointer', textTransform: 'capitalize',
                transition: 'all 0.15s',
              }}
            >
              {f === 'all' ? 'All' : f === 'free' ? '🌐 Free' : '🔒 Premium'}
            </button>
          ))}
        </div>
      </div>

      {/* Subscribe banners for unsubscribed creators */}
      {user && creatorIds.filter(id => !subscribedCreatorIds.has(id)).slice(0, 2).map(creatorId => (
        <div key={creatorId} style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 20px', marginBottom: 16,
          background: 'rgba(124,106,255,0.07)',
          border: '1px solid rgba(124,106,255,0.2)',
          borderRadius: 'var(--radius)',
          flexWrap: 'wrap', gap: 10,
        }}>
          <div>
            <p style={{ fontSize: 14, fontWeight: 600 }}>🔒 Creator #{creatorId} has premium content</p>
            <p style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 2 }}>Subscribe for $9.99/month to unlock all premium posts</p>
          </div>
          <Button
            size="sm"
            loading={subscribing === creatorId}
            onClick={() => handleSubscribe(creatorId)}
          >
            Subscribe — $9.99/mo
          </Button>
        </div>
      ))}

      {/* Content grid */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 60 }}><Spinner size={32} /></div>
      ) : items.length === 0 ? (
        <EmptyState icon={Search} title="No content found" description="Try a different search or filter." />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {items.map(item => {
            const accessible = hasAccess(item)
            return (
              <div key={item.id} style={{
                background: 'var(--bg-2)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius)', overflow: 'hidden',
                transition: 'border-color 0.15s, transform 0.15s',
                cursor: 'pointer',
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(124,106,255,0.4)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'none' }}
              >
                {/* Thumbnail or color block */}
                <div style={{
                  height: 140,
                  background: item.thumbnail_url
                    ? `url(${item.thumbnail_url}) center/cover`
                    : `linear-gradient(135deg, ${item.is_premium ? 'rgba(245,158,11,0.15)' : 'rgba(34,197,94,0.1)'}, rgba(124,106,255,0.1))`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  position: 'relative',
                }}>
                  {!item.thumbnail_url && (
                    <div style={{
                      width: 48, height: 48, borderRadius: '50%',
                      background: item.is_premium ? 'rgba(245,158,11,0.2)' : 'rgba(34,197,94,0.2)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {item.is_premium
                        ? <Lock size={20} color="var(--yellow)" />
                        : <Unlock size={20} color="var(--green)" />
                      }
                    </div>
                  )}
                  {!accessible && (
                    <div style={{
                      position: 'absolute', inset: 0,
                      background: 'rgba(0,0,0,0.5)',
                      backdropFilter: 'blur(4px)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <div style={{ textAlign: 'center' }}>
                        <Lock size={24} color="#fff" style={{ marginBottom: 6 }} />
                        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.8)', fontWeight: 600 }}>Premium</p>
                      </div>
                    </div>
                  )}
                  <div style={{ position: 'absolute', top: 10, right: 10 }}>
                    <Badge color={item.is_premium ? 'yellow' : 'green'}>
                      {item.is_premium ? 'Premium' : 'Free'}
                    </Badge>
                  </div>
                </div>

                <div style={{ padding: '14px 16px' }}>
                  <h3 style={{
                    fontSize: 14, fontWeight: 700, marginBottom: 6, lineHeight: 1.4,
                    color: 'var(--text)',
                    overflow: 'hidden', display: '-webkit-box',
                    WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                  }}>
                    {item.title}
                  </h3>
                  {item.description && (
                    <p style={{
                      fontSize: 12, color: 'var(--text-3)', lineHeight: 1.5, marginBottom: 10,
                      overflow: 'hidden', display: '-webkit-box',
                      WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                    }}>
                      {item.description}
                    </p>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', gap: 10, fontSize: 11, color: 'var(--text-3)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Eye size={11} /> {item.view_count}</span>
                      <span>{formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}</span>
                    </div>
                    {accessible ? (
                      <Link to={`/content/${item.id}`}>
                        <Button size="sm" variant="secondary">Read →</Button>
                      </Link>
                    ) : (
                      <Button
                        size="sm"
                        loading={subscribing === item.creator_id}
                        onClick={() => handleSubscribe(item.creator_id)}
                      >
                        Subscribe
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
