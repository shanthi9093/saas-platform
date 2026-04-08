import React, { useState } from 'react'
import { NavLink, useNavigate, Outlet } from 'react-router-dom'
import {
  LayoutDashboard, FileText, Users, CreditCard,
  Settings, LogOut, Menu, X, Shield, Zap,
  TrendingUp, BookOpen, Star, ChevronRight,
  Bell, Search,
} from 'lucide-react'
import useAuthStore from '../../store/authStore'
import { Avatar, Badge, Button } from '../ui'

const NAV_ADMIN = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/content', label: 'Content', icon: FileText },
  { to: '/admin/subscriptions', label: 'Subscriptions', icon: CreditCard },
]

const NAV_CREATOR = [
  { to: '/creator', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/creator/content', label: 'My Content', icon: BookOpen },
  { to: '/creator/content/new', label: 'New Post', icon: Zap },
]

const NAV_SUBSCRIBER = [
  { to: '/home', label: 'Explore', icon: Search, end: true },
  { to: '/subscriber', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/subscriber/subscriptions', label: 'Subscriptions', icon: Star },
]

const ROLE_LABELS = { admin: 'Admin', creator: 'Creator', subscriber: 'Member' }
const ROLE_COLORS = { admin: 'red', creator: 'accent', subscriber: 'cyan' }

export default function AppLayout() {
  const { user, logout, isAdmin, isCreator } = useAuthStore()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navLinks = isAdmin() ? NAV_ADMIN : isCreator() ? NAV_CREATOR : NAV_SUBSCRIBER

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
            zIndex: 40, backdropFilter: 'blur(2px)',
          }}
        />
      )}

      {/* Sidebar */}
      <aside style={{
        width: 240, flexShrink: 0,
        background: 'var(--bg-2)',
        borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column',
        position: 'fixed', top: 0, bottom: 0, left: 0,
        zIndex: 50,
        transform: sidebarOpen ? 'translateX(0)' : undefined,
        transition: 'transform 0.25s ease',
      }}
        className="sidebar"
      >
        {/* Logo */}
        <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 10,
              background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Zap size={18} color="#fff" fill="#fff" />
            </div>
            <div>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 18, letterSpacing: '-0.02em' }}>
                SAAS
              </span>
              <p style={{ fontSize: 10, color: 'var(--text-3)', marginTop: -2 }}>Content Platform</p>
            </div>
          </div>
        </div>

        {/* Role indicator */}
        <div style={{ padding: '12px 20px 8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Shield size={11} color="var(--text-3)" />
            <span style={{ fontSize: 10, color: 'var(--text-3)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>
              {ROLE_LABELS[user?.role]}
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding: '4px 12px', flex: 1 }}>
          {navLinks.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to} to={to} end={end}
              onClick={() => setSidebarOpen(false)}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 12px', borderRadius: 'var(--radius-sm)',
                marginBottom: 2, fontSize: 13.5, fontWeight: isActive ? 600 : 400,
                color: isActive ? 'var(--text)' : 'var(--text-2)',
                background: isActive ? 'var(--bg-4)' : 'transparent',
                transition: 'all 0.15s',
                textDecoration: 'none',
              })}
            >
              {({ isActive }) => (
                <>
                  <Icon size={16} color={isActive ? 'var(--accent)' : 'var(--text-3)'} />
                  {label}
                  {isActive && <ChevronRight size={12} style={{ marginLeft: 'auto', color: 'var(--text-3)' }} />}
                </>
              )}
            </NavLink>
          ))}

          {/* Browse content for everyone */}
          {!isAdmin() && (
            <NavLink
              to="/home"
              onClick={() => setSidebarOpen(false)}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '9px 12px', borderRadius: 'var(--radius-sm)',
                marginBottom: 2, fontSize: 13.5, fontWeight: isActive ? 600 : 400,
                color: isActive ? 'var(--text)' : 'var(--text-2)',
                background: isActive ? 'var(--bg-4)' : 'transparent',
                transition: 'all 0.15s', textDecoration: 'none',
              })}
            >
              {({ isActive }) => (
                <>
                  <TrendingUp size={16} color={isActive ? 'var(--accent)' : 'var(--text-3)'} />
                  Browse
                  {isActive && <ChevronRight size={12} style={{ marginLeft: 'auto', color: 'var(--text-3)' }} />}
                </>
              )}
            </NavLink>
          )}
        </nav>

        {/* User section */}
        <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <Avatar user={user} size={32} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.full_name || user?.username}
              </p>
              <Badge color={ROLE_COLORS[user?.role] || 'default'} size="sm">{ROLE_LABELS[user?.role]}</Badge>
            </div>
          </div>
          <button
            onClick={handleLogout}
            style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 8,
              padding: '8px 10px', borderRadius: 'var(--radius-sm)',
              background: 'transparent', color: 'var(--text-3)',
              fontSize: 13, cursor: 'pointer', border: 'none',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; e.currentTarget.style.color = 'var(--red)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-3)' }}
          >
            <LogOut size={14} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div style={{ flex: 1, marginLeft: 240, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {/* Top bar */}
        <header style={{
          height: 56, borderBottom: '1px solid var(--border)',
          background: 'var(--bg-2)', display: 'flex', alignItems: 'center',
          padding: '0 24px', gap: 12, position: 'sticky', top: 0, zIndex: 30,
        }}>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{ background: 'none', border: 'none', color: 'var(--text-2)', cursor: 'pointer', display: 'none' }}
            className="menu-btn"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div style={{ flex: 1 }} />
          <Bell size={18} color="var(--text-3)" style={{ cursor: 'pointer' }} />
          <Avatar user={user} size={30} />
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: '28px 32px', maxWidth: 1400, width: '100%' }}>
          <Outlet />
        </main>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .sidebar { transform: translateX(-100%); }
          .sidebar.open { transform: translateX(0); }
          .menu-btn { display: flex !important; }
          main { padding: 20px 16px !important; }
          div[style*="marginLeft: 240"] { margin-left: 0 !important; }
        }
      `}</style>
    </div>
  )
}
