import React from 'react'

// ── Button ────────────────────────────────────────────────────
export function Button({ children, variant = 'primary', size = 'md', loading, disabled, className = '', ...props }) {
  const base = `inline-flex items-center justify-center gap-2 font-medium border-0 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`
  const variants = {
    primary: 'bg-accent text-white hover:opacity-90 shadow-glow',
    secondary: 'bg-bg-3 text-text border border-border hover:border-border-bright hover:bg-bg-4',
    ghost: 'bg-transparent text-text-2 hover:text-text hover:bg-bg-3',
    danger: 'bg-red text-white hover:opacity-90',
    success: 'bg-green text-white hover:opacity-90',
  }
  const sizes = {
    sm: 'px-3 py-1.5 text-xs rounded-md',
    md: 'px-4 py-2 text-sm rounded-lg',
    lg: 'px-6 py-3 text-base rounded-xl',
  }

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      style={{
        background: variant === 'primary' ? 'var(--accent)' : variant === 'danger' ? 'var(--red)' : variant === 'success' ? 'var(--green)' : undefined,
        color: ['primary','danger','success'].includes(variant) ? '#fff' : undefined,
      }}
      {...props}
    >
      {loading && <Spinner size={14} />}
      {children}
    </button>
  )
}

// ── Card ──────────────────────────────────────────────────────
export function Card({ children, className = '', glass, ...props }) {
  return (
    <div
      className={className}
      style={{
        background: glass ? 'rgba(255,255,255,0.03)' : 'var(--bg-2)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        padding: '20px',
        ...props.style,
      }}
      {...props}
    >
      {children}
    </div>
  )
}

// ── Badge ─────────────────────────────────────────────────────
export function Badge({ children, color = 'default', size = 'sm' }) {
  const colors = {
    default: { bg: 'rgba(255,255,255,0.08)', color: 'var(--text-2)' },
    accent: { bg: 'rgba(124,106,255,0.15)', color: 'var(--accent)' },
    green: { bg: 'rgba(34,197,94,0.15)', color: 'var(--green)' },
    red: { bg: 'rgba(239,68,68,0.15)', color: 'var(--red)' },
    yellow: { bg: 'rgba(245,158,11,0.15)', color: 'var(--yellow)' },
    cyan: { bg: 'rgba(6,182,212,0.15)', color: 'var(--cyan)' },
  }
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: size === 'sm' ? '2px 8px' : '4px 12px',
      fontSize: size === 'sm' ? '11px' : '12px',
      fontWeight: 500, borderRadius: 999,
      background: colors[color]?.bg,
      color: colors[color]?.color,
      fontFamily: 'var(--font-body)',
      whiteSpace: 'nowrap',
    }}>
      {children}
    </span>
  )
}

// ── Spinner ───────────────────────────────────────────────────
export function Spinner({ size = 20 }) {
  return (
    <span style={{
      width: size, height: size,
      border: `2px solid rgba(255,255,255,0.15)`,
      borderTopColor: 'var(--accent)',
      borderRadius: '50%',
      display: 'inline-block',
      animation: 'spin 0.7s linear infinite',
      flexShrink: 0,
    }} />
  )
}

// ── StatCard ──────────────────────────────────────────────────
export function StatCard({ label, value, icon: Icon, delta, color = 'accent', sub }) {
  const colorMap = { accent: 'var(--accent)', green: 'var(--green)', cyan: 'var(--cyan)', yellow: 'var(--yellow)', red: 'var(--red)' }
  return (
    <Card style={{ padding: '20px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ fontSize: 12, color: 'var(--text-2)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>{label}</p>
          <p style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--text)', lineHeight: 1 }}>{value ?? '—'}</p>
          {sub && <p style={{ fontSize: 12, color: 'var(--text-3)', marginTop: 4 }}>{sub}</p>}
          {delta !== undefined && (
            <p style={{ fontSize: 12, color: delta >= 0 ? 'var(--green)' : 'var(--red)', marginTop: 4 }}>
              {delta >= 0 ? '↑' : '↓'} {Math.abs(delta)}% from last period
            </p>
          )}
        </div>
        {Icon && (
          <div style={{
            width: 44, height: 44, borderRadius: 'var(--radius-sm)',
            background: `${colorMap[color]}18`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: `1px solid ${colorMap[color]}30`,
          }}>
            <Icon size={20} color={colorMap[color]} />
          </div>
        )}
      </div>
    </Card>
  )
}

// ── Avatar ────────────────────────────────────────────────────
export function Avatar({ user, size = 36 }) {
  const initials = (user?.full_name || user?.username || '?').slice(0, 2).toUpperCase()
  const colors = ['var(--accent)', 'var(--cyan)', 'var(--green)', '#f59e0b', '#ec4899']
  const color = colors[(user?.id || 0) % colors.length]
  if (user?.avatar_url) {
    return <img src={user.avatar_url} alt="" style={{ width: size, height: size, borderRadius: '50%', objectFit: 'cover' }} />
  }
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: `${color}22`, border: `1px solid ${color}44`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.35, fontWeight: 700, color, fontFamily: 'var(--font-display)',
      flexShrink: 0,
    }}>
      {initials}
    </div>
  )
}

