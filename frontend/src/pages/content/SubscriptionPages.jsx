import React, { useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle, XCircle } from 'lucide-react'
import { Button } from '../../components/ui'

export function SubscriptionSuccess() {
  const [params] = useSearchParams()
  const sessionId = params.get('session_id')

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)', padding: 20,
    }}>
      <div style={{ textAlign: 'center', maxWidth: 400 }}>
        <div style={{
          width: 72, height: 72, borderRadius: '50%',
          background: 'rgba(34,197,94,0.15)', border: '2px solid rgba(34,197,94,0.3)',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 20,
        }}>
          <CheckCircle size={36} color="var(--green)" />
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, marginBottom: 10 }}>
          You're subscribed! 🎉
        </h1>
        <p style={{ color: 'var(--text-3)', fontSize: 14, marginBottom: 28, lineHeight: 1.6 }}>
          Your subscription is now active. Enjoy unlimited access to premium content from your favorite creators.
        </p>
        {sessionId && (
          <p style={{ fontSize: 11, color: 'var(--text-3)', fontFamily: 'monospace', marginBottom: 20 }}>
            Session: {sessionId}
          </p>
        )}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/subscriber"><Button>Go to Dashboard</Button></Link>
          <Link to="/home"><Button variant="secondary">Browse Content</Button></Link>
        </div>
      </div>
    </div>
  )
}

export function SubscriptionCancel() {
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)', padding: 20,
    }}>
      <div style={{ textAlign: 'center', maxWidth: 400 }}>
        <div style={{
          width: 72, height: 72, borderRadius: '50%',
          background: 'rgba(239,68,68,0.12)', border: '2px solid rgba(239,68,68,0.25)',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 20,
        }}>
          <XCircle size={36} color="var(--red)" />
        </div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, marginBottom: 10 }}>
          Subscription cancelled
        </h1>
        <p style={{ color: 'var(--text-3)', fontSize: 14, marginBottom: 28, lineHeight: 1.6 }}>
          No charge was made. You can subscribe again any time.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <Link to="/home"><Button>Browse Content</Button></Link>
          <Link to="/subscriber"><Button variant="secondary">Dashboard</Button></Link>
        </div>
      </div>
    </div>
  )
}
