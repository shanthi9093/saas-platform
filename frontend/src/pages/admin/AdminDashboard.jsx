import React, { useEffect, useState } from 'react'
import { adminApi } from '../../api/client'
import { StatCard, Card, Badge, Button, Spinner } from '../../components/ui'
import {
  Users, DollarSign, FileText, TrendingUp,
  Activity, UserCheck, Clock, Download,
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'

const COLORS = ['#7c6aff', '#22c55e', '#f59e0b', '#ef4444']

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'var(--bg-3)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius-sm)', padding: '10px 14px', fontSize: 12,
    }}>
      <p style={{ color: 'var(--text-2)', marginBottom: 4 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, fontWeight: 600 }}>{p.name}: {p.value}</p>
      ))}
    </div>
  )
}

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null)
  const [revenue, setRevenue] = useState([])
  const [userGrowth, setUserGrowth] = useState([])
  const [subStats, setSubStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [seeding, setSeeding] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const [s, r, u, ss] = await Promise.all([
        adminApi.summary(),
        adminApi.revenue(30),
        adminApi.userGrowth(30),
        adminApi.subscriptionStats(),
      ])
      setSummary(s.data)
      setRevenue(r.data)
      setUserGrowth(u.data)
      setSubStats(ss.data)
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const seed = async () => {
    setSeeding(true)
    try { await adminApi.seed(); await load() } catch (e) { alert(e.response?.data?.detail || 'Seed failed') }
    setSeeding(false)
  }

  useEffect(() => { load() }, [])

  const pieData = subStats ? [
    { name: 'Active', value: subStats.active },
    { name: 'Expired', value: subStats.expired },
    { name: 'Pending', value: subStats.pending },
    { name: 'Cancelled', value: subStats.cancelled },
  ].filter(d => d.value > 0) : []

  return (
    <div style={{ animation: 'fadeIn 0.3s ease' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28, gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em', marginBottom: 4 }}>
            Admin Dashboard
          </h1>
          <p style={{ color: 'var(--text-3)', fontSize: 14 }}>Platform overview and analytics</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Button variant="secondary" size="sm" onClick={seed} loading={seeding}>
            <Activity size={14} /> Seed Demo Data
          </Button>
          <Button variant="secondary" size="sm" onClick={load} loading={loading}>
            <TrendingUp size={14} /> Refresh
          </Button>
        </div>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 28 }}>
        <StatCard
          label="Total Users" value={summary?.total_users ?? '—'}
          icon={Users} color="accent"
          sub={`+${summary?.new_users_today ?? 0} today`}
        />
        <StatCard
          label="Active Subs" value={summary?.active_subscriptions ?? '—'}
          icon={UserCheck} color="green"
        />
        <StatCard
          label="Total Revenue" value={summary ? `$${summary.total_revenue.toFixed(2)}` : '—'}
          icon={DollarSign} color="yellow"
        />
        <StatCard
          label="Content Posts" value={summary?.content_count ?? '—'}
          icon={FileText} color="cyan"
        />
        <StatCard
          label="Creators" value={summary?.total_creators ?? '—'}
          icon={Activity} color="accent"
        />
        <StatCard
          label="New This Week" value={summary?.new_users_this_week ?? '—'}
          icon={Clock} color="cyan"
          sub="user signups"
        />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 20 }}>
        {/* Revenue chart */}
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15 }}>Revenue (30 days)</h3>
            <Badge color="green">Live</Badge>
          </div>
          {loading ? (
            <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Spinner /></div>
          ) : revenue.length === 0 ? (
            <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)', fontSize: 13 }}>
              No revenue data yet. Seed demo data to populate.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={revenue} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7c6aff" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#7c6aff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="date" tick={{ fill: 'var(--text-3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" stroke="#7c6aff" strokeWidth={2} fill="url(#colorRevenue)" name="Revenue ($)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* Pie chart */}
        <Card>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15, marginBottom: 20 }}>Subscription Status</h3>
          {loading ? (
            <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Spinner /></div>
          ) : pieData.length === 0 ? (
            <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)', fontSize: 13, textAlign: 'center' }}>
              No subscription data yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="none" />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: 'var(--text-2)' }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      {/* User growth bar chart */}
      <Card>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 15, marginBottom: 20 }}>User Growth (30 days)</h3>
        {loading ? (
          <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Spinner /></div>
        ) : userGrowth.length === 0 ? (
          <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)', fontSize: 13 }}>
            No user growth data yet. Seed demo data to see charts.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={userGrowth} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: 'var(--text-3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-3)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="users" fill="#7c6aff" radius={[4, 4, 0, 0]} name="New Users" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>
    </div>
  )
}