// ── Modal ─────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, width = 480 }) {
  if (!open) return null
  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.7)', display: 'flex',
        alignItems: 'center', justifyContent: 'center', padding: 20,
        backdropFilter: 'blur(4px)',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'var(--bg-2)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '28px',
          width: '100%', maxWidth: width, maxHeight: '90vh', overflowY: 'auto',
          animation: 'fadeIn 0.2s ease',
        }}
      >
        {title && <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, marginBottom: 20 }}>{title}</h3>}
        {children}
      </div>
    </div>
  )
}

// ── EmptyState ────────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '60px 20px' }}>
      {Icon && (
        <div style={{ display: 'inline-flex', padding: 16, borderRadius: '50%', background: 'var(--bg-3)', marginBottom: 16 }}>
          <Icon size={28} color="var(--text-3)" />
        </div>
      )}
      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, color: 'var(--text-2)', marginBottom: 8 }}>{title}</h3>
      {description && <p style={{ fontSize: 14, color: 'var(--text-3)', marginBottom: 20, maxWidth: 300, margin: '0 auto 20px' }}>{description}</p>}
      {action}
    </div>
  )
}

// ── Table ─────────────────────────────────────────────────────
export function Table({ columns, data, loading }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border)' }}>
            {columns.map(col => (
              <th key={col.key} style={{
                textAlign: 'left', padding: '10px 14px',
                color: 'var(--text-3)', fontWeight: 500,
                fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em',
                whiteSpace: 'nowrap',
              }}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array(5).fill(0).map((_, i) => (
              <tr key={i}>
                {columns.map(col => (
                  <td key={col.key} style={{ padding: '12px 14px' }}>
                    <div className="skeleton" style={{ height: 16, width: '80%' }} />
                  </td>
                ))}
              </tr>
            ))
          ) : data.length === 0 ? (
            <tr><td colSpan={columns.length} style={{ textAlign: 'center', padding: 40, color: 'var(--text-3)' }}>No data found</td></tr>
          ) : (
            data.map((row, i) => (
              <tr key={row.id || i} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-3)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                {columns.map(col => (
                  <td key={col.key} style={{ padding: '12px 14px', color: 'var(--text-2)' }}>
                    {col.render ? col.render(row[col.key], row) : row[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

// ── Pagination ────────────────────────────────────────────────
export function Pagination({ page, total, perPage, onChange }) {
  const totalPages = Math.ceil(total / perPage)
  if (totalPages <= 1) return null
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center', marginTop: 20 }}>
      <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>← Prev</Button>
      <span style={{ fontSize: 13, color: 'var(--text-2)' }}>Page {page} of {totalPages}</span>
      <Button variant="ghost" size="sm" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Next →</Button>
    </div>
  )
}

// ── Input ─────────────────────────────────────────────────────
export function Input({ label, error, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-2)' }}>{label}</label>}
      <input {...props} style={{ borderColor: error ? 'var(--red)' : undefined, ...props.style }} />
      {error && <span style={{ fontSize: 12, color: 'var(--red)' }}>{error}</span>}
    </div>
  )
}

// ── Textarea ──────────────────────────────────────────────────
export function Textarea({ label, error, rows = 4, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-2)' }}>{label}</label>}
      <textarea rows={rows} {...props} style={{ resize: 'vertical', borderColor: error ? 'var(--red)' : undefined, ...props.style }} />
      {error && <span style={{ fontSize: 12, color: 'var(--red)' }}>{error}</span>}
    </div>
  )
}

// ── Select ────────────────────────────────────────────────────
export function Select({ label, error, children, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-2)' }}>{label}</label>}
      <select {...props}>{children}</select>
      {error && <span style={{ fontSize: 12, color: 'var(--red)' }}>{error}</span>}
    </div>
  )
}

// ── Toggle ────────────────────────────────────────────────────
export function Toggle({ checked, onChange, label }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', userSelect: 'none' }}>
      <div
        onClick={() => onChange(!checked)}
        style={{
          width: 40, height: 22, borderRadius: 999,
          background: checked ? 'var(--accent)' : 'var(--bg-4)',
          border: '1px solid var(--border)',
          position: 'relative', transition: 'background 0.2s', cursor: 'pointer',
        }}
      >
        <div style={{
          position: 'absolute', top: 2,
          left: checked ? 18 : 2,
          width: 16, height: 16, borderRadius: '50%',
          background: '#fff',
          transition: 'left 0.2s',
          boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
        }} />
      </div>
      {label && <span style={{ fontSize: 13, color: 'var(--text-2)' }}>{label}</span>}
    </label>
  )
}
