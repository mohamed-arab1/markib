import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Users, Ship, Ticket, DollarSign, TrendingUp, MapPin, 
  Plus, Pencil, Trash2, X, Check, Upload, Image as ImageIcon,
  Calendar, Clock, ChevronLeft, ChevronRight, Anchor, Eye, EyeOff,
  Settings, MessageSquare, Star, FileText, LogIn, Menu,
  UserPlus, Shield, HeadphonesIcon, Bell, Heart, Ban, Percent,
  AlertCircle, Send, Search, Filter, LayoutDashboard, Waves,
  ChevronDown, Sparkles, Crown, Zap, Camera, RefreshCw,
  Download, Database, Mail, HardDrive, Server, Activity, FileCode, CheckCircle, XCircle,
  User, Phone
} from 'lucide-react'
import api from '../lib/axios'
import { useSettings } from '../contexts/SettingsContext'
import { showDeleteConfirm, showSuccess, showError, showWarning, showInfo, showConfirm } from '../lib/swal'
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import { useAuth } from '../context/AuthContext'
import PageTransition from '../components/PageTransition'
import { getNotificationConfig, getNotificationLink } from '../lib/notificationHelpers'

// Sidebar sections with colors
const SIDEBAR_SECTIONS = [
  {
    title: 'الرئيسية',
    items: [
      { id: 'dashboard', label: 'لوحة التحكم', icon: LayoutDashboard, color: 'from-violet-500 to-purple-600' },
      { id: 'notifications', label: 'الإشعارات', icon: Bell, color: 'from-rose-500 to-pink-600' },
    ]
  },
  {
    title: 'إدارة المحتوى',
    items: [
      { id: 'trips', label: 'الرحلات', icon: Ship, color: 'from-teal-500 to-cyan-600' },
      { id: 'locations', label: 'المواقع', icon: MapPin, color: 'from-emerald-500 to-green-600' },
      { id: 'vessels', label: 'المراكب', icon: Anchor, color: 'from-blue-500 to-indigo-600' },
      { id: 'offers', label: 'العروض والخصومات', icon: Percent, color: 'from-amber-500 to-orange-600' },
    ]
  },
  {
    title: 'العملاء',
    items: [
      { id: 'bookings', label: 'الحجوزات', icon: Ticket, color: 'from-amber-500 to-orange-600' },
      { id: 'cancelled', label: 'الملغاة', icon: Ban, color: 'from-rose-500 to-red-600' },
      { id: 'users', label: 'المستخدمين', icon: Users, color: 'from-sky-500 to-blue-600' },
      { id: 'reviews', label: 'التقييمات', icon: Star, color: 'from-yellow-500 to-amber-600' },
    ]
  },
  {
    title: 'الدعم الفني',
    items: [
      { id: 'support', label: 'تذاكر الدعم', icon: HeadphonesIcon, color: 'from-pink-500 to-rose-600' },
      { id: 'chats', label: 'الدردشات', icon: MessageSquare, color: 'from-fuchsia-500 to-pink-600' },
    ]
  },
  {
    title: 'الإعدادات',
    items: [
      { id: 'settings', label: 'إعدادات عامة', icon: Settings, color: 'from-slate-500 to-gray-600' },
      { id: 'admins', label: 'إضافة مدير', icon: UserPlus, color: 'from-indigo-500 to-violet-600' },
      { id: 'policies', label: 'السياسات', icon: FileText, color: 'from-cyan-500 to-teal-600' },
      { id: 'logs', label: 'سجل الدخول', icon: LogIn, color: 'from-orange-500 to-red-600' },
    ]
  },
]

// عرض الأقسام حسب الدور: المدير فقط يرى كل شيء، فريق الدعم يرى الدعم الفني فقط (تذاكر + دردشات)
const SUPPORT_ONLY_SECTIONS = [
  { title: 'الرئيسية', items: [
    { id: 'dashboard', label: 'لوحة التحكم', icon: LayoutDashboard, color: 'from-violet-500 to-purple-600' },
    { id: 'notifications', label: 'الإشعارات', icon: Bell, color: 'from-rose-500 to-pink-600' },
  ] },
  { title: 'الدعم الفني', items: [
    { id: 'support', label: 'تذاكر الدعم', icon: HeadphonesIcon, color: 'from-pink-500 to-rose-600' },
    { id: 'chats', label: 'الدردشات', icon: MessageSquare, color: 'from-fuchsia-500 to-pink-600' },
  ] },
]

function getSidebarSectionsForRole(role) {
  const normalizedRole = (role || '').toLowerCase()
  // فقط المدير (admin) يرى الحجوزات، المستخدمين، التقييمات، إضافة مدير، الإعدادات، إلخ
  if (normalizedRole === 'admin') return SIDEBAR_SECTIONS
  // فريق الدعم وأي دور آخر يرى فقط الرئيسية + الدعم الفني (تذاكر + دردشات)
  return SUPPORT_ONLY_SECTIONS
}

