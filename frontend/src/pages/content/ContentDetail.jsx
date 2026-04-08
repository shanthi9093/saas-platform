import React, { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { contentApi, subsApi } from '../../api/client'
import { Badge, Button, Card, Spinner, Avatar } from '../../components/ui'
import { Lock, ArrowLeft, Eye, Send, MessageCircle, Star } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import useAuthStore from '../../store/authStore'

export default function ContentDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [content, setContent] = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [locked, setLocked] = useState(false)
  const [comment, setComment] = useState('')
  const [posting, setPosting] = useState(false)
  const [subscribing, setSubscribing] = useState(false)

  useEffect(() => {
    const fetchContent = async () => {
      try {
        let res
        if (user) {
          try {
            res = await contentApi.getWithAccess(id)
            setLocked(false)
          } catch (err) {
            if (err.response?.status === 403) {
              res = await contentApi.get(id)
              setLocked(true)
            } else throw err
          }
        } else {
          res = await contentApi.get(id)
          setLocked(res.data.is_premium)
        }
        setContent(res.data)
        const commentsRes = await contentApi.getComments(id)
        setComments(commentsRes.data)
      } catch (e) {
        navigate('/home')
      }
      setLoading(false)
    }
    fetchContent()
  }, [id, user])

  const submitComment = async (e) => {
    e.preventDefault()
    if (!comment.trim()) return
    setPosting(true)
    try {
      const { data } = await contentApi.addComment(id, { body: comment })
      setComments(prev => [data, ...prev])
      setComment('')
    } catch (e) { alert(e.response?.data?.detail || 'Failed to post comment') }
    setPosting(false)
  }

  const handleSubscribe = async () => {
    if (!user) { navigate('/login'); return }
    setSubscribing(true)
    try {
      const { data } = await subsApi.createSession({ creator_id: content.creator_id })
      if (data.checkout_url.includes('demo_session')) {
        const subId = data.session_id.split('_').pop()
        await subsApi.activateDemo(parseInt(subId))
        // Reload with access
        const res = await contentApi.getWithAccess(id)
        setContent(res.data)
        setLocked(false)
      } else {
        window.location.href = data.checkout_url
      }
    } catch (e) { alert(e.response?.data?.detail || 'Failed to subscribe') }
    setSubscribing(false)
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 80 }}><Spinner size={32} /></div>
  if (!content) return null

  return (
    <div style={{ animation: 'fadeIn 0.3s ease', maxWidth: 760, margin: '0 auto' }}>
      {/* Back */}
      <Button variant="ghost" size="sm" onClick={() => navigate(-1)} style={{ marginBottom: 20 }}>
        <ArrowLeft size={15} /> Back
      </Button>

      {/* Content header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
          <Badge color={content.is_premium ? 'yellow' : 'green'}>
            {content.is_premium ? '🔒 Premium' : '🌐 Free'}
          </Badge>
          <Badge color="default" style={{ textTransform: 'capitalize' }}>{content.content_type}</Badge>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-3)' }}>
            <Eye size={11} /> {content.view_count} views
          </span>
          <span style={{ fontSize: 12, color: 'var(--text-3)' }}>
            {formatDistanceToNow(new Date(content.created_at), { addSuffix: true })}
          </span>
        </div>

        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 800, lineHeight: 1.2, marginBottom: 12, letterSpacing: '-0.02em' }}>
          {content.title}
        </h1>

        {content.description && (
          <p style={{ fontSize: 16, color: 'var(--text-2)', lineHeight: 1.6 }}>{content.description}</p>
        )}

        {/* Creator info */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10, marginTop: 16, paddingTop: 16,
          borderTop: '1px solid var(--border)',
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'rgba(124,106,255,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 14, fontWeight: 700, color: 'var(--accent)',
            fontFamily: 'var(--font-display)',
          }}>
            C
          </div>
          <div>
            <p style={{ fontSize: 13, fontWeight: 600 }}>Creator #{content.creator_id}</p>
            <p style={{ fontSize: 11, color: 'var(--text-3)' }}>Content Creator</p>
          </div>
        </div>
      </div>

      {/* Locked paywall */}
      {locked ? (
        <div style={{
          padding: 40, textAlign: 'center',
          background: 'linear-gradient(135deg, rgba(124,106,255,0.08), rgba(168,85,247,0.06))',
          border: '1px solid rgba(124,106,255,0.2)',
          borderRadius: 'var(--radius-lg)',
          marginBottom: 28,
        }}>
          <div style={{
            width: 60, height: 60, borderRadius: '50%',
            background: 'rgba(124,106,255,0.15)',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: 16,
          }}>
            <Lock size={26} color="var(--accent)" />
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20, marginBottom: 8 }}>
            Premium Content
          </h2>
          <p style={{ color: 'var(--text-3)', fontSize: 14, marginBottom: 24, maxWidth: 360, margin: '0 auto 24px' }}>
            Subscribe to this creator to unlock this post and all their premium content.
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button size="lg" loading={subscribing} onClick={handleSubscribe}>
              <Star size={16} /> Subscribe — $9.99/month
            </Button>
            {!user && (
              <Link to="/login">
                <Button variant="secondary" size="lg">Sign in</Button>
              </Link>
            )}
          </div>
          <p style={{ marginTop: 12, fontSize: 11, color: 'var(--text-3)' }}>
            Demo mode: Click subscribe to instantly activate access
          </p>
        </div>
      ) : (
        /* Content body */
        <Card style={{ marginBottom: 28, lineHeight: 1.8 }}>
          {content.content_url && content.content_type === 'video' && (
            <div style={{ marginBottom: 20, borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
              <video src={content.content_url} controls style={{ width: '100%', maxHeight: 400, background: '#000' }} />
            </div>
          )}
          {content.content_url && content.content_type === 'file' && (
            <a href={content.content_url} target="_blank" rel="noreferrer">
              <Button variant="secondary" style={{ marginBottom: 20 }}>⬇ Download File</Button>
            </a>
          )}
          <div style={{ color: 'var(--text-2)', fontSize: 15, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            {content.body || <span style={{ color: 'var(--text-3)', fontStyle: 'italic' }}>No content body provided.</span>}
          </div>
        </Card>
      )}

      {/* Comments */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <MessageCircle size={16} color="var(--text-3)" />
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16 }}>
            Comments ({comments.length})
          </h3>
        </div>

        {user ? (
          <form onSubmit={submitComment} style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
            <Avatar user={user} size={32} />
            <div style={{ flex: 1, display: 'flex', gap: 8 }}>
              <input
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder="Add a comment…"
                style={{ flex: 1 }}
              />
              <Button type="submit" size="sm" loading={posting} disabled={!comment.trim()}>
                <Send size={13} />
              </Button>
            </div>
          </form>
        ) : (
          <div style={{ marginBottom: 20, padding: '12px 16px', background: 'var(--bg-3)', borderRadius: 'var(--radius-sm)', fontSize: 13, color: 'var(--text-3)' }}>
            <Link to="/login" style={{ color: 'var(--accent)' }}>Sign in</Link> to leave a comment.
          </div>
        )}

        {comments.length === 0 ? (
          <p style={{ color: 'var(--text-3)', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>No comments yet. Be the first!</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {comments.map(c => (
              <div key={c.id} style={{
                display: 'flex', gap: 12, padding: '12px 16px',
                background: 'var(--bg-2)', borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border)',
              }}>
                <Avatar user={c.author} size={30} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'baseline', marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{c.author?.full_name || c.author?.username || `User #${c.author_id}`}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-3)' }}>{formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}</span>
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.5 }}>{c.body}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
