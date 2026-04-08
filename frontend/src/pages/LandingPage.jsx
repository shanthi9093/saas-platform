import React from 'react'
import { Link } from 'react-router-dom'
import { Zap, Lock, TrendingUp, Shield, Star, ArrowRight, Check } from 'lucide-react'
import { Button } from '../components/ui'

const FEATURES = [
  { icon: Lock, title: 'Gated Premium Content', desc: 'Creators set free or paid tiers. Subscribers unlock premium posts instantly after payment.' },
  { icon: TrendingUp, title: 'Creator Analytics', desc: 'Track subscribers, revenue, and content performance with a real-time creator dashboard.' },
  { icon: Shield, title: 'Full Admin Control', desc: 'Platform admins moderate users, manage content, and view revenue analytics.' },
  { icon: Star, title: 'Stripe Payments', desc: 'Secure subscription billing via Stripe with webhook-confirmed activation.' },
]

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Nav */}
      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 40px', borderBottom: '1px solid var(--border)',
        position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(10,10,15,0.9)', backdropFilter: 'blur(12px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 10,
            background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Zap size={16} color="#fff" fill="#fff" />
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18 }}>SAAS Platform</span>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <Link to="/login"><Button variant="ghost">Sign in</Button></Link>
          <Link to="/register"><Button>Get started</Button></Link>
        </div>
      </nav>

      {/* Hero */}
      <div style={{
        textAlign: 'center', padding: '100px 24px 80px',
        backgroundImage: 'radial-gradient(ellipse at 50% 0%, rgba(124,106,255,0.15) 0%, transparent 70%)',
        position: 'relative',
      }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '5px 14px 5px 8px', borderRadius: 999,
          background: 'rgba(124,106,255,0.1)', border: '1px solid rgba(124,106,255,0.25)',
          marginBottom: 28, fontSize: 12, fontWeight: 600, color: 'var(--accent)',
        }}>
          <Zap size={12} fill="var(--accent)" /> Now with Stripe Payments
        </div>

        <h1 style={{
          fontFamily: 'var(--font-display)', fontWeight: 800,
          fontSize: 'clamp(36px, 6vw, 68px)', lineHeight: 1.08,
          letterSpacing: '-0.04em', maxWidth: 780, margin: '0 auto 20px',
        }}>
          The platform for{' '}
          <span style={{ color: 'var(--accent)' }}>premium</span>{' '}
          content creators
        </h1>

        <p style={{
          fontSize: 18, color: 'var(--text-2)', maxWidth: 520,
          margin: '0 auto 40px', lineHeight: 1.6,
        }}>
          Publish, monetize, and grow. SAAS gives creators powerful tools to build subscription businesses — and gives subscribers exclusive access to great content.
        </p>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/register?role=creator">
            <Button size="lg" style={{ gap: 8 }}>
              Start creating <ArrowRight size={16} />
            </Button>
          </Link>
          <Link to="/home">
            <Button size="lg" variant="secondary">Browse content</Button>
          </Link>
        </div>
      </div>

      {/* Features */}
      <div style={{ padding: '60px 24px 80px', maxWidth: 1000, margin: '0 auto' }}>
        <h2 style={{
          textAlign: 'center', fontFamily: 'var(--font-display)',
          fontSize: 32, fontWeight: 800, marginBottom: 48, letterSpacing: '-0.02em',
        }}>
          Everything you need
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
          {FEATURES.map(({ icon: Icon, title, desc }) => (
            <div key={title} style={{
              padding: '24px', background: 'var(--bg-2)',
              border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
              transition: 'border-color 0.15s',
            }}
              onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(124,106,255,0.35)'}
              onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
            >
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: 'rgba(124,106,255,0.12)', border: '1px solid rgba(124,106,255,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14,
              }}>
                <Icon size={20} color="var(--accent)" />
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15, fontWeight: 700, marginBottom: 8 }}>{title}</h3>
              <p style={{ fontSize: 13, color: 'var(--text-3)', lineHeight: 1.6 }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Roles */}
      <div style={{ padding: '0 24px 80px', maxWidth: 900, margin: '0 auto' }}>
        <h2 style={{
          textAlign: 'center', fontFamily: 'var(--font-display)',
          fontSize: 28, fontWeight: 800, marginBottom: 36, letterSpacing: '-0.02em',
        }}>
          Three roles, one platform
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {[
            { role: 'Admin', color: 'var(--red)', perks: ['Full analytics dashboard', 'User management', 'Content moderation', 'Revenue monitoring'] },
            { role: 'Creator', color: 'var(--accent)', perks: ['Publish free & premium posts', 'Subscriber dashboard', 'Revenue tracking', 'Content analytics'] },
            { role: 'Subscriber', color: 'var(--cyan)', perks: ['Subscribe to creators', 'Access premium content', 'Comment on posts', 'Billing history'] },
          ].map(({ role, color, perks }) => (
            <div key={role} style={{
              padding: '24px', background: 'var(--bg-2)',
              border: `1px solid ${color}30`, borderRadius: 'var(--radius-lg)',
            }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 800, color, marginBottom: 16 }}>{role}</h3>
              {perks.map(p => (
                <div key={p} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'flex-start' }}>
                  <Check size={14} color={color} style={{ marginTop: 2, flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: 'var(--text-2)' }}>{p}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{
        padding: '60px 24px', textAlign: 'center',
        borderTop: '1px solid var(--border)',
        background: 'linear-gradient(0deg, rgba(124,106,255,0.05) 0%, transparent 100%)',
      }}>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 800, marginBottom: 12, letterSpacing: '-0.02em' }}>
          Ready to launch?
        </h2>
        <p style={{ color: 'var(--text-3)', marginBottom: 28, fontSize: 15 }}>Create your account in seconds.</p>
        <Link to="/register">
          <Button size="lg">Create free account <ArrowRight size={16} /></Button>
        </Link>
      </div>

      {/* Footer */}
      <footer style={{ padding: '20px 40px', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
        <p style={{ fontSize: 12, color: 'var(--text-3)' }}>
          © 2025 SAAS Platform · Built with FastAPI + React + Stripe
        </p>
      </footer>
    </div>
  )
}