export default function Admin() {
  const { user } = useAuth()
  const siteSettings = useSettings()
  const userRole = (user?.role || '').toLowerCase()
  const isSupport = userRole !== 'admin' // كل من ليس مديراً = يعامل كدعم (قائمة محدودة)
  const sidebarSections = getSidebarSectionsForRole(user?.role)
  const [searchParams, setSearchParams] = useSearchParams()
  const tabFromUrl = searchParams.get('tab')
  const [activeTab, setActiveTab] = useState(() => {
    if (tabFromUrl === 'notifications') return 'notifications'
    return isSupport ? 'support' : 'dashboard'
  })
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [expandedSections, setExpandedSections] = useState(isSupport ? ['الرئيسية', 'الدعم الفني'] : ['الرئيسية', 'إدارة المحتوى', 'العملاء', 'الدعم الفني', 'الإعدادات'])

  useEffect(() => {
    if (tabFromUrl === 'notifications') {
      setActiveTab('notifications')
    }
  }, [tabFromUrl])

  const defaultTab = isSupport ? 'support' : 'dashboard'
  const setActiveTabAndUrl = (tab) => {
    setActiveTab(tab)
    setSearchParams(tab === defaultTab ? {} : { tab })
  }

  // فريق الدعم لا يصل لصفحة إضافة مدير - إعادة توجيه لتذاكر الدعم
  useEffect(() => {
    if (isSupport && activeTab === 'admins') {
      setActiveTab('support')
    }
  }, [isSupport, activeTab])

  const toggleSection = (title) => {
    setExpandedSections(prev => 
      prev.includes(title) ? prev.filter(t => t !== title) : [...prev, title]
    )
  }

  return (
    <PageTransition>
      <div className="flex min-h-[calc(100vh-8rem)]">
        {/* Professional Sidebar */}
        <motion.aside
          initial={false}
          animate={{ width: sidebarOpen ? 400 : 80 }}
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="relative flex-shrink-0 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 overflow-hidden"
        >
          {/* Decorative Background Elements */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-teal-500/10 rounded-full blur-3xl" />
            <div className="absolute top-1/2 -left-24 w-48 h-48 bg-violet-500/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-24 right-0 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl" />
          </div>

          {/* Logo & Toggle Section */}
          <div className="relative p-4 border-b border-white/10">
            <div className="flex items-center justify-between">
              {sidebarOpen ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-teal-500/20 shadow-lg shadow-teal-500/25">
                    <img 
                      src="/t9.jpeg" 
                      alt="Logo" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h2 className="font-bold text-white text-lg">{siteSettings?.settings?.site_name || 'Markeb'}</h2>
                    <p className="text-xs text-slate-400">لوحة التحكم</p>
                  </div>
                </motion.div>
              ) : (
                <div className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-teal-500/20 shadow-lg shadow-teal-500/25 mx-auto">
                  <img 
                    src="/t9.jpeg" 
                    alt="Logo" 
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className={`p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all ${!sidebarOpen ? 'absolute left-1/2 -translate-x-1/2 bottom-4' : ''}`}
              >
                <Menu className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* User Profile Card */}
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.02, y: -2 }}
              className="relative mx-4 mt-4 p-4 rounded-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 backdrop-blur-sm cursor-pointer group overflow-hidden transition-all duration-300 hover:border-teal-500/30 hover:shadow-lg hover:shadow-teal-500/10"
            >
              {/* Hover Glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-teal-500/0 to-cyan-500/0 group-hover:from-teal-500/10 group-hover:to-cyan-500/5 transition-all duration-300" />
              
              {/* Shine Effect */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
              </div>
              
              <div className="relative flex items-center gap-3">
                <div className="relative">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center text-white font-bold text-lg shadow-lg group-hover:shadow-teal-500/40 transition-shadow duration-300">
                    {user?.name?.charAt(0) || 'A'}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-slate-900 group-hover:scale-110 transition-transform duration-300">
                    <div className="absolute inset-0 bg-emerald-400 rounded-full animate-ping opacity-50" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white truncate group-hover:text-teal-300 transition-colors duration-300">{user?.name || 'المدير'}</p>
                  <div className="flex items-center gap-1 text-xs text-slate-400">
                    <Crown className="w-3 h-3 text-amber-400 group-hover:scale-110 transition-transform duration-300" />
                    <span>{user?.role === 'admin' ? 'مدير' : 'دعم فني'}</span>
                  </div>
                </div>
                <ChevronLeft className="w-4 h-4 text-slate-500 opacity-0 group-hover:opacity-100 group-hover:-translate-x-1 transition-all duration-300" />
              </div>
            </motion.div>
          )}

          {/* Navigation */}
          <nav className="relative p-3 mt-2 space-y-2 overflow-y-auto max-h-[calc(100vh-16rem)] sidebar-scroll">
            {sidebarSections.map((section) => (
              <div key={section.title} className="mb-2">
                {sidebarOpen && (
                  <button
                    onClick={() => toggleSection(section.title)}
                    className="w-full flex items-center justify-between px-3 py-2 text-xs font-bold text-slate-500 uppercase tracking-wider hover:text-slate-400 transition-colors"
                  >
                    <span>{section.title}</span>
                    <motion.div
                      animate={{ rotate: expandedSections.includes(section.title) ? 0 : -90 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </motion.div>
                  </button>
                )}
                
                <AnimatePresence>
                  {(expandedSections.includes(section.title) || !sidebarOpen) && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-1 overflow-hidden"
                    >
                      {section.items.map((item) => {
                        const isActive = activeTab === item.id
                        return (
                          <motion.button
                            key={item.id}
                            onClick={() => setActiveTabAndUrl(item.id)}
                            whileHover={{ x: sidebarOpen ? 6 : 0, scale: 1.02 }}
                            whileTap={{ scale: 0.97 }}
                            className={`relative w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 group overflow-hidden ${
                              isActive
                                ? 'text-white shadow-2xl'
                                : 'text-slate-400 hover:text-white'
                            }`}
                            style={{
                              background: isActive 
                                ? `linear-gradient(135deg, var(--tw-gradient-from), var(--tw-gradient-to))`
                                : 'transparent'
                            }}
                          >
                            {/* Background Gradient for Active */}
                            {isActive && (
                              <div className={`absolute inset-0 bg-gradient-to-r ${item.color} opacity-100`} />
                            )}
                            
                            {/* Hover Glow Background */}
                            <div className={`absolute inset-0 bg-gradient-to-r ${item.color} opacity-0 group-hover:opacity-20 transition-opacity duration-300 rounded-2xl`} />
                            
                            {/* Shine Effect on Hover */}
                            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                            </div>

                            {/* Active Indicator Bar */}
                            {isActive && (
                              <motion.div
                                layoutId="activeIndicator"
                                className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-10 bg-white rounded-l-full shadow-lg shadow-white/50"
                              />
                            )}
                            
                            {/* Icon Container */}
                            <div className={`relative flex-shrink-0 p-2.5 rounded-xl transition-all duration-300 ${
                              isActive 
                                ? 'bg-white/25 shadow-lg' 
                                : 'bg-white/5 group-hover:bg-white/15 group-hover:shadow-lg'
                            }`}>
                              <item.icon className={`w-5 h-5 transition-transform duration-300 ${isActive ? '' : 'group-hover:scale-110'}`} />
                              
                              {/* Icon Glow */}
                              <div className={`absolute inset-0 rounded-xl bg-gradient-to-br ${item.color} opacity-0 ${isActive ? '' : 'group-hover:opacity-30'} blur-sm transition-opacity duration-300`} />
                            </div>
                            
                            {/* Label */}
                            {sidebarOpen && (
                              <motion.span
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="relative font-semibold text-sm tracking-wide"
                              >
                                {item.label}
                              </motion.span>
                            )}

                            {/* Active Badge */}
                            {isActive && sidebarOpen && (
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="relative mr-auto flex items-center gap-1 px-2 py-1 rounded-full bg-white/20 backdrop-blur-sm"
                              >
                                <Sparkles className="w-3 h-3 text-white" />
                              </motion.div>
                            )}
                            
                            {/* Hover Arrow */}
                            {!isActive && sidebarOpen && (
                              <ChevronLeft className="relative w-4 h-4 mr-auto opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                            )}
                          </motion.button>
                        )
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </nav>

          {/* Bottom Stats Card */}
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10 bg-gradient-to-t from-slate-950 via-slate-950/95 to-transparent"
            >
              <motion.div 
                whileHover={{ scale: 1.02, y: -4 }}
                className="p-4 rounded-2xl bg-gradient-to-br from-teal-500/20 to-cyan-500/10 border border-teal-500/20 cursor-pointer group overflow-hidden relative transition-all duration-300 hover:border-teal-400/40 hover:shadow-xl hover:shadow-teal-500/20"
              >
                {/* Animated Background Glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-teal-500/0 to-cyan-500/0 group-hover:from-teal-500/20 group-hover:to-cyan-500/10 transition-all duration-500" />
                
                {/* Shine Effect */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                </div>
                
                <div className="relative">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-teal-500/30 group-hover:bg-teal-500/40 transition-colors duration-300">
                        <Zap className="w-4 h-4 text-teal-400 group-hover:text-teal-300 transition-colors duration-300" />
                      </div>
                      <span className="text-sm font-semibold text-white group-hover:text-teal-200 transition-colors duration-300">حالة النظام</span>
                    </div>
                    <ChevronDown className="w-4 h-4 text-slate-500 group-hover:text-teal-400 group-hover:rotate-180 transition-all duration-300" />
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-3 rounded-full bg-white/10 overflow-hidden group-hover:bg-white/15 transition-colors duration-300">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: '85%' }}
                        transition={{ duration: 1.5, delay: 0.5, ease: 'easeOut' }}
                        className="h-full rounded-full bg-gradient-to-r from-teal-400 via-cyan-400 to-teal-400 bg-[length:200%_100%] group-hover:animate-pulse relative"
                      >
                        {/* Shimmer effect */}
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                      </motion.div>
                    </div>
                    <span className="text-sm text-teal-400 font-bold group-hover:text-teal-300 transition-colors duration-300">85%</span>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-3">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <p className="text-xs text-slate-400 group-hover:text-slate-300 transition-colors duration-300">جميع الخدمات تعمل بشكل طبيعي</p>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </motion.aside>

        {/* Main Content */}
        <main className="flex-1 p-8 overflow-auto bg-slate-100/50 dark:bg-slate-950/80">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === 'dashboard' && <DashboardTab onNavigate={setActiveTabAndUrl} isSupport={isSupport} />}
              {activeTab === 'notifications' && <AdminNotificationsTab onNavigate={setActiveTabAndUrl} />}
              {activeTab === 'trips' && <TripsTab />}
              {activeTab === 'offers' && <OffersTab />}
              {activeTab === 'locations' && <LocationsTab />}
              {activeTab === 'vessels' && <VesselsTab />}
              {activeTab === 'bookings' && <BookingsTab />}
              {activeTab === 'cancelled' && <CancelledBookingsTab />}
              {activeTab === 'users' && <UsersTab />}
              {activeTab === 'reviews' && <ReviewsTab />}
              {activeTab === 'support' && <SupportTab />}
              {activeTab === 'chats' && <ChatsTab />}
              {activeTab === 'settings' && <SettingsTab />}
              {activeTab === 'admins' && !isSupport && <AddAdminTab />}
              {activeTab === 'policies' && <PoliciesTab />}
              {activeTab === 'logs' && <LoginLogsTab />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </PageTransition>
  )
}

// ==================== Revenue Charts Component ====================
function RevenueCharts({ stats }) {
  const [revenuePeriod, setRevenuePeriod] = useState('daily')
  const [bookingsPeriod, setBookingsPeriod] = useState('daily')

  const getRevenueData = () => {
    switch (revenuePeriod) {
      case 'daily':
        return stats?.daily_revenue?.map(d => ({ name: d.name, إيرادات: d.revenue })) || []
      case 'weekly':
        return stats?.weekly_revenue?.map(d => ({ name: d.name, إيرادات: d.revenue })) || []
      case 'monthly':
        return stats?.monthly_revenue?.map(d => ({ name: d.name, إيرادات: d.revenue })) || []
      case 'yearly':
        return stats?.yearly_revenue?.map(d => ({ name: d.name, إيرادات: d.revenue })) || []
      default:
        return []
    }
  }

  const getBookingsData = () => {
    switch (bookingsPeriod) {
      case 'daily':
        return stats?.daily_bookings?.map(d => ({ name: d.name, حجوزات: d.count })) || []
      case 'weekly':
        return stats?.weekly_bookings?.map(d => ({ name: d.name, حجوزات: d.count })) || []
      case 'monthly':
        return stats?.monthly_bookings?.map(d => ({ name: d.name, حجوزات: d.count })) || []
      case 'yearly':
        return stats?.yearly_bookings?.map(d => ({ name: d.name, حجوزات: d.count })) || []
      default:
        return []
    }
  }

  const getTotalRevenue = () => {
    const data = getRevenueData()
    return data.reduce((sum, item) => sum + (item.إيرادات || 0), 0)
  }

  const getTotalBookings = () => {
    const data = getBookingsData()
    return data.reduce((sum, item) => sum + (item.حجوزات || 0), 0)
  }

  const periodLabels = {
    daily: 'يومي',
    weekly: 'أسبوعي',
    monthly: 'شهري',
    yearly: 'سنوي'
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2 mt-8">
      {/* Revenue Chart */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.4 }}
        className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 shadow-xl"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600">
              <DollarSign className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">الإيرادات</h3>
              <p className="text-sm text-slate-500">{getTotalRevenue().toLocaleString()} ج.م إجمالي</p>
            </div>
          </div>
          <div className="flex gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            {['daily', 'weekly', 'monthly', 'yearly'].map(period => (
              <button
                key={period}
                onClick={() => setRevenuePeriod(period)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  revenuePeriod === period 
                    ? 'bg-emerald-500 text-white shadow-lg' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {periodLabels[period]}
              </button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={getRevenueData()}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={1}/>
                <stop offset="100%" stopColor="#059669" stopOpacity={0.8}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1e293b', 
                border: 'none', 
                borderRadius: '12px',
                color: '#fff'
              }}
              formatter={(value) => [`${value.toLocaleString()} ج.م`, 'الإيرادات']}
            />
            <Bar dataKey="إيرادات" fill="url(#colorRevenue)" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Bookings Chart */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.5 }}
        className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 shadow-xl"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">الحجوزات</h3>
              <p className="text-sm text-slate-500">{getTotalBookings()} حجز إجمالي</p>
            </div>
          </div>
          <div className="flex gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
            {['daily', 'weekly', 'monthly', 'yearly'].map(period => (
              <button
                key={period}
                onClick={() => setBookingsPeriod(period)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  bookingsPeriod === period 
                    ? 'bg-teal-500 text-white shadow-lg' 
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {periodLabels[period]}
              </button>
            ))}
          </div>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={getBookingsData()}>
            <defs>
              <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1e293b', 
                border: 'none', 
                borderRadius: '12px',
                color: '#fff'
              }} 
            />
            <Area type="monotone" dataKey="حجوزات" stroke="#14b8a6" strokeWidth={3} fillOpacity={1} fill="url(#colorBookings)" />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  )
}

// ==================== Revenue Details Modal ====================
function RevenueDetailsModal({ stats, onClose }) {
  const [selectedPeriod, setSelectedPeriod] = useState(null)
  const [periodType, setPeriodType] = useState(null)

  const periods = [
    { 
      id: 'today', 
      label: 'إيرادات اليوم', 
      value: stats?.daily_revenue?.[stats.daily_revenue.length - 1]?.revenue || 0,
      icon: Calendar,
      color: 'from-teal-500 to-cyan-600',
      data: stats?.daily_revenue?.slice(-1) || []
    },
    { 
      id: 'week', 
      label: 'إيرادات الأسبوع', 
      value: stats?.weekly_revenue?.[stats.weekly_revenue.length - 1]?.revenue || 0,
      icon: TrendingUp,
      color: 'from-blue-500 to-indigo-600',
      data: stats?.weekly_revenue?.slice(-1) || []
    },
    { 
      id: 'month', 
      label: 'إيرادات الشهر', 
      value: stats?.monthly_revenue?.[stats.monthly_revenue.length - 1]?.revenue || 0,
      icon: DollarSign,
      color: 'from-emerald-500 to-green-600',
      data: stats?.monthly_revenue?.slice(-1) || []
    },
    { 
      id: 'year', 
      label: 'إيرادات السنة', 
      value: stats?.yearly_revenue?.[stats.yearly_revenue.length - 1]?.revenue || 0,
      icon: Star,
      color: 'from-amber-500 to-orange-600',
      data: stats?.yearly_revenue?.slice(-1) || []
    },
  ]

  const handlePeriodClick = (period) => {
    setSelectedPeriod(period)
    setPeriodType(period.id)
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-l from-emerald-500/10 to-transparent">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center text-white shadow-lg">
                <DollarSign className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">تفاصيل الإيرادات</h2>
                <p className="text-slate-500 dark:text-slate-400">إجمالي: {(stats?.total_revenue || 0).toLocaleString()} ج.م</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
          {!selectedPeriod ? (
            <>
              {/* Period Cards */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                {periods.map((period) => (
                  <motion.button
                    key={period.id}
                    whileHover={{ scale: 1.02, y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handlePeriodClick(period)}
                    className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-right hover:shadow-lg transition-shadow group"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className={`p-3 rounded-xl bg-gradient-to-br ${period.color} text-white group-hover:scale-110 transition-transform`}>
                        <period.icon className="w-6 h-6" />
                      </div>
                      <ChevronLeft className="w-5 h-5 text-slate-400 group-hover:text-teal-500 group-hover:-translate-x-1 transition-all" />
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">{period.label}</p>
                    <p className="text-2xl font-bold text-slate-900 dark:text-white">{period.value.toLocaleString()} ج.م</p>
                  </motion.button>
                ))}
              </div>

              {/* Quick Stats */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-emerald-500/20">
                <h3 className="font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-500" />
                  ملخص سريع
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-500">عدد المدفوعات المكتملة</p>
                    <p className="text-xl font-bold text-emerald-600">{stats?.completed_payments || stats?.total_bookings || 0}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">متوسط قيمة الحجز</p>
                    <p className="text-xl font-bold text-emerald-600">
                      {stats?.total_bookings > 0 
                        ? Math.round((stats?.total_revenue || 0) / stats.total_bookings).toLocaleString() 
                        : 0} ج.م
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <RevenuePaymentsList 
              periodType={periodType} 
              periodLabel={selectedPeriod.label}
              onBack={() => setSelectedPeriod(null)} 
            />
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

// ==================== Revenue Payments List ====================
function RevenuePaymentsList({ periodType, periodLabel, onBack }) {
  const { data: payments, isLoading } = useQuery({
    queryKey: ['revenue-payments', periodType],
    queryFn: () => api.get(`/admin/payments?period=${periodType}`).then(r => r.data),
  })

  const paymentsList = payments?.data || payments || []

  return (
    <div>
      <button 
        onClick={onBack}
        className="flex items-center gap-2 text-teal-600 hover:text-teal-700 mb-4"
      >
        <ChevronRight className="w-5 h-5" />
        رجوع
      </button>

      <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">{periodLabel}</h3>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : paymentsList.length === 0 ? (
        <div className="text-center py-12 text-slate-500">
          <DollarSign className="w-16 h-16 mx-auto mb-4 text-slate-300" />
          <p>لا توجد مدفوعات في هذه الفترة</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
          <table className="w-full">
            <thead className="bg-slate-50 dark:bg-slate-800/50">
              <tr>
                <th className="px-4 py-3 text-right text-sm font-medium">رقم الحجز</th>
                <th className="px-4 py-3 text-right text-sm font-medium">المستخدم</th>
                <th className="px-4 py-3 text-right text-sm font-medium">الرحلة</th>
                <th className="px-4 py-3 text-right text-sm font-medium">المبلغ</th>
                <th className="px-4 py-3 text-right text-sm font-medium">التاريخ</th>
                <th className="px-4 py-3 text-right text-sm font-medium">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {paymentsList.map((payment) => (
                <tr key={payment.id} className="bg-white dark:bg-slate-900">
                  <td className="px-4 py-3 text-sm font-mono">{payment.booking?.booking_reference || '-'}</td>
                  <td className="px-4 py-3 text-sm">{payment.booking?.user?.name || '-'}</td>
                  <td className="px-4 py-3 text-sm">{payment.booking?.trip?.vessel?.name_ar || '-'}</td>
                  <td className="px-4 py-3 text-sm font-bold text-emerald-600">{payment.amount?.toLocaleString()} ج.م</td>
                  <td className="px-4 py-3 text-sm">{new Date(payment.created_at).toLocaleDateString('ar-EG')}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      payment.status === 'completed' ? 'bg-emerald-100 text-emerald-600' :
                      payment.status === 'pending' ? 'bg-amber-100 text-amber-600' :
                      'bg-rose-100 text-rose-600'
                    }`}>
                      {payment.status === 'completed' ? 'مكتمل' : payment.status === 'pending' ? 'قيد الانتظار' : 'فشل'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Total */}
      <div className="mt-4 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-between">
        <span className="font-medium text-emerald-700 dark:text-emerald-400">إجمالي الإيرادات</span>
        <span className="text-2xl font-bold text-emerald-600">
          {paymentsList.reduce((sum, p) => sum + (p.amount || 0), 0).toLocaleString()} ج.م
        </span>
      </div>
    </div>
  )
}

// ==================== Today Bookings Modal ====================
function TodayBookingsModal({ onClose }) {
  const { data: bookings, isLoading } = useQuery({
    queryKey: ['today-bookings'],
    queryFn: () => api.get('/admin/bookings?period=today').then(r => r.data),
  })

  const bookingsList = bookings?.data || bookings || []

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-amber-100 text-amber-600',
      confirmed: 'bg-emerald-100 text-emerald-600',
      cancelled: 'bg-rose-100 text-rose-600',
      completed: 'bg-blue-100 text-blue-600',
    }
    const labels = {
      pending: 'قيد الانتظار',
      confirmed: 'مؤكد',
      cancelled: 'ملغي',
      completed: 'مكتمل',
    }
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || 'bg-slate-100 text-slate-600'}`}>
        {labels[status] || status}
      </span>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-l from-blue-500/10 to-transparent">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg">
                <Calendar className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">حجوزات اليوم</h2>
                <p className="text-slate-500 dark:text-slate-400">
                  الحجوزات التي تمت اليوم {new Date().toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : bookingsList.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <Calendar className="w-16 h-16 mx-auto mb-4 text-slate-300" />
              <p className="text-lg font-medium">لا توجد حجوزات اليوم</p>
              <p className="text-sm mt-2">سيظهر هنا جميع الحجوزات التي تمت اليوم</p>
            </div>
          ) : (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-4 gap-4 mb-6">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-center">
                  <p className="text-2xl font-bold text-slate-900 dark:text-white">{bookingsList.length}</p>
                  <p className="text-sm text-slate-500">إجمالي الحجوزات</p>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 text-center">
                  <p className="text-2xl font-bold text-emerald-600">{bookingsList.filter(b => b.status === 'confirmed').length}</p>
                  <p className="text-sm text-emerald-600">مؤكد</p>
                </div>
                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-900/20 text-center">
                  <p className="text-2xl font-bold text-amber-600">{bookingsList.filter(b => b.status === 'pending').length}</p>
                  <p className="text-sm text-amber-600">قيد الانتظار</p>
                </div>
                <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/20 text-center">
                  <p className="text-2xl font-bold text-blue-600">
                    {bookingsList.reduce((sum, b) => sum + (b.total_price || 0), 0).toLocaleString()} ج.م
                  </p>
                  <p className="text-sm text-blue-600">إجمالي المبلغ</p>
                </div>
              </div>

              {/* Bookings Table */}
              <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                <table className="w-full">
                  <thead className="bg-slate-50 dark:bg-slate-800/50">
                    <tr>
                      <th className="px-4 py-3 text-right text-sm font-medium">رقم الحجز</th>
                      <th className="px-4 py-3 text-right text-sm font-medium">المستخدم</th>
                      <th className="px-4 py-3 text-right text-sm font-medium">الرحلة</th>
                      <th className="px-4 py-3 text-right text-sm font-medium">التاريخ</th>
                      <th className="px-4 py-3 text-right text-sm font-medium">الوقت</th>
                      <th className="px-4 py-3 text-right text-sm font-medium">المبلغ</th>
                      <th className="px-4 py-3 text-right text-sm font-medium">الحالة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {bookingsList.map((booking) => (
                      <tr key={booking.id} className="bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                        <td className="px-4 py-3 text-sm font-mono">{booking.booking_reference || '-'}</td>
                        <td className="px-4 py-3 text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center text-white text-xs font-bold">
                              {booking.user?.name?.charAt(0)}
                            </div>
                            <span>{booking.user?.name || '-'}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm">{booking.trip?.vessel?.name_ar || '-'}</td>
                        <td className="px-4 py-3 text-sm">{booking.booking_date ? new Date(booking.booking_date).toLocaleDateString('ar-EG') : '-'}</td>
                        <td className="px-4 py-3 text-sm">{booking.trip?.start_time || '-'}</td>
                        <td className="px-4 py-3 text-sm font-bold text-emerald-600">{booking.total_price?.toLocaleString()} ج.م</td>
                        <td className="px-4 py-3">{getStatusBadge(booking.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

// ==================== Dashboard Tab ====================
function DashboardTab({ onNavigate, isSupport }) {
  const siteSettings = useSettings()
  const [showRevenueModal, setShowRevenueModal] = useState(false)
  const [showTodayBookingsModal, setShowTodayBookingsModal] = useState(false)
  
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => api.get('/admin/dashboard').then(r => r.data),
    enabled: !isSupport,
  })

  const { data: supportStats } = useQuery({
    queryKey: ['admin-support-stats'],
    queryFn: () => api.get('/admin/support/stats').then(r => r.data).catch(() => null),
  })

  const handleCardClick = (card) => {
    if (card.label === 'الإيرادات') {
      setShowRevenueModal(true)
    } else if (card.label === 'حجوزات اليوم') {
      setShowTodayBookingsModal(true)
    } else if (card.tab && onNavigate) {
      onNavigate(card.tab)
    }
  }

  const allCards = [
    { label: 'المستخدمين', value: stats?.total_users ?? 0, icon: Users, color: 'from-violet-500 to-purple-600', bg: 'bg-violet-500/10', text: 'text-violet-600 dark:text-violet-400', tab: 'users' },
    { label: 'الرحلات', value: stats?.total_trips ?? 0, icon: Ship, color: 'from-teal-500 to-cyan-600', bg: 'bg-teal-500/10', text: 'text-teal-600 dark:text-teal-400', tab: 'trips' },
    { label: 'الحجوزات', value: stats?.total_bookings ?? 0, icon: Ticket, color: 'from-amber-500 to-orange-600', bg: 'bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400', tab: 'bookings' },
    { label: 'الإيرادات', value: `${(stats?.total_revenue ?? 0).toLocaleString()} ج.م`, icon: DollarSign, color: 'from-emerald-500 to-green-600', bg: 'bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400', tab: 'revenue', clickable: true },
    { label: 'حجوزات اليوم', value: stats?.today_bookings ?? 0, icon: TrendingUp, color: 'from-blue-500 to-indigo-600', bg: 'bg-blue-500/10', text: 'text-blue-600 dark:text-blue-400', tab: null, clickable: true },
    { label: 'تذاكر مفتوحة', value: supportStats?.open ?? 0, icon: HeadphonesIcon, color: 'from-rose-500 to-pink-600', bg: 'bg-rose-500/10', text: 'text-rose-600 dark:text-rose-400', tab: 'support' },
    { label: 'تذاكر عاجلة', value: supportStats?.urgent ?? 0, icon: AlertCircle, color: 'from-rose-500 to-red-600', bg: 'bg-rose-500/10', text: 'text-rose-600 dark:text-rose-400', tab: 'support' },
  ]
  const cards = isSupport
    ? allCards.filter((c) => c.tab === 'support' || c.label === 'تذاكر عاجلة')
    : allCards

  if (!isSupport && isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="h-40 rounded-3xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
        ))}
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4"
        >
          <div className="p-3 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 shadow-lg shadow-teal-500/25">
            <LayoutDashboard className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">لوحة التحكم</h1>
            <p className="text-slate-500 dark:text-slate-400">مرحباً بك في لوحة تحكم {siteSettings?.settings?.site_name || 'Markeb'}</p>
          </div>
        </motion.div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: i * 0.08, type: 'spring', stiffness: 100 }}
            whileHover={{ y: -8, scale: 1.02 }}
            onClick={() => handleCardClick(card)}
            className={`group relative p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 shadow-xl shadow-slate-200/50 dark:shadow-slate-950/50 overflow-hidden ${(card.tab || card.clickable) ? 'cursor-pointer' : ''}`}
          >
            {/* Gradient Background Decoration */}
            <div className={`absolute -top-12 -left-12 w-32 h-32 rounded-full bg-gradient-to-br ${card.color} opacity-10 blur-2xl group-hover:opacity-20 transition-opacity`} />
            <div className={`absolute -bottom-8 -right-8 w-24 h-24 rounded-full bg-gradient-to-br ${card.color} opacity-5 blur-xl`} />
            
            <div className="relative">
              {/* Icon */}
              <div className={`inline-flex p-4 rounded-2xl bg-gradient-to-br ${card.color} text-white mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                <card.icon className="w-7 h-7" />
              </div>
              
              {/* Value */}
              <motion.p
                initial={{ scale: 0.5 }}
                animate={{ scale: 1 }}
                transition={{ delay: i * 0.08 + 0.2, type: 'spring' }}
                className="text-4xl font-bold text-slate-900 dark:text-white mb-1"
              >
                {card.value}
              </motion.p>
              
              {/* Label */}
              <p className={`text-sm font-medium ${card.text}`}>{card.label}</p>
              
              {/* Trend Indicator (Decorative) */}
              <div className="absolute top-6 left-6">
                <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${card.bg}`}>
                  <TrendingUp className={`w-3 h-3 ${card.text}`} />
                  <span className={`text-xs font-medium ${card.text}`}>+12%</span>
                </div>
              </div>
              
              {/* Click indicator for clickable cards */}
              {(card.tab || card.clickable) && (
                <div className="absolute bottom-4 left-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ChevronLeft className={`w-5 h-5 ${card.text}`} />
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <RevenueCharts stats={stats} />
      
      {/* Additional Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2 mt-6">
        {/* Booking Status Pie Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 shadow-xl"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600">
              <Ticket className="w-5 h-5 text-white" />
            </div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">حالات الحجوزات</h3>
          </div>
          <div className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={[
                    { name: 'مؤكد', value: stats?.confirmed_bookings || 0, color: '#10b981' },
                    { name: 'قيد الانتظار', value: stats?.pending_bookings || 0, color: '#f59e0b' },
                    { name: 'ملغى', value: stats?.cancelled_bookings || 0, color: '#ef4444' },
                  ]}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  <Cell fill="#10b981" />
                  <Cell fill="#f59e0b" />
                  <Cell fill="#ef4444" />
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1e293b', 
                    border: 'none', 
                    borderRadius: '12px',
                    color: '#fff'
                  }}
                />
                <Legend 
                  verticalAlign="bottom" 
                  height={36}
                  formatter={(value) => <span className="text-slate-600 dark:text-slate-400">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Popular Trips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 shadow-xl"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600">
              <Star className="w-5 h-5 text-white" />
            </div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">أكثر الرحلات طلباً</h3>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart 
              layout="vertical" 
              data={stats?.popular_trips?.length > 0 ? stats.popular_trips.map(t => ({ name: t.name, حجوزات: t.bookings })) : [
                { name: 'لا توجد بيانات', حجوزات: 0 },
              ]}
            >
              <defs>
                <linearGradient id="colorPopular" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity={1}/>
                  <stop offset="100%" stopColor="#f97316" stopOpacity={0.8}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} width={100} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1e293b', 
                  border: 'none', 
                  borderRadius: '12px',
                  color: '#fff'
                }}
              />
              <Bar dataKey="حجوزات" fill="url(#colorPopular)" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="mt-8 p-6 rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 dark:from-slate-800 dark:to-slate-900 text-white"
      >
        <div className="flex items-center gap-3 mb-4">
          <Sparkles className="w-5 h-5 text-amber-400" />
          <h3 className="font-bold text-lg">إجراءات سريعة</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'إضافة رحلة', icon: Plus, color: 'from-teal-500 to-cyan-500' },
            { label: 'عرض الحجوزات', icon: Ticket, color: 'from-amber-500 to-orange-500' },
            { label: 'إدارة المستخدمين', icon: Users, color: 'from-violet-500 to-purple-500' },
            { label: 'الدعم الفني', icon: HeadphonesIcon, color: 'from-rose-500 to-pink-500' },
          ].map((action, i) => (
            <motion.button
              key={action.label}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`p-4 rounded-2xl bg-gradient-to-br ${action.color} flex flex-col items-center gap-2 shadow-lg hover:shadow-xl transition-shadow`}
            >
              <action.icon className="w-6 h-6" />
              <span className="text-sm font-medium">{action.label}</span>
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Revenue Details Modal */}
      <AnimatePresence>
        {showRevenueModal && (
          <RevenueDetailsModal stats={stats} onClose={() => setShowRevenueModal(false)} />
        )}
      </AnimatePresence>

      {/* Today Bookings Modal */}
      <AnimatePresence>
        {showTodayBookingsModal && (
          <TodayBookingsModal onClose={() => setShowTodayBookingsModal(false)} />
        )}
      </AnimatePresence>
    </div>
  )
}

// ==================== Users Tab ====================
function UsersTab() {
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [viewingUser, setViewingUser] = useState(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  // Always filter by role=user to show only regular users
  const { data: usersData, isLoading } = useQuery({
    queryKey: ['admin-users', page, search],
    queryFn: () => api.get(`/admin/users?page=${page}&role=user${search ? `&search=${search}` : ''}`).then(r => r.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/users/${id}`),
    onSuccess: () => queryClient.invalidateQueries(['admin-users']),
  })

  const users = usersData?.data || []

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold">إدارة المستخدمين</h1>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="بحث بالاسم أو البريد..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1) }}
              className="pr-10 pl-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 w-64"
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <LoadingTable rows={5} cols={6} />
      ) : users.length === 0 ? (
        <EmptyState message="لا يوجد مستخدمين" />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3 text-right text-sm font-medium">المستخدم</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">البريد</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">الهاتف</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">الحجوزات</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">تاريخ التسجيل</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {users.map((user) => (
                  <tr 
                    key={user.id} 
                    className="bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                    onClick={() => setViewingUser(user)}
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center text-white font-bold">
                          {user.name?.charAt(0)}
                        </div>
                        <span className="font-medium">{user.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm">{user.email}</td>
                    <td className="px-4 py-3 text-sm">{user.phone || '-'}</td>
                    <td className="px-4 py-3 text-sm font-medium text-teal-600">{user.bookings_count || 0}</td>
                    <td className="px-4 py-3 text-sm">
                      {new Date(user.created_at).toLocaleDateString('ar-EG')}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => setViewingUser(user)}
                          className="p-1.5 rounded-lg hover:bg-teal-100 dark:hover:bg-teal-900/30 text-teal-600"
                          title="عرض التفاصيل"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => { setEditingUser(user); setShowForm(true) }}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600"
                          title="تعديل"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            showDeleteConfirm('هل أنت متأكد من حذف هذا المستخدم؟', 'تأكيد الحذف').then((result) => {
                              if (result.isConfirmed) {
                                deleteMutation.mutate(user.id)
                              }
                            })
                          }}
                          className="p-1.5 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/30 text-rose-600"
                          title="حذف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {usersData?.last_page > 1 && (
            <Pagination currentPage={page} lastPage={usersData.last_page} onPageChange={setPage} />
          )}
        </>
      )}

      <AnimatePresence>
        {showForm && (
          <UserFormModal user={editingUser} onClose={() => setShowForm(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {viewingUser && (
          <UserDetailsModal user={viewingUser} onClose={() => setViewingUser(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}

// ==================== User Details Modal ====================
function UserDetailsModal({ user, onClose }) {
  const { data: userDetails, isLoading } = useQuery({
    queryKey: ['user-details', user.id],
    queryFn: () => api.get(`/admin/users/${user.id}`).then(r => r.data),
  })

  const roleLabels = { user: 'مستخدم', admin: 'مدير', support: 'دعم فني' }
  const roleColors = {
    user: 'bg-slate-100 dark:bg-slate-800 text-slate-600',
    admin: 'bg-rose-100 dark:bg-rose-900/30 text-rose-600',
    support: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600',
  }

  const statusLabels = { pending: 'قيد الانتظار', confirmed: 'مؤكد', cancelled: 'ملغى', completed: 'مكتمل' }
  const statusColors = {
    pending: 'bg-amber-100 text-amber-600',
    confirmed: 'bg-emerald-100 text-emerald-600',
    cancelled: 'bg-rose-100 text-rose-600',
    completed: 'bg-blue-100 text-blue-600',
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-l from-teal-500/10 to-transparent">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                {user.name?.charAt(0)}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">{user.name}</h2>
                <p className="text-slate-500 dark:text-slate-400">{user.email}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)]">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <div className="space-y-6">
              {/* User Info Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
                  <p className="text-sm text-slate-500 mb-1">الدور</p>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${roleColors[userDetails?.role || user.role]}`}>
                    {roleLabels[userDetails?.role || user.role]}
                  </span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
                  <p className="text-sm text-slate-500 mb-1">رقم الهاتف</p>
                  <p className="font-medium text-slate-900 dark:text-white">{userDetails?.phone || user.phone || '-'}</p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
                  <p className="text-sm text-slate-500 mb-1">تاريخ التسجيل</p>
                  <p className="font-medium text-slate-900 dark:text-white">
                    {new Date(userDetails?.created_at || user.created_at).toLocaleDateString('ar-EG')}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
                  <p className="text-sm text-slate-500 mb-1">عدد الحجوزات</p>
                  <p className="font-bold text-2xl text-teal-600">{userDetails?.bookings?.length || userDetails?.bookings_count || 0}</p>
                </div>
              </div>

              {/* Bookings Table */}
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                  <Ticket className="w-5 h-5 text-teal-500" />
                  حجوزات المستخدم
                </h3>
                {userDetails?.bookings && userDetails.bookings.length > 0 ? (
                  <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
                    <table className="w-full">
                      <thead className="bg-slate-50 dark:bg-slate-800/50">
                        <tr>
                          <th className="px-4 py-3 text-right text-sm font-medium">رقم الحجز</th>
                          <th className="px-4 py-3 text-right text-sm font-medium">الرحلة</th>
                          <th className="px-4 py-3 text-right text-sm font-medium">التاريخ</th>
                          <th className="px-4 py-3 text-right text-sm font-medium">المبلغ</th>
                          <th className="px-4 py-3 text-right text-sm font-medium">الحالة</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {userDetails.bookings.map((booking) => (
                          <tr key={booking.id} className="bg-white dark:bg-slate-900">
                            <td className="px-4 py-3 text-sm font-mono">{booking.booking_reference}</td>
                            <td className="px-4 py-3 text-sm">{booking.trip?.vessel?.name_ar || '-'}</td>
                            <td className="px-4 py-3 text-sm">
                              {booking.trip?.date ? new Date(booking.trip.date).toLocaleDateString('ar-EG') : '-'}
                            </td>
                            <td className="px-4 py-3 text-sm font-medium text-teal-600">
                              {booking.payment?.amount?.toLocaleString() || 0} ج.م
                            </td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[booking.status] || 'bg-slate-100 text-slate-600'}`}>
                                {statusLabels[booking.status] || booking.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-500 bg-slate-50 dark:bg-slate-800/50 rounded-2xl">
                    <Ticket className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                    <p>لا توجد حجوزات لهذا المستخدم</p>
                  </div>
                )}
              </div>

              {/* Support Tickets */}
              {userDetails?.support_tickets && userDetails.support_tickets.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                    <HeadphonesIcon className="w-5 h-5 text-rose-500" />
                    تذاكر الدعم
                  </h3>
                  <div className="space-y-2">
                    {userDetails.support_tickets.map((ticket) => (
                      <div key={ticket.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex items-center justify-between">
                        <div>
                          <p className="font-medium">{ticket.subject}</p>
                          <p className="text-sm text-slate-500">{ticket.ticket_number}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          ticket.status === 'open' ? 'bg-amber-100 text-amber-600' :
                          ticket.status === 'closed' ? 'bg-slate-100 text-slate-600' :
                          'bg-blue-100 text-blue-600'
                        }`}>
                          {ticket.status === 'open' ? 'مفتوحة' : ticket.status === 'closed' ? 'مغلقة' : 'قيد المعالجة'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Reviews */}
              {userDetails?.reviews && userDetails.reviews.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                    <Star className="w-5 h-5 text-amber-500" />
                    التقييمات
                  </h3>
                  <div className="space-y-2">
                    {userDetails.reviews.map((review) => (
                      <div key={review.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                        <div className="flex items-center gap-2 mb-2">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'}`} />
                          ))}
                        </div>
                        <p className="text-slate-600 dark:text-slate-400">{review.comment || 'لا يوجد تعليق'}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

function UserFormModal({ user, onClose }) {
  const queryClient = useQueryClient()
  const isEditing = !!user
  const [showPassword, setShowPassword] = useState(false)

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    password: '',
    role: user?.role || 'user',
  })

  const mutation = useMutation({
    mutationFn: (data) => isEditing 
      ? api.put(`/admin/users/${user.id}`, data)
      : api.post('/admin/users', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-users'])
      onClose()
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    const data = { ...form }
    if (!data.password) delete data.password
    mutation.mutate(data)
  }

  return (
    <Modal title={isEditing ? 'تعديل المستخدم' : 'إضافة مستخدم جديد'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">الاسم</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">البريد الإلكتروني</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">الهاتف</label>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            كلمة المرور {isEditing && '(اتركها فارغة للإبقاء على الحالية)'}
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required={!isEditing}
              className="w-full px-3 pr-11 pl-11 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mutation.error && (
          <p className="text-rose-600 text-sm">{mutation.error.response?.data?.message || 'حدث خطأ'}</p>
        )}

        <div className="flex justify-end gap-3 pt-4">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700">
            إلغاء
          </button>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="px-4 py-2 rounded-xl bg-teal-500 text-white font-medium hover:bg-teal-600 disabled:opacity-50"
          >
            {mutation.isPending ? 'جاري الحفظ...' : isEditing ? 'تحديث' : 'إضافة'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

// ==================== Add Admin Tab ====================
function AddAdminTab() {
  const queryClient = useQueryClient()
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'admin',
  })
  const [success, setSuccess] = useState('')

  const mutation = useMutation({
    mutationFn: (data) => api.post('/admin/users', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-users'])
      setSuccess('تم إنشاء الحساب بنجاح!')
      setForm({ name: '', email: '', phone: '', password: '', role: 'admin' })
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    setSuccess('')
    mutation.mutate(form)
  }

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-full max-w-md">
        <div className="p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-teal-500/30">
              <UserPlus className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">إضافة مدير أو دعم فني</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">أضف حساب جديد للفريق الإداري</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {success && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 text-sm flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center">
                  <Check className="w-4 h-4 text-white" />
                </div>
                {success}
              </motion.div>
            )}

            {mutation.error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 text-sm flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-full bg-rose-500 flex items-center justify-center">
                  <X className="w-4 h-4 text-white" />
                </div>
                {mutation.error.response?.data?.message || 'حدث خطأ'}
              </motion.div>
            )}

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">الاسم</label>
              <div className="relative">
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <User className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  placeholder="أدخل الاسم الكامل"
                  className="w-full pr-11 pl-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">البريد الإلكتروني</label>
              <div className="relative">
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <Mail className="w-5 h-5" />
                </div>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                  placeholder="example@email.com"
                  className="w-full pr-11 pl-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">الهاتف</label>
              <div className="relative">
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <Phone className="w-5 h-5" />
                </div>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+20 123 456 7890"
                  className="w-full pr-11 pl-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">كلمة المرور</label>
              <div className="relative">
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <Shield className="w-5 h-5" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  minLength={8}
                  placeholder="8 أحرف على الأقل"
                  className="w-full pr-11 pl-11 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">الدور</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: 'admin' })}
                  className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                    form.role === 'admin'
                      ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/20'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <Crown className={`w-6 h-6 ${form.role === 'admin' ? 'text-teal-500' : 'text-slate-400'}`} />
                  <span className={`font-medium ${form.role === 'admin' ? 'text-teal-600 dark:text-teal-400' : 'text-slate-600 dark:text-slate-400'}`}>مدير</span>
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, role: 'support' })}
                  className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${
                    form.role === 'support'
                      ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/20'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <HeadphonesIcon className={`w-6 h-6 ${form.role === 'support' ? 'text-teal-500' : 'text-slate-400'}`} />
                  <span className={`font-medium ${form.role === 'support' ? 'text-teal-600 dark:text-teal-400' : 'text-slate-600 dark:text-slate-400'}`}>دعم فني</span>
                </button>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={mutation.isPending}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 text-white font-semibold shadow-lg shadow-teal-500/30 hover:shadow-xl hover:shadow-teal-500/40 disabled:opacity-50 flex items-center justify-center gap-2 transition-all"
            >
              {mutation.isPending ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  جاري الإنشاء...
                </>
              ) : (
                <>
                  <UserPlus className="w-5 h-5" />
                  إنشاء الحساب
                </>
              )}
            </motion.button>
          </form>
        </div>
      </div>
    </div>
  )
}

// ==================== Support Tab ====================
function SupportTab() {
  const queryClient = useQueryClient()
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)

  const { data: ticketsData, isLoading } = useQuery({
    queryKey: ['admin-support', page, statusFilter],
    queryFn: () => api.get(`/admin/support?page=${page}${statusFilter ? `&status=${statusFilter}` : ''}`).then(r => r.data),
  })

  const { data: stats } = useQuery({
    queryKey: ['admin-support-stats'],
    queryFn: () => api.get('/admin/support/stats').then(r => r.data),
  })

  const tickets = ticketsData?.data || []

  const statusLabels = {
    open: 'مفتوحة',
    in_progress: 'قيد المعالجة',
    waiting_customer: 'بانتظار العميل',
    resolved: 'تم الحل',
    closed: 'مغلقة',
  }

  const statusColors = {
    open: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600',
    in_progress: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600',
    waiting_customer: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600',
    resolved: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600',
    closed: 'bg-slate-100 dark:bg-slate-800 text-slate-600',
  }

  const priorityColors = {
    low: 'text-slate-500',
    medium: 'text-blue-500',
    high: 'text-amber-500',
    urgent: 'text-rose-500',
  }

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">تذاكر الدعم والمحادثات</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">اضغط على أي تذكرة لفتح المحادثة مع العميل والرد عليه</p>
        </div>
        <div className="flex items-center gap-3">
          {stats && (
            <div className="flex items-center gap-2 text-sm">
              <span className="px-2 py-1 rounded-lg bg-blue-100 text-blue-600">{stats.open} مفتوحة</span>
              <span className="px-2 py-1 rounded-lg bg-rose-100 text-rose-600">{stats.urgent} عاجلة</span>
            </div>
          )}
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          >
            <option value="">كل الحالات</option>
            <option value="open">مفتوحة</option>
            <option value="in_progress">قيد المعالجة</option>
            <option value="waiting_customer">بانتظار العميل</option>
            <option value="resolved">تم الحل</option>
            <option value="closed">مغلقة</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <LoadingTable rows={5} cols={6} />
      ) : tickets.length === 0 ? (
        <EmptyState message="لا توجد تذاكر" />
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket) => (
            <motion.div
              key={ticket.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => setSelectedTicket(ticket)}
              className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 cursor-pointer hover:border-teal-500 transition group"
            >
              <div className="flex flex-wrap justify-between items-start gap-4">
                <div className="flex items-start gap-4">
                  <div className={`p-2 rounded-lg ${priorityColors[ticket.priority]}`}>
                    <AlertCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-sm text-slate-500">{ticket.ticket_number}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[ticket.status]}`}>
                        {statusLabels[ticket.status]}
                      </span>
                    </div>
                    <h3 className="font-bold">{ticket.subject}</h3>
                    <p className="text-sm text-slate-500 mt-1">
                      {ticket.user?.name} - {new Date(ticket.created_at).toLocaleDateString('ar-EG')}
                    </p>
                    <p className="text-xs text-teal-600 dark:text-teal-400 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      اضغط لفتح المحادثة مع العميل
                    </p>
                  </div>
                </div>
                {ticket.assigned_to && (
                  <div className="text-sm text-slate-500">
                    معين لـ: {ticket.assignedTo?.name || ticket.assigned_to_user?.name}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {ticketsData?.last_page > 1 && (
        <Pagination currentPage={page} lastPage={ticketsData.last_page} onPageChange={setPage} />
      )}

      <AnimatePresence>
        {selectedTicket && (
          <TicketDetailModal ticket={selectedTicket} onClose={() => setSelectedTicket(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}

function TicketDetailModal({ ticket: initialTicket, onClose }) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [message, setMessage] = useState('')
  const isSupport = user?.role === 'support'

  const { data: ticket } = useQuery({
    queryKey: ['admin-support-ticket', initialTicket.id],
    queryFn: () => api.get(`/admin/support/${initialTicket.id}`).then(r => r.data),
    initialData: initialTicket,
  })

  const sendMutation = useMutation({
    mutationFn: (msg) => api.post(`/admin/support/${ticket.id}/message`, { message: msg }),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-support-ticket', ticket.id])
      queryClient.invalidateQueries(['admin-support'])
      setMessage('')
    },
  })

  const statusMutation = useMutation({
    mutationFn: (status) => api.post(`/admin/support/${ticket.id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-support-ticket', ticket.id])
      queryClient.invalidateQueries(['admin-support'])
    },
  })

  const assignMutation = useMutation({
    mutationFn: (assignedToId) => api.post(`/admin/support/${ticket.id}/assign`, { assigned_to: assignedToId }),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-support-ticket', ticket.id])
      queryClient.invalidateQueries(['admin-support'])
      queryClient.invalidateQueries(['admin-support-stats'])
    },
  })

  const handleSend = (e) => {
    e.preventDefault()
    if (message.trim()) {
      sendMutation.mutate(message)
    }
  }

  const canTakeTicket = isSupport && !ticket.assigned_to

  return (
    <Modal title={`تذكرة ${ticket.ticket_number}`} onClose={onClose} size="lg">
      <div className="space-y-4">
        {/* Ticket Info */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800">
          <h3 className="font-bold mb-2">{ticket.subject}</h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">{ticket.description}</p>
          <div className="flex flex-wrap gap-3 mt-3 text-sm">
            <span>العميل: {ticket.user?.name}</span>
            <span>البريد: {ticket.user?.email}</span>
            {ticket.assigned_to && (
              <span>معين لـ: {ticket.assignedTo?.name || ticket.assigned_to_user?.name}</span>
            )}
          </div>
        </div>

        {/* أخذ التذكرة - لفريق الدعم عندما التذكرة غير معينة */}
        {canTakeTicket && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => assignMutation.mutate(user.id)}
              disabled={assignMutation.isPending}
              className="px-4 py-2 rounded-xl bg-teal-500 text-white font-medium hover:bg-teal-600 disabled:opacity-50"
            >
              {assignMutation.isPending ? 'جاري...' : 'أخذ التذكرة'}
            </button>
          </div>
        )}

        {/* Status Actions */}
        <div className="flex flex-wrap gap-2">
          {['in_progress', 'waiting_customer', 'resolved', 'closed'].map((status) => (
            <button
              key={status}
              onClick={() => statusMutation.mutate(status)}
              disabled={ticket.status === status || statusMutation.isPending}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition ${
                ticket.status === status 
                  ? 'bg-teal-500 text-white border-teal-500' 
                  : 'border-slate-200 dark:border-slate-700 hover:border-teal-500'
              }`}
            >
              {{ in_progress: 'قيد المعالجة', waiting_customer: 'بانتظار العميل', resolved: 'تم الحل', closed: 'إغلاق' }[status]}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div className="h-64 overflow-y-auto space-y-3 p-4 rounded-xl bg-slate-100 dark:bg-slate-800/50">
          {ticket.messages?.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.user_id === ticket.user_id ? 'justify-start' : 'justify-end'}`}
            >
              <div
                className={`max-w-[70%] p-3 rounded-2xl ${
                  msg.user_id === ticket.user_id
                    ? 'bg-white dark:bg-slate-900'
                    : 'bg-teal-500 text-white'
                }`}
              >
                <p className="text-sm">{msg.message}</p>
                <p className={`text-xs mt-1 ${msg.user_id === ticket.user_id ? 'text-slate-400' : 'text-teal-100'}`}>
                  {msg.user?.name} - {new Date(msg.created_at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Send Message */}
        {!['resolved', 'closed'].includes(ticket.status) && (
          <form onSubmit={handleSend} className="flex gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="اكتب ردك..."
              className="flex-1 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
            <button
              type="submit"
              disabled={sendMutation.isPending || !message.trim()}
              className="px-4 py-2 rounded-xl bg-teal-500 text-white font-medium hover:bg-teal-600 disabled:opacity-50"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        )}
      </div>
    </Modal>
  )
}

// ==================== Chats Tab (Alias for Support) ====================
function ChatsTab() {
  return <SupportTab />
}

// ==================== Reviews Tab ====================
function ReviewsTab() {
  const queryClient = useQueryClient()
  const [filter, setFilter] = useState('')
  const [page, setPage] = useState(1)

  const { data: reviewsData, isLoading } = useQuery({
    queryKey: ['admin-reviews', page, filter],
    queryFn: () => api.get(`/admin/reviews?page=${page}${filter ? `&is_approved=${filter}` : ''}`).then(r => r.data),
  })

  const { data: stats } = useQuery({
    queryKey: ['admin-reviews-stats'],
    queryFn: () => api.get('/admin/reviews/stats').then(r => r.data),
  })

  const approveMutation = useMutation({
    mutationFn: (id) => api.post(`/admin/reviews/${id}/approve`),
    onSuccess: () => queryClient.invalidateQueries(['admin-reviews']),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/reviews/${id}`),
    onSuccess: () => queryClient.invalidateQueries(['admin-reviews']),
  })

  const reviews = reviewsData?.data || []

  return (
    <div>
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <h1 className="text-2xl font-bold">التقييمات</h1>
        <div className="flex items-center gap-3">
          {stats && (
            <div className="flex items-center gap-2 text-sm">
              <span className="px-2 py-1 rounded-lg bg-amber-100 text-amber-600">
                <Star className="w-4 h-4 inline" /> {stats.average_rating || 0}
              </span>
              <span className="text-slate-500">{stats.pending} بانتظار المراجعة</span>
            </div>
          )}
          <select
            value={filter}
            onChange={(e) => { setFilter(e.target.value); setPage(1) }}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          >
            <option value="">الكل</option>
            <option value="true">معتمدة</option>
            <option value="false">قيد المراجعة</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <LoadingTable rows={5} cols={5} />
      ) : reviews.length === 0 ? (
        <EmptyState message="لا توجد تقييمات" />
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            >
              <div className="flex flex-wrap justify-between items-start gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${star <= review.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'}`}
                        />
                      ))}
                    </div>
                    {!review.is_approved && (
                      <span className="px-2 py-0.5 rounded-full text-xs bg-amber-100 text-amber-600">قيد المراجعة</span>
                    )}
                  </div>
                  <p className="text-slate-600 dark:text-slate-400">{review.comment || 'لا يوجد تعليق'}</p>
                  <div className="flex gap-4 mt-2 text-sm text-slate-500">
                    <span>{review.user?.name}</span>
                    <span>{review.trip?.vessel?.name_ar}</span>
                    <span>{new Date(review.created_at).toLocaleDateString('ar-EG')}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {!review.is_approved && (
                    <button
                      onClick={() => approveMutation.mutate(review.id)}
                      className="p-2 rounded-lg bg-emerald-100 text-emerald-600 hover:bg-emerald-200"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => {
                      showDeleteConfirm('حذف هذا التقييم؟', 'تأكيد الحذف').then((result) => {
                        if (result.isConfirmed) {
                          deleteMutation.mutate(review.id)
                        }
                      })
                    }}
                    className="p-2 rounded-lg bg-rose-100 text-rose-600 hover:bg-rose-200"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {reviewsData?.last_page > 1 && (
        <Pagination currentPage={page} lastPage={reviewsData.last_page} onPageChange={setPage} />
      )}
    </div>
  )
}

// ==================== Policies Tab ====================
function PoliciesTab() {
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editingPolicy, setEditingPolicy] = useState(null)

  const { data: policies, isLoading } = useQuery({
    queryKey: ['admin-policies'],
    queryFn: () => api.get('/admin/policies').then(r => r.data).catch(() => []),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/policies/${id}`),
    onSuccess: () => queryClient.invalidateQueries(['admin-policies']),
  })

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">السياسات</h1>
        <button
          onClick={() => { setEditingPolicy(null); setShowForm(true) }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-500 text-white font-medium hover:bg-teal-600"
        >
          <Plus className="w-4 h-4" />
          إضافة سياسة
        </button>
      </div>

      {isLoading ? (
        <LoadingTable rows={3} cols={4} />
      ) : policies?.length === 0 ? (
        <EmptyState message="لا توجد سياسات" />
      ) : (
        <div className="space-y-4">
          {policies?.map((policy) => (
            <div
              key={policy.id}
              className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold mb-1">{policy.title_ar}</h3>
                  <p className="text-sm text-slate-500">/{policy.slug}</p>
                  <span className={`inline-block mt-2 px-2 py-0.5 rounded-full text-xs ${
                    policy.is_active ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {policy.is_active ? 'نشط' : 'غير نشط'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => { setEditingPolicy(policy); setShowForm(true) }}
                    className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      showDeleteConfirm('حذف هذه السياسة؟', 'تأكيد الحذف').then((result) => {
                        if (result.isConfirmed) {
                          deleteMutation.mutate(policy.id)
                        }
                      })
                    }}
                    className="p-2 rounded-lg hover:bg-rose-100 text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showForm && (
          <PolicyFormModal policy={editingPolicy} onClose={() => setShowForm(false)} />
        )}
      </AnimatePresence>
    </div>
  )
}

function PolicyFormModal({ policy, onClose }) {
  const queryClient = useQueryClient()
  const isEditing = !!policy

  const [form, setForm] = useState({
    slug: policy?.slug || '',
    title: policy?.title || '',
    title_ar: policy?.title_ar || '',
    content: policy?.content || '',
    content_ar: policy?.content_ar || '',
    is_active: policy?.is_active ?? true,
  })

  const mutation = useMutation({
    mutationFn: (data) => isEditing 
      ? api.put(`/admin/policies/${policy.id}`, data)
      : api.post('/admin/policies', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-policies'])
      onClose()
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    mutation.mutate(form)
  }

  const slugOptions = [
    { value: 'booking-policy', label: 'سياسة الحجز' },
    { value: 'cancellation-policy', label: 'سياسة الإلغاء' },
    { value: 'privacy-policy', label: 'سياسة الخصوصية' },
    { value: 'terms-of-service', label: 'شروط الخدمة' },
  ]

  return (
    <Modal title={isEditing ? 'تعديل السياسة' : 'إضافة سياسة جديدة'} onClose={onClose} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">المعرّف (slug)</label>
            <select
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              required={!isEditing}
              disabled={isEditing}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              <option value="">اختر...</option>
              {slugOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">العنوان (عربي)</label>
            <input
              type="text"
              value={form.title_ar}
              onChange={(e) => setForm({ ...form, title_ar: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">المحتوى (عربي)</label>
          <textarea
            value={form.content_ar}
            onChange={(e) => setForm({ ...form, content_ar: e.target.value })}
            required
            rows={8}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          />
        </div>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
            className="w-4 h-4 rounded"
          />
          <span className="text-sm">نشط</span>
        </label>

        {mutation.error && (
          <p className="text-rose-600 text-sm">{mutation.error.response?.data?.message || 'حدث خطأ'}</p>
        )}

        <div className="flex justify-end gap-3 pt-4">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700">
            إلغاء
          </button>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="px-4 py-2 rounded-xl bg-teal-500 text-white font-medium hover:bg-teal-600 disabled:opacity-50"
          >
            {mutation.isPending ? 'جاري الحفظ...' : isEditing ? 'تحديث' : 'إضافة'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

// ==================== Login Logs Tab ====================
function LoginLogsTab() {
  const [page, setPage] = useState(1)

  const { data: logsData, isLoading } = useQuery({
    queryKey: ['admin-login-logs', page],
    queryFn: () => api.get(`/admin/login-logs?page=${page}`).then(r => r.data),
  })

  const logs = logsData?.data || []

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">سجل تسجيل الدخول</h1>

      {isLoading ? (
        <LoadingTable rows={10} cols={6} />
      ) : logs.length === 0 ? (
        <EmptyState message="لا توجد سجلات" />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3 text-right text-sm font-medium">المستخدم</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">IP</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">الجهاز</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">المتصفح</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">الحالة</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">التاريخ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {logs.map((log) => (
                  <tr key={log.id} className="bg-white dark:bg-slate-900">
                    <td className="px-4 py-3 text-sm">{log.user?.name}</td>
                    <td className="px-4 py-3 text-sm font-mono">{log.ip_address}</td>
                    <td className="px-4 py-3 text-sm">{log.device}</td>
                    <td className="px-4 py-3 text-sm">{log.browser}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        log.status === 'success' 
                          ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600'
                          : 'bg-rose-100 dark:bg-rose-900/30 text-rose-600'
                      }`}>
                        {log.status === 'success' ? 'ناجح' : 'فاشل'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {new Date(log.logged_in_at).toLocaleString('ar-EG')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {logsData?.last_page > 1 && (
            <Pagination currentPage={page} lastPage={logsData.last_page} onPageChange={setPage} />
          )}
        </>
      )}
    </div>
  )
}

// ==================== Settings Helper Components ====================

function SystemHealthSection() {
  const { data: health, isLoading, refetch } = useQuery({
    queryKey: ['system-health'],
    queryFn: () => api.get('/admin/settings/health').then(r => r.data),
    refetchInterval: 60000, // Refresh every minute
  })

  if (isLoading) {
    return (
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 mt-6">
        <h3 className="font-medium mb-4">حالة النظام</h3>
        <div className="animate-pulse space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-16 bg-slate-200 dark:bg-slate-700 rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  const checks = health?.checks || {}

  return (
    <div className="pt-4 border-t border-slate-200 dark:border-slate-800 mt-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium">حالة النظام</h3>
        <button onClick={() => refetch()} className="text-sm text-teal-500 hover:text-teal-600 flex items-center gap-1">
          <RefreshCw className="w-4 h-4" />
          تحديث
        </button>
      </div>
      
      <div className={`p-4 rounded-xl mb-4 ${health?.status === 'healthy' ? 'bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800' : 'bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800'}`}>
        <div className="flex items-center gap-2">
          {health?.status === 'healthy' ? (
            <CheckCircle className="w-5 h-5 text-emerald-500" />
          ) : (
            <AlertCircle className="w-5 h-5 text-amber-500" />
          )}
          <span className="font-medium">{health?.status === 'healthy' ? 'جميع الأنظمة تعمل بشكل صحيح' : 'توجد بعض المشاكل'}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-center gap-2 mb-2">
            <Database className={`w-5 h-5 ${checks.database?.status === 'ok' ? 'text-emerald-500' : 'text-rose-500'}`} />
            <span className="font-medium">قاعدة البيانات</span>
          </div>
          <p className="text-sm text-slate-500">{checks.database?.message}</p>
          {checks.database?.tables_count && <p className="text-xs text-slate-400 mt-1">{checks.database.tables_count} جدول</p>}
        </div>
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-center gap-2 mb-2">
            <HardDrive className={`w-5 h-5 ${checks.storage?.status === 'ok' ? 'text-emerald-500' : 'text-rose-500'}`} />
            <span className="font-medium">التخزين</span>
          </div>
          <p className="text-sm text-slate-500">{checks.storage?.message}</p>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-center gap-2 mb-2">
            <Activity className={`w-5 h-5 ${checks.cache?.status === 'ok' ? 'text-emerald-500' : 'text-rose-500'}`} />
            <span className="font-medium">الكاش</span>
          </div>
          <p className="text-sm text-slate-500">{checks.cache?.message}</p>
          {checks.cache?.driver && <p className="text-xs text-slate-400 mt-1">Driver: {checks.cache.driver}</p>}
        </div>
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-center gap-2 mb-2">
            <Server className="w-5 h-5 text-blue-500" />
            <span className="font-medium">معلومات النظام</span>
          </div>
          <p className="text-xs text-slate-500">PHP: {checks.php_version}</p>
          <p className="text-xs text-slate-500">Laravel: {checks.laravel_version}</p>
          <p className="text-xs text-slate-500">مدة التشغيل: {checks.uptime}</p>
        </div>
      </div>

      <div className="mt-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">استخدام القرص</span>
          <span className="text-sm text-slate-500">{checks.disk_usage_percent}%</span>
        </div>
        <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full ${checks.disk_usage_percent > 90 ? 'bg-rose-500' : checks.disk_usage_percent > 70 ? 'bg-amber-500' : 'bg-emerald-500'}`}
            style={{ width: `${checks.disk_usage_percent}%` }}
          />
        </div>
        <p className="text-xs text-slate-500 mt-1">متاح: {checks.disk_free_space} من {checks.disk_total_space}</p>
      </div>
    </div>
  )
}

function BackupsSection() {
  const queryClient = useQueryClient()
  const { data: backupsData, isLoading } = useQuery({
    queryKey: ['system-backups'],
    queryFn: () => api.get('/admin/settings/backups').then(r => r.data),
  })

  const backups = backupsData?.backups || []

  const handleDelete = async (filename) => {
    const result = await showDeleteConfirm('هل تريد حذف هذه النسخة الاحتياطية؟', 'تأكيد الحذف')
    if (!result.isConfirmed) return
    try {
      await api.delete(`/admin/settings/backups/${filename}`)
      queryClient.invalidateQueries(['system-backups'])
      await showSuccess('تم حذف النسخة الاحتياطية')
    } catch (err) {
      await showError('حدث خطأ')
    }
  }

  return (
    <div className="pt-4 border-t border-slate-200 dark:border-slate-800 mt-6">
      <h3 className="font-medium mb-4">النسخ الاحتياطية</h3>
      
      {isLoading ? (
        <div className="animate-pulse space-y-2">
          {[1, 2].map(i => (
            <div key={i} className="h-12 bg-slate-200 dark:bg-slate-700 rounded-xl" />
          ))}
        </div>
      ) : backups.length === 0 ? (
        <div className="text-center py-8 text-slate-500">
          <Download className="w-12 h-12 mx-auto mb-2 opacity-30" />
          <p>لا توجد نسخ احتياطية</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {backups.map((backup) => (
            <div key={backup.filename} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
              <div>
                <p className="font-medium text-sm">{backup.filename}</p>
                <p className="text-xs text-slate-500">{backup.created_at} - {backup.size}</p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={`/api/admin/settings/backups/${backup.filename}`}
                  download
                  className="p-2 rounded-lg bg-teal-500/10 text-teal-500 hover:bg-teal-500/20"
                >
                  <Download className="w-4 h-4" />
                </a>
                <button
                  onClick={() => handleDelete(backup.filename)}
                  className="p-2 rounded-lg bg-rose-500/10 text-rose-500 hover:bg-rose-500/20"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function LogsSection() {
  const queryClient = useQueryClient()
  const [showLogs, setShowLogs] = useState(false)
  const { data: logsData, isLoading } = useQuery({
    queryKey: ['system-logs'],
    queryFn: () => api.get('/admin/settings/logs?lines=50').then(r => r.data),
    enabled: showLogs,
  })

  const handleClearLogs = async () => {
    const result = await showDeleteConfirm('هل تريد مسح جميع السجلات؟', 'تأكيد المسح')
    if (!result.isConfirmed) return
    try {
      await api.delete('/admin/settings/logs')
      queryClient.invalidateQueries(['system-logs'])
      await showSuccess('تم مسح السجلات')
    } catch (err) {
      await showError('حدث خطأ')
    }
  }

  return (
    <div className="pt-4 border-t border-slate-200 dark:border-slate-800 mt-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium">سجلات النظام</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={handleClearLogs}
            className="text-sm text-rose-500 hover:text-rose-600 flex items-center gap-1"
          >
            <Trash2 className="w-4 h-4" />
            مسح
          </button>
          <button
            onClick={() => setShowLogs(!showLogs)}
            className="text-sm text-teal-500 hover:text-teal-600 flex items-center gap-1"
          >
            <FileCode className="w-4 h-4" />
            {showLogs ? 'إخفاء' : 'عرض'}
          </button>
        </div>
      </div>

      {showLogs && (
        <div className="bg-slate-900 rounded-xl p-4 max-h-64 overflow-y-auto">
          {isLoading ? (
            <p className="text-slate-400 text-sm">جاري التحميل...</p>
          ) : logsData?.logs?.length === 0 ? (
            <p className="text-slate-400 text-sm">لا توجد سجلات</p>
          ) : (
            <pre className="text-xs text-slate-300 font-mono whitespace-pre-wrap">
              {logsData?.logs?.join('\n')}
            </pre>
          )}
          {logsData?.file_size && (
            <p className="text-xs text-slate-500 mt-2">حجم الملف: {logsData.file_size}</p>
          )}
        </div>
      )}
    </div>
  )
}

function TestEmailSection() {
  const [email, setEmail] = useState('')
  const [sending, setSending] = useState(false)

  const handleSend = async () => {
    if (!email) {
      await showWarning('أدخل البريد الإلكتروني')
      return
    }
    setSending(true)
    try {
      await api.post('/admin/settings/test-email', { email })
      await showSuccess('تم إرسال البريد الاختباري بنجاح')
      setEmail('')
    } catch (err) {
      await showError('فشل إرسال البريد: ' + (err.response?.data?.error || 'خطأ غير معروف'))
    }
    setSending(false)
  }

  return (
    <div className="pt-4 border-t border-slate-200 dark:border-slate-800 mt-6">
      <h3 className="font-medium mb-4">اختبار البريد الإلكتروني</h3>
      <div className="flex gap-3">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="أدخل البريد الإلكتروني للاختبار"
          className="flex-1 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
        />
        <button
          onClick={handleSend}
          disabled={sending}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 text-white font-medium flex items-center gap-2 disabled:opacity-50"
        >
          {sending ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Mail className="w-5 h-5" />
          )}
          إرسال
        </button>
      </div>
      <p className="text-xs text-slate-500 mt-2">سيتم إرسال بريد اختباري للتحقق من إعدادات البريد</p>
    </div>
  )
}

// ==================== Settings Tab ====================
function SettingsTab() {
  const queryClient = useQueryClient()
  const siteSettings = useSettings()
  const [activeSection, setActiveSection] = useState('general')
  const [isSaving, setIsSaving] = useState(false)
  
  // Settings state
  const [settings, setSettings] = useState({
    // General
    site_name: 'Markeb',
    site_name_en: 'Markeb',
    site_description: 'أفضل تجربة لرحلات المراكب النيلية في القاهرة',
    contact_email: 'info@nileboats.com',
    contact_phone: '+20 123 456 7890',
    contact_address: 'كورنيش النيل، القاهرة، مصر',
    
    // Booking
    max_passengers_per_booking: 10,
    min_booking_hours_advance: 24,
    cancellation_hours_before: 48,
    cancellation_fee_percentage: 20,
    allow_same_day_booking: false,
    require_phone_verification: true,
    auto_confirm_bookings: false,
    
    // Payment
    currency: 'EGP',
    enable_online_payment: true,
    enable_cash_payment: true,
    deposit_percentage: 50,
    
    // Notifications
    send_booking_confirmation_email: true,
    send_booking_reminder_email: true,
    reminder_hours_before: 24,
    send_cancellation_email: true,
    admin_email_notifications: true,
    
    // Maintenance
    maintenance_mode: false,
    maintenance_message: 'الموقع تحت الصيانة، سنعود قريباً',
  })

  const { data: savedSettings } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => api.get('/admin/settings').then(r => r.data).catch(() => ({})),
  })

  useEffect(() => {
    if (savedSettings && Object.keys(savedSettings).length > 0) {
      setSettings(prev => ({ ...prev, ...savedSettings }))
    }
  }, [savedSettings])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await api.post('/admin/settings', settings)
      queryClient.invalidateQueries(['admin-settings'])
      // Update global settings so the header and other components update immediately
      siteSettings?.updateSettings?.(settings)
      await showSuccess('تم حفظ الإعدادات بنجاح')
    } catch (error) {
      await showError('حدث خطأ أثناء حفظ الإعدادات')
    }
    setIsSaving(false)
  }

  const sections = [
    { id: 'general', label: 'إعدادات عامة', icon: Settings },
    { id: 'booking', label: 'إعدادات الحجز', icon: Ticket },
    { id: 'payment', label: 'إعدادات الدفع', icon: DollarSign },
    { id: 'notifications', label: 'الإشعارات', icon: Bell },
    { id: 'maintenance', label: 'الصيانة', icon: AlertCircle },
  ]

  const handleInputChange = (name, value, type) => {
    setSettings(prev => ({ ...prev, [name]: type === 'number' ? Number(value) : value }))
  }

  const handleToggleChange = (name) => {
    setSettings(prev => ({ ...prev, [name]: !prev[name] }))
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">الإعدادات العامة</h1>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSave}
          disabled={isSaving}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 text-white font-medium shadow-lg shadow-teal-500/25 flex items-center gap-2 disabled:opacity-50"
        >
          {isSaving ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Check className="w-5 h-5" />
          )}
          حفظ الإعدادات
        </motion.button>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 mb-6 overflow-x-auto">
        {sections.map((section) => (
          <button
            key={section.id}
            onClick={() => setActiveSection(section.id)}
            className={`flex items-center gap-2 px-5 py-3 rounded-xl font-medium transition-all whitespace-nowrap ${
              activeSection === section.id
                ? 'bg-gradient-to-r from-teal-500 to-cyan-600 text-white shadow-lg'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <section.icon className="w-5 h-5" />
            <span>{section.label}</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSection}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
        >
              {activeSection === 'general' && (
                <div className="space-y-6">
                  <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                    <div className="p-3 rounded-xl bg-teal-500/10">
                      <Settings className="w-6 h-6 text-teal-500" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">إعدادات عامة</h2>
                      <p className="text-sm text-slate-500">معلومات الموقع الأساسية</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">اسم الموقع (عربي)</label>
                      <input type="text" value={settings.site_name || ''} onChange={(e) => handleInputChange('site_name', e.target.value, 'text')} placeholder="نور النيل" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-transparent" />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">اسم الموقع (إنجليزي)</label>
                      <input type="text" value={settings.site_name_en || ''} onChange={(e) => handleInputChange('site_name_en', e.target.value, 'text')} placeholder="Nile Light" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-transparent" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">وصف الموقع</label>
                    <input type="text" value={settings.site_description || ''} onChange={(e) => handleInputChange('site_description', e.target.value, 'text')} placeholder="أفضل تجربة لرحلات المراكب النيلية" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-transparent" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">البريد الإلكتروني</label>
                      <input type="email" value={settings.contact_email || ''} onChange={(e) => handleInputChange('contact_email', e.target.value, 'text')} placeholder="info@example.com" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-transparent" />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">رقم الهاتف</label>
                      <input type="text" value={settings.contact_phone || ''} onChange={(e) => handleInputChange('contact_phone', e.target.value, 'text')} placeholder="+20 123 456 7890" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-transparent" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">العنوان</label>
                    <input type="text" value={settings.contact_address || ''} onChange={(e) => handleInputChange('contact_address', e.target.value, 'text')} placeholder="القاهرة، مصر" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-transparent" />
                  </div>
                </div>
              )}

              {activeSection === 'booking' && (
                <div className="space-y-6">
                  <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                    <div className="p-3 rounded-xl bg-amber-500/10">
                      <Ticket className="w-6 h-6 text-amber-500" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">إعدادات الحجز</h2>
                      <p className="text-sm text-slate-500">تخصيص قواعد وسياسات الحجز</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">الحد الأقصى للركاب في الحجز الواحد</label>
                      <input type="number" value={settings.max_passengers_per_booking || ''} onChange={(e) => handleInputChange('max_passengers_per_booking', e.target.value, 'number')} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-transparent" />
                      <p className="text-xs text-slate-500">أقصى عدد ركاب يمكن حجزهم في حجز واحد</p>
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">الحد الأدنى للحجز المسبق (ساعات)</label>
                      <input type="number" value={settings.min_booking_hours_advance || ''} onChange={(e) => handleInputChange('min_booking_hours_advance', e.target.value, 'number')} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-transparent" />
                      <p className="text-xs text-slate-500">قبل كم ساعة يجب الحجز</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">مهلة الإلغاء (ساعات)</label>
                      <input type="number" value={settings.cancellation_hours_before || ''} onChange={(e) => handleInputChange('cancellation_hours_before', e.target.value, 'number')} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-transparent" />
                      <p className="text-xs text-slate-500">قبل كم ساعة يمكن الإلغاء مجاناً</p>
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">رسوم الإلغاء (%)</label>
                      <input type="number" value={settings.cancellation_fee_percentage || ''} onChange={(e) => handleInputChange('cancellation_fee_percentage', e.target.value, 'number')} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-transparent" />
                      <p className="text-xs text-slate-500">نسبة الخصم عند الإلغاء المتأخر</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">السماح بالحجز في نفس اليوم</p>
                        <p className="text-sm text-slate-500">السماح للمستخدمين بالحجز لرحلات في نفس اليوم</p>
                      </div>
                      <button onClick={() => handleToggleChange('allow_same_day_booking')} className={`relative w-14 h-7 rounded-full transition-colors ${settings.allow_same_day_booking ? 'bg-teal-500' : 'bg-slate-300 dark:bg-slate-600'}`}>
                        <span className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${settings.allow_same_day_booking ? 'right-1' : 'left-1'}`} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">التحقق من رقم الهاتف</p>
                        <p className="text-sm text-slate-500">طلب التحقق من رقم الهاتف قبل الحجز</p>
                      </div>
                      <button onClick={() => handleToggleChange('require_phone_verification')} className={`relative w-14 h-7 rounded-full transition-colors ${settings.require_phone_verification ? 'bg-teal-500' : 'bg-slate-300 dark:bg-slate-600'}`}>
                        <span className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${settings.require_phone_verification ? 'right-1' : 'left-1'}`} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">تأكيد الحجز تلقائياً</p>
                        <p className="text-sm text-slate-500">تأكيد الحجوزات تلقائياً بدون مراجعة</p>
                      </div>
                      <button onClick={() => handleToggleChange('auto_confirm_bookings')} className={`relative w-14 h-7 rounded-full transition-colors ${settings.auto_confirm_bookings ? 'bg-teal-500' : 'bg-slate-300 dark:bg-slate-600'}`}>
                        <span className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${settings.auto_confirm_bookings ? 'right-1' : 'left-1'}`} />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeSection === 'payment' && (
                <div className="space-y-6">
                  <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                    <div className="p-3 rounded-xl bg-emerald-500/10">
                      <DollarSign className="w-6 h-6 text-emerald-500" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">إعدادات الدفع</h2>
                      <p className="text-sm text-slate-500">تخصيص طرق ومتطلبات الدفع</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">العملة</label>
                      <select
                        value={settings.currency}
                        onChange={(e) => handleInputChange('currency', e.target.value, 'text')}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                      >
                        <option value="EGP">جنيه مصري (EGP)</option>
                        <option value="USD">دولار أمريكي (USD)</option>
                        <option value="EUR">يورو (EUR)</option>
                        <option value="SAR">ريال سعودي (SAR)</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">نسبة العربون (%)</label>
                      <input type="number" value={settings.deposit_percentage || ''} onChange={(e) => handleInputChange('deposit_percentage', e.target.value, 'number')} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-transparent" />
                      <p className="text-xs text-slate-500">نسبة المبلغ المطلوب دفعه مقدماً</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">تفعيل الدفع الإلكتروني</p>
                        <p className="text-sm text-slate-500">السماح بالدفع عبر البطاقات وطرق الدفع الإلكترونية</p>
                      </div>
                      <button onClick={() => handleToggleChange('enable_online_payment')} className={`relative w-14 h-7 rounded-full transition-colors ${settings.enable_online_payment ? 'bg-teal-500' : 'bg-slate-300 dark:bg-slate-600'}`}>
                        <span className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${settings.enable_online_payment ? 'right-1' : 'left-1'}`} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">تفعيل الدفع النقدي</p>
                        <p className="text-sm text-slate-500">السماح بالدفع نقداً عند الوصول</p>
                      </div>
                      <button onClick={() => handleToggleChange('enable_cash_payment')} className={`relative w-14 h-7 rounded-full transition-colors ${settings.enable_cash_payment ? 'bg-teal-500' : 'bg-slate-300 dark:bg-slate-600'}`}>
                        <span className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${settings.enable_cash_payment ? 'right-1' : 'left-1'}`} />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeSection === 'notifications' && (
                <div className="space-y-6">
                  <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                    <div className="p-3 rounded-xl bg-blue-500/10">
                      <Bell className="w-6 h-6 text-blue-500" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">إعدادات الإشعارات</h2>
                      <p className="text-sm text-slate-500">تخصيص إشعارات البريد والرسائل</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">إرسال تأكيد الحجز</p>
                        <p className="text-sm text-slate-500">إرسال بريد إلكتروني عند تأكيد الحجز</p>
                      </div>
                      <button onClick={() => handleToggleChange('send_booking_confirmation_email')} className={`relative w-14 h-7 rounded-full transition-colors ${settings.send_booking_confirmation_email ? 'bg-teal-500' : 'bg-slate-300 dark:bg-slate-600'}`}>
                        <span className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${settings.send_booking_confirmation_email ? 'right-1' : 'left-1'}`} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">إرسال تذكير بالحجز</p>
                        <p className="text-sm text-slate-500">إرسال تذكير قبل موعد الرحلة</p>
                      </div>
                      <button onClick={() => handleToggleChange('send_booking_reminder_email')} className={`relative w-14 h-7 rounded-full transition-colors ${settings.send_booking_reminder_email ? 'bg-teal-500' : 'bg-slate-300 dark:bg-slate-600'}`}>
                        <span className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${settings.send_booking_reminder_email ? 'right-1' : 'left-1'}`} />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">إرسال التذكير قبل (ساعات)</label>
                    <input type="number" value={settings.reminder_hours_before || ''} onChange={(e) => handleInputChange('reminder_hours_before', e.target.value, 'number')} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-transparent" />
                    <p className="text-xs text-slate-500">قبل كم ساعة يتم إرسال التذكير</p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">إرسال إشعار الإلغاء</p>
                        <p className="text-sm text-slate-500">إرسال بريد إلكتروني عند إلغاء الحجز</p>
                      </div>
                      <button onClick={() => handleToggleChange('send_cancellation_email')} className={`relative w-14 h-7 rounded-full transition-colors ${settings.send_cancellation_email ? 'bg-teal-500' : 'bg-slate-300 dark:bg-slate-600'}`}>
                        <span className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${settings.send_cancellation_email ? 'right-1' : 'left-1'}`} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">إشعارات الأدمن</p>
                        <p className="text-sm text-slate-500">إرسال إشعارات للمدراء عند الحجوزات الجديدة</p>
                      </div>
                      <button onClick={() => handleToggleChange('admin_email_notifications')} className={`relative w-14 h-7 rounded-full transition-colors ${settings.admin_email_notifications ? 'bg-teal-500' : 'bg-slate-300 dark:bg-slate-600'}`}>
                        <span className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${settings.admin_email_notifications ? 'right-1' : 'left-1'}`} />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeSection === 'maintenance' && (
                <div className="space-y-6">
                  <div className="flex items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                    <div className="p-3 rounded-xl bg-rose-500/10">
                      <AlertCircle className="w-6 h-6 text-rose-500" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">وضع الصيانة</h2>
                      <p className="text-sm text-slate-500">إدارة حالة الموقع والصيانة</p>
                    </div>
                  </div>

                  <div className={`p-4 rounded-xl border-2 ${settings.maintenance_mode ? 'border-rose-500 bg-rose-50 dark:bg-rose-900/20' : 'border-slate-200 dark:border-slate-700'}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-slate-900 dark:text-white">تفعيل وضع الصيانة</p>
                        <p className="text-sm text-slate-500">عند التفعيل، لن يتمكن الزوار من الوصول للموقع</p>
                      </div>
                      <button onClick={() => handleToggleChange('maintenance_mode')} className={`relative w-14 h-7 rounded-full transition-colors ${settings.maintenance_mode ? 'bg-rose-500' : 'bg-slate-300 dark:bg-slate-600'}`}>
                        <span className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow transition-all ${settings.maintenance_mode ? 'right-1' : 'left-1'}`} />
                      </button>
                    </div>
                  </div>

                  {settings.maintenance_mode && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="space-y-4"
                    >
                      <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800">
                        <div className="flex items-center gap-2 text-rose-600 mb-2">
                          <AlertCircle className="w-5 h-5" />
                          <span className="font-medium">تحذير: الموقع في وضع الصيانة</span>
                        </div>
                        <p className="text-sm text-rose-500">لن يتمكن الزوار من الوصول للموقع حتى تقوم بإلغاء وضع الصيانة</p>
                      </div>
                      
                      <div className="space-y-2">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">رسالة الصيانة</label>
                        <textarea
                          value={settings.maintenance_message}
                          onChange={(e) => setSettings({ ...settings, maintenance_message: e.target.value })}
                          rows={3}
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                          placeholder="الموقع تحت الصيانة..."
                        />
                      </div>
                    </motion.div>
                  )}

                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                    <h3 className="font-medium mb-4">إجراءات سريعة</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <button 
                        onClick={async () => {
                          try {
                            await api.post('/admin/settings/clear-cache')
                            await showSuccess('تم مسح الكاش بنجاح')
                          } catch (err) {
                            await showError('حدث خطأ')
                          }
                        }}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-right"
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <Trash2 className="w-5 h-5 text-rose-500" />
                          <span className="font-medium">مسح الكاش</span>
                        </div>
                        <p className="text-sm text-slate-500">مسح ملفات التخزين المؤقت</p>
                      </button>
                      <button 
                        onClick={async () => {
                          const result = await showConfirm('هل تريد إنشاء نسخة احتياطية؟', 'إنشاء نسخة احتياطية')
                          if (!result.isConfirmed) return
                          try {
                            const res = await api.post('/admin/settings/backup')
                            await showSuccess(`تم إنشاء النسخة الاحتياطية: ${res.data.filename} (${res.data.size})`)
                          } catch (err) {
                            await showError('حدث خطأ أثناء إنشاء النسخة الاحتياطية')
                          }
                        }}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-right"
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <Download className="w-5 h-5 text-emerald-500" />
                          <span className="font-medium">نسخة احتياطية</span>
                        </div>
                        <p className="text-sm text-slate-500">إنشاء نسخة احتياطية من قاعدة البيانات</p>
                      </button>
                      <button 
                        onClick={async () => {
                          const result = await showConfirm('هل تريد تحسين قاعدة البيانات؟', 'تحسين قاعدة البيانات')
                          if (!result.isConfirmed) return
                          try {
                            const res = await api.post('/admin/settings/optimize-db')
                            await showSuccess(`تم تحسين ${res.data.tables_optimized} جدول بنجاح`)
                          } catch (err) {
                            await showError('حدث خطأ أثناء تحسين قاعدة البيانات')
                          }
                        }}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-right"
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <Database className="w-5 h-5 text-purple-500" />
                          <span className="font-medium">تحسين قاعدة البيانات</span>
                        </div>
                        <p className="text-sm text-slate-500">تحسين أداء قاعدة البيانات</p>
                      </button>
                      <button 
                        onClick={() => window.location.reload()}
                        className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-right"
                      >
                        <div className="flex items-center gap-3 mb-2">
                          <RefreshCw className="w-5 h-5 text-blue-500" />
                          <span className="font-medium">تحديث الصفحة</span>
                        </div>
                        <p className="text-sm text-slate-500">إعادة تحميل لوحة التحكم</p>
                      </button>
                    </div>
                  </div>

                  {/* System Health Section */}
                  <SystemHealthSection />
                  
                  {/* Backups Section */}
                  <BackupsSection />
                  
                  {/* Logs Section */}
                  <LogsSection />
                  
                  {/* Test Email Section */}
                  <TestEmailSection />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
    </div>
  )
}

// ==================== Admin Notifications Tab ====================
function AdminNotificationsTab({ onNavigate }) {
  const queryClient = useQueryClient()

  const { data: notificationsData, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get('/notifications').then((r) => r.data),
  })

  const markReadMutation = useMutation({
    mutationFn: (id) => api.post(`/notifications/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications'])
      queryClient.invalidateQueries(['notifications-unread-count'])
      queryClient.invalidateQueries(['notifications-preview'])
    },
  })

  const markAllReadMutation = useMutation({
    mutationFn: () => api.post('/notifications/read-all'),
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications'])
      queryClient.invalidateQueries(['notifications-unread-count'])
      queryClient.invalidateQueries(['notifications-preview'])
    },
  })

  const notifications = notificationsData?.data || []
  const unreadCount = notifications.filter((n) => !n.read_at).length

  if (isLoading) {
    return (
      <div>
        <h1 className="text-2xl font-bold mb-6">الإشعارات</h1>
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">الإشعارات</h1>
      {unreadCount > 0 && (
        <div className="flex justify-end mb-4">
          <button
            onClick={() => markAllReadMutation.mutate()}
            disabled={markAllReadMutation.isPending}
            className="text-sm text-teal-500 hover:underline"
          >
            تحديد الكل كمقروء
          </button>
        </div>
      )}
      {notifications.length === 0 ? (
        <div className="text-center py-16 rounded-2xl bg-slate-800/50 border border-slate-700">
          <Bell className="w-16 h-16 mx-auto text-slate-400 mb-4" />
          <h3 className="text-lg font-bold mb-2 text-white">لا توجد إشعارات</h3>
          <p className="text-slate-400">ستظهر هنا إشعارات الحجوزات والتذاكر والتقييمات</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notification, i) => {
            const type = notification.data?.type
            const config = getNotificationConfig(type)
            const IconComponent = config.icon
            const link = getNotificationLink(notification)
            const content = (
              <>
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg shrink-0 ${config.color}`}>
                    <IconComponent className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium mb-0.5 text-white">{config.label}</p>
                    <p className="text-sm text-slate-400">{notification.data?.message}</p>
                    <p className="text-xs text-slate-500 mt-2">
                      {new Date(notification.created_at).toLocaleDateString('ar-EG', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  {!notification.read_at && (
                    <div className="w-2 h-2 rounded-full bg-teal-500 shrink-0 mt-2" />
                  )}
                </div>
              </>
            )
            const className = `p-4 rounded-xl transition block text-right ${
              notification.read_at
                ? 'bg-slate-800/50 border border-slate-700'
                : 'bg-teal-900/20 border border-teal-700/50'
            }`
            const handleClick = () => {
              if (!notification.read_at) markReadMutation.mutate(notification.id)
              if (link?.tab && typeof onNavigate === 'function') onNavigate(link.tab)
            }
            return (
              <motion.div
                key={notification.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                onClick={handleClick}
                className={className + ' cursor-pointer hover:border-slate-600'}
              >
                {content}
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ==================== Cancelled Bookings Tab ====================
function CancelledBookingsTab() {
  const [page, setPage] = useState(1)

  const { data: bookingsData, isLoading } = useQuery({
    queryKey: ['admin-bookings-cancelled', page],
    queryFn: () => api.get(`/admin/bookings?page=${page}&status=cancelled`).then(r => r.data),
  })

  const bookings = bookingsData?.data || []

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">الحجوزات الملغاة</h1>

      {isLoading ? (
        <LoadingTable rows={5} cols={6} />
      ) : bookings.length === 0 ? (
        <EmptyState message="لا توجد حجوزات ملغاة" />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3 text-right text-sm font-medium">رقم الحجز</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">المستخدم</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">الرحلة</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">سبب الإلغاء</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">طريقة الاسترداد</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">تاريخ الإلغاء</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {bookings.map((booking) => (
                  <tr key={booking.id} className="bg-white dark:bg-slate-900">
                    <td className="px-4 py-3 text-sm font-mono">{booking.booking_reference}</td>
                    <td className="px-4 py-3 text-sm">{booking.user?.name}</td>
                    <td className="px-4 py-3 text-sm">{booking.trip?.vessel?.name_ar}</td>
                    <td className="px-4 py-3 text-sm">{booking.cancellation_reason || '-'}</td>
                    <td className="px-4 py-3 text-sm">
                      {booking.refund_method === 'mail' ? 'البريد' : booking.refund_method === 'bank_transfer' ? 'تحويل بنكي' : booking.refund_method === 'wallet' ? 'رصيد لمشتريات مستقبلية' : '-'}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {booking.cancelled_at && new Date(booking.cancelled_at).toLocaleString('ar-EG')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {bookingsData?.last_page > 1 && (
            <Pagination currentPage={page} lastPage={bookingsData.last_page} onPageChange={setPage} />
          )}
        </>
      )}
    </div>
  )
}

// ==================== Offers Tab ====================
const DAYS_OF_WEEK = [
  { value: 'saturday', label: 'السبت' },
  { value: 'sunday', label: 'الأحد' },
  { value: 'monday', label: 'الإثنين' },
  { value: 'tuesday', label: 'الثلاثاء' },
  { value: 'wednesday', label: 'الأربعاء' },
  { value: 'thursday', label: 'الخميس' },
  { value: 'friday', label: 'الجمعة' },
]

function OffersTab() {
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editingOffer, setEditingOffer] = useState(null)
  const [page, setPage] = useState(1)

  const { data: offersData, isLoading } = useQuery({
    queryKey: ['admin-offers', page],
    queryFn: () => api.get(`/admin/offers?page=${page}`).then(r => r.data),
  })

  const { data: trips } = useQuery({
    queryKey: ['admin-trips-list-offers'],
    queryFn: () => api.get('/admin/trips?per_page=500').then(r => r.data?.data || r.data || []),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/offers/${id}`),
    onSuccess: () => queryClient.invalidateQueries(['admin-offers']),
  })

  const offers = offersData?.data || []

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">العروض والخصومات</h1>
        <button
          onClick={() => { setEditingOffer(null); setShowForm(true) }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-500 text-white font-medium hover:bg-teal-600"
        >
          <Plus className="w-4 h-4" />
          إضافة عرض
        </button>
      </div>

      {isLoading ? (
        <LoadingTable rows={5} cols={7} />
      ) : offers.length === 0 ? (
        <EmptyState message="لا توجد عروض. أضف عرضاً لتشجيع الحجوزات." />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3 text-right text-sm font-medium">العرض</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">الخصم</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">الفترة</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">الأيام</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">ينطبق على</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">الحالة</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {offers.map((offer) => (
                  <tr key={offer.id} className="bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium">{offer.name_ar}</p>
                        {offer.promo_code && (
                          <p className="text-xs text-amber-600 dark:text-amber-400 font-mono mt-0.5">{offer.promo_code}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-teal-600">
                      {String(offer.discount_type || '').toLowerCase() === 'percentage'
                        ? `نسبة ${Number(offer.discount_value)}%`
                        : `${Number(offer.discount_value)} ج.م`}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {new Date(offer.start_date).toLocaleDateString('ar-EG')} - {new Date(offer.end_date).toLocaleDateString('ar-EG')}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {offer.applicable_days?.length ? offer.applicable_days.join(', ') : 'كل الأيام'}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {offer.applies_to === 'all_trips' ? 'كل الرحلات' : `${offer.trips?.length || 0} رحلة`}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${offer.is_active ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                        {offer.is_active ? 'نشط' : 'غير نشط'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => { setEditingOffer(offer); setShowForm(true) }}
                          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600"
                          title="تعديل"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            showDeleteConfirm('حذف هذا العرض؟', 'تأكيد الحذف').then((result) => {
                              if (result.isConfirmed) deleteMutation.mutate(offer.id)
                            })
                          }}
                          className="p-1.5 rounded-lg hover:bg-rose-100 text-rose-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {offersData?.last_page > 1 && (
            <Pagination currentPage={page} lastPage={offersData.last_page} onPageChange={setPage} />
          )}
        </>
      )}

      <AnimatePresence>
        {showForm && (
          <OfferFormModal
            offer={editingOffer}
            trips={Array.isArray(trips) ? trips : trips?.data || []}
            onClose={() => setShowForm(false)}
            onSuccess={() => { queryClient.invalidateQueries(['admin-offers']); setShowForm(false) }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

function OfferFormModal({ offer, trips, onClose, onSuccess }) {
  const isEditing = !!offer?.id
  const [form, setForm] = useState({
    name_ar: offer?.name_ar || '',
    name_en: offer?.name_en || '',
    description_ar: offer?.description_ar || '',
    description_en: offer?.description_en || '',
    discount_type: offer?.discount_type || 'percentage',
    discount_value: offer?.discount_value || '',
    start_date: offer?.start_date?.split('T')[0] || '',
    end_date: offer?.end_date?.split('T')[0] || '',
    applicable_days: offer?.applicable_days || [],
    applies_to: offer?.applies_to || 'all_trips',
    min_booking_amount: offer?.min_booking_amount || '',
    max_discount_amount: offer?.max_discount_amount || '',
    min_passengers: offer?.min_passengers || '',
    promo_code: offer?.promo_code || '',
    priority: offer?.priority ?? 0,
    is_active: offer?.is_active ?? true,
    trip_ids: offer?.trips?.map(t => t.id) || [],
  })

  const mutation = useMutation({
    mutationFn: (data) => isEditing
      ? api.put(`/admin/offers/${offer.id}`, data)
      : api.post('/admin/offers', data),
    onSuccess: () => onSuccess(),
  })

  const toggleDay = (day) => {
    setForm(prev => ({
      ...prev,
      applicable_days: prev.applicable_days.includes(day)
        ? prev.applicable_days.filter(d => d !== day)
        : [...prev.applicable_days, day],
    }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const payload = {
      ...form,
      discount_value: Number(form.discount_value),
      min_booking_amount: form.min_booking_amount ? Number(form.min_booking_amount) : null,
      max_discount_amount: form.max_discount_amount ? Number(form.max_discount_amount) : null,
      min_passengers: form.min_passengers ? Number(form.min_passengers) : null,
      priority: Number(form.priority) || 0,
      trip_ids: form.applies_to === 'selected_trips' ? form.trip_ids : [],
    }
    mutation.mutate(payload)
  }

  return (
    <Modal title={isEditing ? 'تعديل العرض' : 'إضافة عرض جديد'} onClose={onClose} size="lg">
      <form onSubmit={handleSubmit} className="space-y-5">
        {mutation.error && (
          <p className="p-3 rounded-xl bg-rose-500/10 text-rose-600 text-sm">
            {mutation.error.response?.data?.message || 'حدث خطأ'}
          </p>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">اسم العرض (عربي) *</label>
            <input
              value={form.name_ar}
              onChange={(e) => setForm({ ...form, name_ar: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              placeholder="مثال: خصم نهاية الأسبوع"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">كود الخصم (اختياري)</label>
            <input
              value={form.promo_code}
              onChange={(e) => setForm({ ...form, promo_code: e.target.value.toUpperCase() })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 font-mono"
              placeholder="مثال: WEEKEND20"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">وصف العرض</label>
          <textarea
            value={form.description_ar}
            onChange={(e) => setForm({ ...form, description_ar: e.target.value })}
            rows={2}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            placeholder="وصف يظهر للمستخدم"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">نوع الخصم *</label>
            <select
              value={form.discount_type}
              onChange={(e) => setForm({ ...form, discount_type: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              <option value="percentage">نسبة مئوية</option>
              <option value="fixed">مبلغ ثابت</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">قيمة الخصم *</label>
            <input
              type="number"
              min={0}
              step={form.discount_type === 'percentage' ? 1 : 0.01}
              value={form.discount_value}
              onChange={(e) => setForm({ ...form, discount_value: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              placeholder={form.discount_type === 'percentage' ? '20' : '50'}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">الأولوية (0–255)</label>
            <input
              type="number"
              min={0}
              max={255}
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">تاريخ البداية *</label>
            <input
              type="date"
              value={form.start_date}
              onChange={(e) => setForm({ ...form, start_date: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">تاريخ النهاية *</label>
            <input
              type="date"
              value={form.end_date}
              onChange={(e) => setForm({ ...form, end_date: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">أيام التطبيق (اترك فارغاً لجميع الأيام)</label>
          <div className="flex flex-wrap gap-2">
            {DAYS_OF_WEEK.map((d) => (
              <button
                key={d.value}
                type="button"
                onClick={() => toggleDay(d.value)}
                className={`px-3 py-1.5 rounded-xl text-sm font-medium transition-all ${form.applicable_days.includes(d.value) ? 'bg-teal-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600'}`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">ينطبق على *</label>
          <select
            value={form.applies_to}
            onChange={(e) => setForm({ ...form, applies_to: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
          >
            <option value="all_trips">كل الرحلات</option>
            <option value="selected_trips">رحلات محددة</option>
          </select>
        </div>

        {form.applies_to === 'selected_trips' && (
          <div>
            <label className="block text-sm font-medium mb-2">اختر الرحلات</label>
            <select
              multiple
              value={form.trip_ids}
              onChange={(e) => setForm({ ...form, trip_ids: Array.from(e.target.selectedOptions, o => Number(o.value)) })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 min-h-[120px]"
            >
              {trips.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.vessel?.name_ar} - {new Date(t.date).toLocaleDateString('ar-EG')} {t.start_time?.slice(0, 5)}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500 mt-1">اضغط Ctrl لاختيار أكثر من رحلة</p>
          </div>
        )}

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">حد أدنى للحجز (ج.م) اختياري</label>
            <input
              type="number"
              min={0}
              step={0.01}
              value={form.min_booking_amount}
              onChange={(e) => setForm({ ...form, min_booking_amount: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              placeholder="مثال: 500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">حد أقصى للخصم (ج.م) للنسبة المئوية</label>
            <input
              type="number"
              min={0}
              step={0.01}
              value={form.max_discount_amount}
              onChange={(e) => setForm({ ...form, max_discount_amount: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              placeholder="مثال: 100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">الحد الأدنى لعدد الأشخاص</label>
            <input
              type="number"
              min={1}
              value={form.min_passengers}
              onChange={(e) => setForm({ ...form, min_passengers: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              placeholder="مثال: 5"
            />
            <p className="text-xs text-slate-500 mt-1">خصم عند الحجز لـ X أشخاص أو أكثر</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="is_active"
            checked={form.is_active}
            onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
            className="rounded border-slate-300"
          />
          <label htmlFor="is_active" className="text-sm font-medium">العرض نشط</label>
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800">
            إلغاء
          </button>
          <button type="submit" disabled={mutation.isPending} className="px-4 py-2 rounded-xl bg-teal-500 text-white font-medium hover:bg-teal-600 disabled:opacity-50">
            {mutation.isPending ? 'جاري الحفظ...' : (isEditing ? 'تحديث' : 'إضافة')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

// ==================== Trips Tab (Same as before) ====================
function TripsTab() {
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editingTrip, setEditingTrip] = useState(null)
  const [page, setPage] = useState(1)

  const { data: tripsData, isLoading } = useQuery({
    queryKey: ['admin-trips', page],
    queryFn: () => api.get(`/admin/trips?page=${page}`).then(r => r.data),
  })

  const { data: vessels } = useQuery({
    queryKey: ['admin-vessels-list'],
    queryFn: () => api.get('/admin/vessels').then(r => r.data),
  })

  const { data: locations } = useQuery({
    queryKey: ['admin-locations-list'],
    queryFn: () => api.get('/admin/locations').then(r => r.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/trips/${id}`),
    onSuccess: () => queryClient.invalidateQueries(['admin-trips']),
  })

  const trips = tripsData?.data || []

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">إدارة الرحلات</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">عرض وإدارة الرحلات والمواعيد</p>
        </div>
        <button
          onClick={() => { setEditingTrip(null); setShowForm(true) }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 text-white font-semibold shadow-lg shadow-teal-500/25 hover:shadow-teal-500/40 hover:from-teal-600 hover:to-cyan-700 transition-all"
        >
          <Plus className="w-4 h-4" />
          إضافة رحلة
        </button>
      </div>

      {isLoading ? (
        <LoadingTable rows={5} cols={7} />
      ) : trips.length === 0 ? (
        <EmptyState message="لا توجد رحلات" />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="px-5 py-4 text-right text-sm font-semibold text-slate-700 dark:text-slate-300">الرحلة</th>
                  <th className="px-5 py-4 text-right text-sm font-semibold text-slate-700 dark:text-slate-300">الموقع</th>
                  <th className="px-5 py-4 text-right text-sm font-semibold text-slate-700 dark:text-slate-300">التاريخ</th>
                  <th className="px-5 py-4 text-right text-sm font-semibold text-slate-700 dark:text-slate-300">الوقت</th>
                  <th className="px-5 py-4 text-right text-sm font-semibold text-slate-700 dark:text-slate-300">السعر</th>
                  <th className="px-5 py-4 text-right text-sm font-semibold text-slate-700 dark:text-slate-300">المقاعد</th>
                  <th className="px-5 py-4 text-right text-sm font-semibold text-slate-700 dark:text-slate-300 w-24">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {trips.map((trip) => (
                  <tr key={trip.id} className="group hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-4">
                        <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 flex-shrink-0 ring-1 ring-slate-200/50 dark:ring-slate-700">
                          {trip.cover_image?.url ? (
                            <img src={trip.cover_image.url} alt={trip.vessel?.name_ar} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Ship className="w-7 h-7 text-slate-400" />
                            </div>
                          )}
                          {trip.images?.length > 0 && (
                            <div className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded-md bg-black/70 text-white text-[10px] font-medium">
                              {trip.images.length}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-slate-200">{trip.vessel?.name_ar}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{trip.vessel?.vessel_type?.name_ar}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm text-slate-600 dark:text-slate-300">{trip.location?.name_ar || '—'}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{new Date(trip.date).toLocaleDateString('ar-EG')}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-300">
                        {trip.start_time?.slice(0, 5)}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {trip.price_after_discount != null && trip.price_after_discount < trip.original_price ? (
                        <div className="flex flex-col gap-0.5">
                          <span className="text-slate-400 dark:text-slate-500 line-through text-xs">{Number(trip.original_price).toLocaleString('ar-EG')} ج.م</span>
                          <span className="font-bold text-teal-600 dark:text-teal-400">{Number(trip.price_after_discount).toLocaleString('ar-EG')} ج.م</span>
                          <span className="text-[11px] text-emerald-600 dark:text-emerald-400">خصم {Number(trip.discount_amount_per_seat).toLocaleString('ar-EG')} ج.م</span>
                        </div>
                      ) : (
                        <span className="font-bold text-teal-600 dark:text-teal-400">{Number(trip.price).toLocaleString('ar-EG')} ج.م</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        {(trip.is_full || (trip.remaining_seats ?? trip.available_seats) === 0) && (
                          <span className="inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300">
                            مكتملة
                          </span>
                        )}
                        <div className="flex gap-1.5">
                          <span className="inline-flex px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400" title="كلياً">
                            {trip.total_seats ?? trip.available_seats}
                          </span>
                          <span className="inline-flex px-2 py-0.5 rounded-md text-xs font-medium bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400" title="محجوز">
                            {trip.reserved_seats ?? 0}
                          </span>
                          <span className="inline-flex px-2 py-0.5 rounded-md text-xs font-medium bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400" title="متبقي">
                            {trip.remaining_seats ?? trip.available_seats}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => { setEditingTrip(trip); setShowForm(true) }}
                          className="p-2.5 rounded-xl hover:bg-teal-50 dark:hover:bg-teal-900/20 text-slate-500 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
                          title="تعديل"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            showDeleteConfirm('حذف هذه الرحلة؟', 'تأكيد الحذف').then((result) => {
                              if (result.isConfirmed) deleteMutation.mutate(trip.id)
                            })
                          }}
                          className="p-2.5 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-900/20 text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                          title="حذف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {tripsData?.last_page > 1 && (
            <Pagination currentPage={page} lastPage={tripsData.last_page} onPageChange={setPage} />
          )}
        </>
      )}

      <AnimatePresence>
        {showForm && (
          <TripFormModal
            trip={editingTrip}
            vessels={vessels?.data || vessels || []}
            locations={locations?.data || locations || []}
            onClose={() => setShowForm(false)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

function TripFormModal({ trip, vessels, locations, onClose }) {
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState('info')
  const [savedTrip, setSavedTrip] = useState(trip) // Track the saved trip for new trips
  const isEditing = !!savedTrip
  const currentTripId = savedTrip?.id
  const [uploadingCover, setUploadingCover] = useState(false)
  const [uploadingGallery, setUploadingGallery] = useState(false)

  const [form, setForm] = useState({
    vessel_id: trip?.vessel_id || '',
    location_id: trip?.location_id || '',
    date: trip?.date?.split('T')[0] || '',
    start_time: trip?.start_time?.slice(0, 5) || '',
    end_time: trip?.end_time?.slice(0, 5) || '',
    duration_minutes: trip?.duration_minutes || 60,
    price: trip?.price || '',
    available_seats: trip?.available_seats || '',
    notes: trip?.notes || '',
    status: trip?.status || 'scheduled',
  })

  // Fetch trip images
  const { data: imagesData, refetch: refetchImages } = useQuery({
    queryKey: ['trip-images', currentTripId],
    queryFn: () => api.get(`/admin/trips/${currentTripId}/images`).then(r => r.data),
    enabled: !!currentTripId,
  })

  const mutation = useMutation({
    mutationFn: (data) => isEditing 
      ? api.put(`/admin/trips/${currentTripId}`, data)
      : api.post('/admin/trips', data),
    onSuccess: (response) => {
      queryClient.invalidateQueries(['admin-trips'])
      if (!isEditing) {
        // After creating new trip, save it and switch to images tab
        setSavedTrip(response.data.trip)
        setActiveTab('images')
      }
    },
  })

  // Upload Cover
  const uploadCoverMutation = useMutation({
    mutationFn: async (file) => {
      const formData = new FormData()
      formData.append('cover', file)
      return api.post(`/admin/trips/${currentTripId}/cover`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
    },
    onSuccess: () => {
      refetchImages()
      queryClient.invalidateQueries(['admin-trips'])
      setUploadingCover(false)
    },
  })

  // Upload Gallery
  const uploadGalleryMutation = useMutation({
    mutationFn: async (files) => {
      const formData = new FormData()
      for (const file of files) {
        formData.append('images[]', file)
      }
      return api.post(`/admin/trips/${currentTripId}/gallery`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
    },
    onSuccess: () => {
      refetchImages()
      queryClient.invalidateQueries(['admin-trips'])
      setUploadingGallery(false)
    },
  })

  // Delete Image
  const deleteImageMutation = useMutation({
    mutationFn: (imageId) => api.delete(`/admin/trips/${currentTripId}/images/${imageId}`),
    onSuccess: () => {
      refetchImages()
      queryClient.invalidateQueries(['admin-trips'])
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    mutation.mutate(form)
  }

  const handleCoverUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      setUploadingCover(true)
      uploadCoverMutation.mutate(file)
    }
  }

  const handleGalleryUpload = (e) => {
    const files = Array.from(e.target.files)
    if (files.length > 0) {
      setUploadingGallery(true)
      uploadGalleryMutation.mutate(files)
    }
  }

  return (
    <Modal title={isEditing ? 'تعديل الرحلة' : 'إضافة رحلة جديدة'} onClose={onClose} size="lg">
      {/* Tabs */}
      {isEditing && (
        <div className="flex gap-2 mb-6 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('info')}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all ${
              activeTab === 'info' ? 'bg-white dark:bg-slate-900 text-teal-600 shadow-sm' : 'text-slate-600'
            }`}
          >
            <Calendar className="w-4 h-4 inline ml-2" />
            البيانات الأساسية
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('images')}
            className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all ${
              activeTab === 'images' ? 'bg-white dark:bg-slate-900 text-teal-600 shadow-sm' : 'text-slate-600'
            }`}
          >
            <ImageIcon className="w-4 h-4 inline ml-2" />
            الصور
          </button>
        </div>
      )}

      {/* Info Tab */}
      {activeTab === 'info' && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">المركب</label>
              <select
                value={form.vessel_id}
                onChange={(e) => setForm({ ...form, vessel_id: e.target.value })}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                <option value="">اختر المركب</option>
                {vessels.map((v) => (
                  <option key={v.id} value={v.id}>{v.name_ar}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">الموقع</label>
              <select
                value={form.location_id}
                onChange={(e) => setForm({ ...form, location_id: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              >
                <option value="">اختر الموقع</option>
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>{l.name_ar}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">التاريخ</label>
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">وقت البداية</label>
              <input type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} required className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">وقت النهاية</label>
              <input type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} required className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">المدة (دقيقة)</label>
              <input type="number" value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: e.target.value })} required className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">السعر (ج.م)</label>
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">المقاعد</label>
              <input type="number" value={form.available_seats} onChange={(e) => setForm({ ...form, available_seats: e.target.value })} required className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800" />
            </div>
          </div>

          {mutation.error && <p className="text-rose-600 text-sm">{mutation.error.response?.data?.message || 'حدث خطأ'}</p>}

          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700">إلغاء</button>
            <button type="submit" disabled={mutation.isPending} className="px-4 py-2 rounded-xl bg-teal-500 text-white font-medium hover:bg-teal-600 disabled:opacity-50">
              {mutation.isPending ? 'جاري الحفظ...' : isEditing ? 'تحديث' : 'إضافة'}
            </button>
          </div>
        </form>
      )}

      {/* Images Tab */}
      {activeTab === 'images' && isEditing && (
        <div className="space-y-6">
          {/* Cover Image Section */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-teal-500/10 to-cyan-500/5 border border-teal-500/20">
            <h4 className="font-bold mb-3 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-teal-600" />
              صورة الغلاف
            </h4>
            
            {imagesData?.cover ? (
              <div className="relative rounded-xl overflow-hidden group">
                <img 
                  src={imagesData.cover.url} 
                  alt="Cover" 
                  className="w-full h-48 object-cover"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <label className="p-3 rounded-xl bg-teal-500 text-white cursor-pointer hover:bg-teal-600 transition">
                    <Upload className="w-5 h-5" />
                    <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
                  </label>
                  <button
                    type="button"
                    onClick={() => deleteImageMutation.mutate(imagesData.cover.id)}
                    className="p-3 rounded-xl bg-rose-500 text-white hover:bg-rose-600 transition"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center h-48 border-2 border-dashed border-teal-500/30 rounded-xl cursor-pointer hover:bg-teal-500/5 transition">
                {uploadingCover ? (
                  <div className="text-center">
                    <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    <span className="text-sm text-slate-500">جاري الرفع...</span>
                  </div>
                ) : (
                  <>
                    <Upload className="w-10 h-10 text-teal-500 mb-2" />
                    <span className="text-sm text-slate-500">اضغط لرفع صورة الغلاف</span>
                    <span className="text-xs text-slate-400 mt-1">PNG, JPG حتى 5MB</span>
                  </>
                )}
                <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" disabled={uploadingCover} />
              </label>
            )}
          </div>

          {/* Gallery Images Section */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-violet-500/10 to-purple-500/5 border border-violet-500/20">
            <h4 className="font-bold mb-3 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-violet-600" />
              صور التفاصيل
              <span className="text-xs text-slate-500 mr-auto">({imagesData?.gallery?.length || 0} صور)</span>
            </h4>

            {/* Upload Area */}
            <label className="flex items-center justify-center h-24 border-2 border-dashed border-violet-500/30 rounded-xl cursor-pointer hover:bg-violet-500/5 transition mb-4">
              {uploadingGallery ? (
                <div className="text-center">
                  <div className="w-6 h-6 border-4 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-1" />
                  <span className="text-sm text-slate-500">جاري الرفع...</span>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Plus className="w-6 h-6 text-violet-500" />
                  <span className="text-sm text-slate-500">إضافة صور جديدة (يمكنك اختيار عدة صور)</span>
                </div>
              )}
              <input type="file" accept="image/*" multiple onChange={handleGalleryUpload} className="hidden" disabled={uploadingGallery} />
            </label>

            {/* Gallery Grid */}
            {imagesData?.gallery?.length > 0 ? (
              <div className="grid grid-cols-3 gap-3">
                {imagesData.gallery.map((image) => (
                  <div key={image.id} className="relative rounded-xl overflow-hidden group aspect-square">
                    <img src={image.url} alt={image.alt_text} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => {
                          showDeleteConfirm('حذف هذه الصورة؟', 'تأكيد الحذف').then((result) => {
                            if (result.isConfirmed) {
                              deleteImageMutation.mutate(image.id)
                            }
                          })
                        }}
                        className="p-2 rounded-lg bg-rose-500 text-white hover:bg-rose-600 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center py-4 text-slate-400 text-sm">لا توجد صور للتفاصيل</p>
            )}
          </div>

          <div className="flex justify-end">
            <button type="button" onClick={onClose} className="px-6 py-2 rounded-xl bg-teal-500 text-white font-medium hover:bg-teal-600">
              تم
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}

// ==================== Locations Tab (Simplified) ====================
function LocationsTab() {
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editingLocation, setEditingLocation] = useState(null)
  const [showImages, setShowImages] = useState(null)

  const { data: locations, isLoading } = useQuery({
    queryKey: ['admin-locations'],
    queryFn: () => api.get('/admin/locations').then(r => r.data),
  })

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/locations/${id}`),
    onSuccess: () => queryClient.invalidateQueries(['admin-locations']),
  })

  const locationsList = locations?.data || locations || []

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">إدارة المواقع</h1>
        <button
          onClick={() => { setEditingLocation(null); setShowForm(true) }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-500 text-white font-medium hover:bg-teal-600"
        >
          <Plus className="w-4 h-4" />
          إضافة موقع
        </button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-48 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />)}
        </div>
      ) : locationsList.length === 0 ? (
        <EmptyState message="لا توجد مواقع" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {locationsList.map((location) => (
            <div key={location.id} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="relative h-32 rounded-xl overflow-hidden mb-3 bg-slate-100 dark:bg-slate-800">
                {location.images?.length > 0 ? (
                  <img src={location.images[0].url} alt={location.name_ar} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400"><ImageIcon className="w-10 h-10" /></div>
                )}
                <div className="absolute top-2 left-2 px-2 py-1 rounded-lg bg-black/50 text-white text-xs">{location.images?.length || 0} صور</div>
              </div>
              <h3 className="font-bold mb-2">{location.name_ar}</h3>
              <div className="flex items-center gap-2">
                <button onClick={() => setShowImages(location)} className="flex-1 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-medium">الصور</button>
                <button onClick={() => { setEditingLocation(location); setShowForm(true) }} className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800"><Pencil className="w-4 h-4" /></button>
                <button onClick={() => {
                  showDeleteConfirm('حذف هذا الموقع؟', 'تأكيد الحذف').then((result) => {
                    if (result.isConfirmed) deleteMutation.mutate(location.id)
                  })
                }} className="p-2 rounded-xl bg-rose-100 text-rose-600"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showForm && <LocationFormModal location={editingLocation} onClose={() => setShowForm(false)} />}
        {showImages && <LocationImagesModal location={showImages} onClose={() => setShowImages(null)} />}
      </AnimatePresence>
    </div>
  )
}

function LocationFormModal({ location, onClose }) {
  const queryClient = useQueryClient()
  const isEditing = !!location
  const [form, setForm] = useState({
    name: location?.name || '', name_ar: location?.name_ar || '',
    description: location?.description || '', description_ar: location?.description_ar || '',
    address: location?.address || '', latitude: location?.latitude || '', longitude: location?.longitude || '',
    is_active: location?.is_active ?? true,
  })

  const mutation = useMutation({
    mutationFn: (data) => isEditing ? api.put(`/admin/locations/${location.id}`, data) : api.post('/admin/locations', data),
    onSuccess: () => { queryClient.invalidateQueries(['admin-locations']); onClose() },
  })

  const handleSubmit = (e) => { e.preventDefault(); mutation.mutate(form) }

  return (
    <Modal title={isEditing ? 'تعديل الموقع' : 'إضافة موقع'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium mb-1">الاسم (إنجليزي)</label><input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800" /></div>
          <div><label className="block text-sm font-medium mb-1">الاسم (عربي)</label><input type="text" value={form.name_ar} onChange={(e) => setForm({ ...form, name_ar: e.target.value })} required className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800" /></div>
        </div>
        <div><label className="block text-sm font-medium mb-1">الوصف (عربي)</label><textarea value={form.description_ar} onChange={(e) => setForm({ ...form, description_ar: e.target.value })} rows={3} className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800" /></div>
        <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="w-4 h-4 rounded" /><span className="text-sm">نشط</span></label>
        {mutation.error && <p className="text-rose-600 text-sm">{mutation.error.response?.data?.message || 'حدث خطأ'}</p>}
        <div className="flex justify-end gap-3 pt-4">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700">إلغاء</button>
          <button type="submit" disabled={mutation.isPending} className="px-4 py-2 rounded-xl bg-teal-500 text-white font-medium disabled:opacity-50">{mutation.isPending ? 'جاري الحفظ...' : isEditing ? 'تحديث' : 'إضافة'}</button>
        </div>
      </form>
    </Modal>
  )
}

function LocationImagesModal({ location, onClose }) {
  const queryClient = useQueryClient()
  const [uploading, setUploading] = useState(false)

  const uploadMutation = useMutation({
    mutationFn: async (files) => {
      const formData = new FormData()
      for (const file of files) formData.append('images[]', file)
      return api.post(`/admin/locations/${location.id}/images`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
    },
    onSuccess: () => { queryClient.invalidateQueries(['admin-locations']); setUploading(false) },
  })

  const deleteMutation = useMutation({
    mutationFn: (imageId) => api.delete(`/admin/locations/${location.id}/images/${imageId}`),
    onSuccess: () => queryClient.invalidateQueries(['admin-locations']),
  })

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files)
    if (files.length > 0) { setUploading(true); uploadMutation.mutate(files) }
  }

  return (
    <Modal title={`صور ${location.name_ar}`} onClose={onClose} size="lg">
      <div className="space-y-4">
        <label className="flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-500 text-white font-medium cursor-pointer hover:bg-teal-600 w-fit">
          <Upload className="w-4 h-4" />رفع صور
          <input type="file" multiple accept="image/*" onChange={handleFileChange} className="hidden" />
        </label>
        {uploading && <span className="text-sm text-slate-500">جاري الرفع...</span>}
        {location.images?.length > 0 ? (
          <div className="grid grid-cols-3 gap-4">
            {location.images.map((img) => (
              <div key={img.id} className="relative group rounded-xl overflow-hidden">
                <img src={img.url} alt={img.alt_text} className="w-full h-28 object-cover" />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <button onClick={() => {
                    showDeleteConfirm('حذف هذه الصورة؟', 'تأكيد الحذف').then((result) => {
                      if (result.isConfirmed) deleteMutation.mutate(img.id)
                    })
                  }} className="p-2 rounded-lg bg-rose-500 text-white"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center py-8 text-slate-500">لا توجد صور</p>
        )}
      </div>
    </Modal>
  )
}

// ==================== Vessels Tab (Simplified) ====================
function VesselsTab() {
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [editingVessel, setEditingVessel] = useState(null)

  const { data: vessels, isLoading } = useQuery({
    queryKey: ['admin-vessels'],
    queryFn: () => api.get('/admin/vessels').then(r => r.data),
  })

  const { data: vesselTypes } = useQuery({
    queryKey: ['admin-vessel-types'],
    queryFn: () => api.get('/admin/vessel-types').then(r => r.data),
  })

  const vesselsList = vessels?.data || vessels || []

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">إدارة المراكب</h1>
        <button onClick={() => { setEditingVessel(null); setShowForm(true) }} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-500 text-white font-medium hover:bg-teal-600">
          <Plus className="w-4 h-4" />إضافة مركب
        </button>
      </div>

      {isLoading ? <LoadingTable rows={4} cols={5} /> : vesselsList.length === 0 ? <EmptyState message="لا توجد مراكب" /> : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
          <table className="w-full">
            <thead className="bg-slate-50 dark:bg-slate-800/50">
              <tr>
                <th className="px-4 py-3 text-right text-sm font-medium">الصورة</th>
                <th className="px-4 py-3 text-right text-sm font-medium">الاسم</th>
                <th className="px-4 py-3 text-right text-sm font-medium">النوع</th>
                <th className="px-4 py-3 text-right text-sm font-medium">السعة</th>
                <th className="px-4 py-3 text-right text-sm font-medium">الصور</th>
                <th className="px-4 py-3 text-right text-sm font-medium">الحالة</th>
                <th className="px-4 py-3 text-right text-sm font-medium">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {vesselsList.map((vessel) => (
                <tr key={vessel.id} className="bg-white dark:bg-slate-900">
                  <td className="px-4 py-3">
                    {vessel.cover_image?.url ? (
                      <img src={vessel.cover_image.url} alt={vessel.name_ar} className="w-12 h-12 rounded-lg object-cover" />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                        <Ship className="w-5 h-5 text-slate-400" />
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3"><div className="font-medium">{vessel.name_ar}</div></td>
                  <td className="px-4 py-3 text-sm">{vessel.vessel_type?.name_ar}</td>
                  <td className="px-4 py-3 text-sm">{vessel.capacity} راكب</td>
                  <td className="px-4 py-3 text-sm">
                    <span className="flex items-center gap-1 text-slate-500">
                      <Camera className="w-4 h-4" />
                      {vessel.images?.length || 0}
                    </span>
                  </td>
                  <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${vessel.is_active ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-600'}`}>{vessel.is_active ? 'نشط' : 'غير نشط'}</span></td>
                  <td className="px-4 py-3"><button onClick={() => { setEditingVessel(vessel); setShowForm(true) }} className="p-1.5 rounded-lg hover:bg-slate-100"><Pencil className="w-4 h-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AnimatePresence>
        {showForm && <VesselFormModal vessel={editingVessel} vesselTypes={vesselTypes?.data || vesselTypes || []} onClose={() => setShowForm(false)} />}
      </AnimatePresence>
    </div>
  )
}

function VesselFormModal({ vessel, vesselTypes, onClose }) {
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState('basic')
  const [savedVessel, setSavedVessel] = useState(vessel) // Track the saved vessel for new vessels
  const isEditing = !!savedVessel
  const currentVesselId = savedVessel?.id
  
  const [form, setForm] = useState({
    name: vessel?.name || '', name_ar: vessel?.name_ar || '',
    vessel_type_id: vessel?.vessel_type_id || '', capacity: vessel?.capacity || '',
    description_ar: vessel?.description_ar || '', is_active: vessel?.is_active ?? true,
  })

  const mutation = useMutation({
    mutationFn: (data) => isEditing ? api.put(`/admin/vessels/${currentVesselId}`, data) : api.post('/admin/vessels', data),
    onSuccess: (response) => { 
      queryClient.invalidateQueries(['admin-vessels'])
      if (!isEditing) {
        // After creating new vessel, save it and switch to images tab
        setSavedVessel(response.data.vessel)
        setActiveTab('images')
      }
    },
  })

  // Image queries and mutations for editing mode
  const { data: imagesData, refetch: refetchImages } = useQuery({
    queryKey: ['vessel-images', currentVesselId],
    queryFn: () => api.get(`/admin/vessels/${currentVesselId}/images`).then(r => r.data),
    enabled: !!currentVesselId,
  })

  const uploadCoverMutation = useMutation({
    mutationFn: (file) => {
      const formData = new FormData()
      formData.append('cover', file)
      return api.post(`/admin/vessels/${currentVesselId}/cover`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
    },
    onSuccess: () => { refetchImages(); queryClient.invalidateQueries(['admin-vessels']) },
  })

  const uploadGalleryMutation = useMutation({
    mutationFn: (files) => {
      const formData = new FormData()
      Array.from(files).forEach((file) => formData.append('images[]', file))
      return api.post(`/admin/vessels/${currentVesselId}/gallery`, formData, { headers: { 'Content-Type': 'multipart/form-data' } })
    },
    onSuccess: () => { refetchImages(); queryClient.invalidateQueries(['admin-vessels']) },
  })

  const deleteImageMutation = useMutation({
    mutationFn: (imageId) => api.delete(`/admin/vessels/${currentVesselId}/images/${imageId}`),
    onSuccess: () => { refetchImages(); queryClient.invalidateQueries(['admin-vessels']) },
  })

  const handleSubmit = (e) => { e.preventDefault(); mutation.mutate(form) }

  return (
    <Modal title={isEditing ? 'تعديل المركب' : 'إضافة مركب'} onClose={onClose}>
      {/* Tabs for editing mode */}
      {isEditing && (
        <div className="flex gap-2 mb-4 border-b border-slate-200 dark:border-slate-700 pb-2">
          <button onClick={() => setActiveTab('basic')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'basic' ? 'bg-teal-500 text-white' : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>البيانات الأساسية</button>
          <button onClick={() => setActiveTab('images')} className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'images' ? 'bg-teal-500 text-white' : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'}`}>الصور</button>
        </div>
      )}

      {activeTab === 'basic' && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium mb-1">الاسم (عربي)</label><input type="text" value={form.name_ar} onChange={(e) => setForm({ ...form, name_ar: e.target.value })} required className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800" /></div>
            <div><label className="block text-sm font-medium mb-1">الاسم (إنجليزي)</label><input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-medium mb-1">النوع</label><select value={form.vessel_type_id} onChange={(e) => setForm({ ...form, vessel_type_id: e.target.value })} required className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"><option value="">اختر</option>{vesselTypes.map((t) => <option key={t.id} value={t.id}>{t.name_ar}</option>)}</select></div>
            <div><label className="block text-sm font-medium mb-1">السعة</label><input type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} required className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800" /></div>
          </div>
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="w-4 h-4 rounded" /><span className="text-sm">نشط</span></label>
          {mutation.error && <p className="text-rose-600 text-sm">{mutation.error.response?.data?.message || 'حدث خطأ'}</p>}
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700">إلغاء</button>
            <button type="submit" disabled={mutation.isPending} className="px-4 py-2 rounded-xl bg-teal-500 text-white font-medium disabled:opacity-50">{mutation.isPending ? 'جاري الحفظ...' : isEditing ? 'تحديث' : 'إضافة'}</button>
          </div>
        </form>
      )}

      {activeTab === 'images' && isEditing && (
        <div className="space-y-6">
          {/* Cover Image Section */}
          <div>
            <h4 className="text-sm font-medium mb-3">صورة الغلاف</h4>
            <div className="flex gap-4 items-start">
              {imagesData?.cover ? (
                <div className="relative group">
                  <img src={imagesData.cover.url} alt="غلاف المركب" className="w-32 h-32 object-cover rounded-xl border-2 border-teal-500" />
                  <button onClick={() => deleteImageMutation.mutate(imagesData.cover.id)} className="absolute -top-2 -right-2 w-6 h-6 bg-rose-500 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity">×</button>
                </div>
              ) : (
                <div className="w-32 h-32 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl flex items-center justify-center text-slate-400">
                  <Camera className="w-8 h-8" />
                </div>
              )}
              <label className="cursor-pointer">
                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files[0] && uploadCoverMutation.mutate(e.target.files[0])} />
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-500 text-white text-sm font-medium hover:bg-teal-600 transition-colors">
                  <Upload className="w-4 h-4" />
                  {uploadCoverMutation.isPending ? 'جاري الرفع...' : imagesData?.cover ? 'تغيير الغلاف' : 'رفع صورة الغلاف'}
                </span>
              </label>
            </div>
          </div>

          {/* Gallery Images Section */}
          <div>
            <h4 className="text-sm font-medium mb-3">صور التفاصيل</h4>
            <div className="grid grid-cols-4 gap-3 mb-3">
              {imagesData?.gallery?.map((img) => (
                <div key={img.id} className="relative group">
                  <img src={img.url} alt="صورة المركب" className="w-full h-24 object-cover rounded-xl border border-slate-200 dark:border-slate-700" />
                  <button onClick={() => deleteImageMutation.mutate(img.id)} className="absolute -top-2 -right-2 w-6 h-6 bg-rose-500 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity">×</button>
                </div>
              ))}
              {(!imagesData?.gallery || imagesData.gallery.length === 0) && (
                <div className="col-span-4 py-8 text-center text-slate-400">لا توجد صور</div>
              )}
            </div>
            <label className="cursor-pointer inline-block">
              <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => e.target.files.length && uploadGalleryMutation.mutate(e.target.files)} />
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-medium hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                <Plus className="w-4 h-4" />
                {uploadGalleryMutation.isPending ? 'جاري الرفع...' : 'إضافة صور'}
              </span>
            </label>
          </div>

          {(deleteImageMutation.error || uploadCoverMutation.error || uploadGalleryMutation.error) && (
            <p className="text-rose-600 text-sm">حدث خطأ أثناء العملية</p>
          )}
        </div>
      )}
    </Modal>
  )
}

// ==================== Bookings Tab (Simplified) ====================
function BookingsTab() {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [viewingUser, setViewingUser] = useState(null)

  const { data: bookingsData, isLoading } = useQuery({
    queryKey: ['admin-bookings', page, statusFilter],
    queryFn: () => api.get(`/admin/bookings?page=${page}${statusFilter ? `&status=${statusFilter}` : ''}`).then(r => r.data),
  })

  const cancelMutation = useMutation({
    mutationFn: (id) => api.post(`/admin/bookings/${id}/cancel`),
    onSuccess: () => queryClient.invalidateQueries(['admin-bookings']),
  })

  const bookings = bookingsData?.data || []

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">إدارة الحجوزات</h1>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }} className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <option value="">كل الحالات</option>
          <option value="pending">قيد الانتظار</option>
          <option value="confirmed">مؤكد</option>
          <option value="cancelled">ملغى</option>
        </select>
      </div>

      {isLoading ? <LoadingTable rows={5} cols={7} /> : bookings.length === 0 ? <EmptyState message="لا توجد حجوزات" /> : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3 text-right text-sm font-medium">رقم الحجز</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">المستخدم</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">الرحلة</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">التاريخ</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">المبلغ</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">الحالة</th>
                  <th className="px-4 py-3 text-right text-sm font-medium">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {bookings.map((booking) => (
                  <tr key={booking.id} className="bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-4 py-3 text-sm font-mono">{booking.booking_reference}</td>
                    <td className="px-4 py-3 text-sm">
                      <button 
                        onClick={() => booking.user && setViewingUser(booking.user)}
                        className="flex items-center gap-2 hover:text-teal-600 transition-colors group"
                      >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center text-white text-xs font-bold">
                          {booking.user?.name?.charAt(0)}
                        </div>
                        <span className="group-hover:underline">{booking.user?.name}</span>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-sm">{booking.trip?.vessel?.name_ar}</td>
                    <td className="px-4 py-3 text-sm">{booking.trip?.date && new Date(booking.trip.date).toLocaleDateString('ar-EG')}</td>
                    <td className="px-4 py-3 text-sm font-medium text-teal-600">{booking.payment?.amount || '-'} ج.م</td>
                    <td className="px-4 py-3"><StatusBadge status={booking.status} /></td>
                    <td className="px-4 py-3">
                      {['pending', 'confirmed'].includes(booking.status) && (
                        <button onClick={() => {
                          showDeleteConfirm('هل أنت متأكد من إلغاء هذا الحجز؟', 'تأكيد الإلغاء').then((result) => {
                            if (result.isConfirmed) cancelMutation.mutate(booking.id)
                          })
                        }} className="px-3 py-1 rounded-lg bg-rose-100 text-rose-600 text-sm">إلغاء</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {bookingsData?.last_page > 1 && <Pagination currentPage={page} lastPage={bookingsData.last_page} onPageChange={setPage} />}
        </>
      )}

      <AnimatePresence>
        {viewingUser && (
          <UserDetailsModal user={viewingUser} onClose={() => setViewingUser(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}

// ==================== Shared Components ====================
function Modal({ title, children, onClose, size = 'md' }) {
  const sizeClasses = { md: 'max-w-lg', lg: 'max-w-2xl' }
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={(e) => e.stopPropagation()} className={`w-full ${sizeClasses[size]} max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-2xl shadow-xl`}>
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-bold">{title}</h3>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-4">{children}</div>
      </motion.div>
    </motion.div>
  )
}

function StatusBadge({ status }) {
  const styles = { scheduled: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600', completed: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600', cancelled: 'bg-rose-100 dark:bg-rose-900/30 text-rose-600', pending: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600', confirmed: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600' }
  const labels = { scheduled: 'مجدولة', completed: 'مكتملة', cancelled: 'ملغاة', pending: 'قيد الانتظار', confirmed: 'مؤكد' }
  return <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || 'bg-slate-100 text-slate-600'}`}>{labels[status] || status}</span>
}

function Pagination({ currentPage, lastPage, onPageChange }) {
  return (
    <div className="flex items-center justify-center gap-2 mt-6">
      <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 disabled:opacity-50"><ChevronRight className="w-4 h-4" /></button>
      <span className="px-4 py-2 text-sm">{currentPage} من {lastPage}</span>
      <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === lastPage} className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 disabled:opacity-50"><ChevronLeft className="w-4 h-4" /></button>
    </div>
  )
}

function LoadingTable({ rows, cols }) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
      <div className="bg-slate-50 dark:bg-slate-800/50 h-12" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex border-t border-slate-200 dark:border-slate-800">
          {Array.from({ length: cols }).map((_, j) => <div key={j} className="flex-1 p-4"><div className="h-4 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" /></div>)}
        </div>
      ))}
    </div>
  )
}

function EmptyState({ message }) {
  return (
    <div className="text-center py-12 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
      <Ship className="w-12 h-12 mx-auto text-slate-400 mb-3" />
      <p className="text-slate-500 dark:text-slate-400">{message}</p>
    </div>
  )
}
