import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import useAuthStore from './store/authStore'

// Layout
import AppLayout from './components/layout/AppLayout'
import ProtectedRoute from './components/layout/ProtectedRoute'

// Public
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'

// Content (public/shared)
import ContentBrowse from './pages/content/ContentBrowse'
import ContentDetail from './pages/content/ContentDetail'
import { SubscriptionSuccess, SubscriptionCancel } from './pages/content/SubscriptionPages'

// Admin
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminUsers from './pages/admin/AdminUsers'
import AdminContent from './pages/admin/AdminContent'
import AdminSubscriptions from './pages/admin/AdminSubscriptions'

// Creator
import CreatorDashboard from './pages/creator/CreatorDashboard'
import CreatorContentList from './pages/creator/CreatorContentList'
import ContentForm from './pages/creator/ContentForm'

// Subscriber
import SubscriberDashboard from './pages/subscriber/SubscriberDashboard'
import SubscriberSubscriptions from './pages/subscriber/SubscriberSubscriptions'

function RootRedirect() {
  const { user } = useAuthStore()
  if (!user) return <Navigate to="/landing" replace />
  if (user.role === 'admin') return <Navigate to="/admin" replace />
  if (user.role === 'creator') return <Navigate to="/creator" replace />
  return <Navigate to="/subscriber" replace />
}

export default function App() {
  return (
    <Routes>
      {/* Root redirect */}
      <Route path="/" element={<RootRedirect />} />

      {/* Public */}
      <Route path="/landing" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/subscription/success" element={<SubscriptionSuccess />} />
      <Route path="/subscription/cancel" element={<SubscriptionCancel />} />

      {/* Authenticated app shell */}
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>

        {/* Shared: content browsing */}
        <Route path="/home" element={<ContentBrowse />} />
        <Route path="/content/:id" element={<ContentDetail />} />

        {/* Admin routes */}
        <Route path="/admin" element={
          <ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>
        } />
        <Route path="/admin/users" element={
          <ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>
        } />
        <Route path="/admin/content" element={
          <ProtectedRoute roles={['admin']}><AdminContent /></ProtectedRoute>
        } />
        <Route path="/admin/subscriptions" element={
          <ProtectedRoute roles={['admin']}><AdminSubscriptions /></ProtectedRoute>
        } />

        {/* Creator routes */}
        <Route path="/creator" element={
          <ProtectedRoute roles={['creator', 'admin']}><CreatorDashboard /></ProtectedRoute>
        } />
        <Route path="/creator/content" element={
          <ProtectedRoute roles={['creator', 'admin']}><CreatorContentList /></ProtectedRoute>
        } />
        <Route path="/creator/content/new" element={
          <ProtectedRoute roles={['creator', 'admin']}><ContentForm /></ProtectedRoute>
        } />
        <Route path="/creator/content/:id/edit" element={
          <ProtectedRoute roles={['creator', 'admin']}><ContentForm /></ProtectedRoute>
        } />

        {/* Subscriber routes */}
        <Route path="/subscriber" element={
          <ProtectedRoute roles={['subscriber', 'creator', 'admin']}><SubscriberDashboard /></ProtectedRoute>
        } />
        <Route path="/subscriber/subscriptions" element={
          <ProtectedRoute roles={['subscriber', 'creator', 'admin']}><SubscriberSubscriptions /></ProtectedRoute>
        } />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
