import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  User, Ship, Ticket, Calendar, Clock, MapPin, Phone, Mail, 
  Edit3, Check, X, ChevronLeft, Bell, Settings, LogOut,
  MessageSquare, Plus, Send, AlertCircle
} from 'lucide-react'
import api from '../lib/axios'
import { useAuth } from '../context/AuthContext'
import PageTransition from '../components/PageTransition'
import Swal from 'sweetalert2'
import { showDeleteConfirm, showSuccess, showError } from '../lib/swal'
import { getNotificationConfig, getNotificationLink } from '../lib/notificationHelpers'

const TABS = [
  { id: 'bookings', label: 'حجوزاتي', icon: Ticket },
  { id: 'support', label: 'الدعم الفني', icon: MessageSquare },
  { id: 'profile', label: 'الملف الشخصي', icon: User },
  { id: 'notifications', label: 'الإشعارات', icon: Bell },
]

const VALID_TABS = ['bookings', 'support', 'profile', 'notifications']

export default function Dashboard() {
  const { user, logout } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const tabFromUrl = searchParams.get('tab')
  const [activeTab, setActiveTab] = useState(VALID_TABS.includes(tabFromUrl) ? tabFromUrl : 'bookings')

  useEffect(() => {
    if (VALID_TABS.includes(tabFromUrl) && tabFromUrl !== activeTab) {
      setActiveTab(tabFromUrl)
    }
  }, [tabFromUrl])

  const setActiveTabAndUrl = (tab) => {
    setActiveTab(tab)
    setSearchParams(tab === 'bookings' ? {} : { tab })
  }

  if (!user) {
    return (
      <PageTransition>
        <div className="max-w-md mx-auto px-1.5 sm:px-3 py-20 text-center">
          <User className="w-16 h-16 mx-auto text-slate-400 mb-4" />
          <h2 className="text-xl font-bold mb-2">يرجى تسجيل الدخول</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6">سجّل الدخول للوصول إلى لوحة التحكم</p>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-500 text-white font-semibold"
          >
            تسجيل الدخول
          </Link>
        </div>
      </PageTransition>
    )
  }

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto px-1.5 sm:px-3 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-4 mb-2">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center text-white text-2xl font-bold">
              {user.name?.charAt(0)}
            </div>
            <div>
              <h1 className="text-2xl font-bold">مرحباً، {user.name}</h1>
              <p className="text-slate-500 dark:text-slate-400">{user.email}</p>
            </div>
          </div>
        </motion.div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTabAndUrl(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-white dark:bg-slate-900 text-teal-600 dark:text-teal-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'bookings' && <BookingsTab />}
            {activeTab === 'support' && <SupportTab />}
            {activeTab === 'profile' && <ProfileTab />}
            {activeTab === 'notifications' && <NotificationsTab />}
          </motion.div>
        </AnimatePresence>
      </div>
    </PageTransition>
  )
}

// ==================== Bookings Tab ====================
function BookingsTab() {
  const queryClient = useQueryClient()

  const { data: bookingsData, isLoading } = useQuery({
    queryKey: ['user-bookings'],
    queryFn: () => api.get('/bookings').then(r => r.data),
  })

  const cancelMutation = useMutation({
    mutationFn: ({ id, reason, refund_method }) =>
      api.post(`/bookings/${id}/cancel`, { reason, refund_method: refund_method || undefined }),
    onSuccess: () => {
      queryClient.invalidateQueries(['user-bookings'])
      showSuccess('تم إلغاء الحجز بنجاح')
    },
    onError: (err) => {
      const msg = err.response?.data?.message || err.response?.data?.errors
        ? Object.values(err.response.data.errors).flat().join(' ')
        : 'حدث خطأ أثناء إلغاء الحجز'
      showError(msg)
    },
  })

  const bookings = bookingsData?.data || []

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
        ))}
      </div>
    )
  }

  if (bookings.length === 0) {
    return (
      <div className="text-center py-16 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
        <Ticket className="w-16 h-16 mx-auto text-slate-400 mb-4" />
        <h3 className="text-lg font-bold mb-2">لا توجد حجوزات</h3>
        <p className="text-slate-500 dark:text-slate-400 mb-6">لم تقم بأي حجز بعد</p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-500 text-white font-semibold hover:bg-teal-600 transition"
        >
          <Ship className="w-4 h-4" />
          تصفح الرحلات
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {bookings.map((booking, i) => (
        <motion.div
          key={booking.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
        >
          <div className="flex flex-wrap gap-6 justify-between">
            {/* Booking Info */}
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-xl bg-teal-500/15">
                <Ship className="w-8 h-8 text-teal-600 dark:text-teal-400" />
              </div>
              <div>
                <h3 className="font-bold text-lg mb-1">{booking.trip?.vessel?.name_ar}</h3>
                <div className="flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {booking.trip?.date && new Date(booking.trip.date).toLocaleDateString('ar-EG', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {booking.trip?.start_time?.slice(0, 5)}
                  </span>
                  {booking.trip?.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {booking.trip.location.name_ar}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-xs text-slate-400">رقم الحجز: {booking.booking_reference}</p>
              </div>
            </div>

            {/* Status & Actions */}
            <div className="flex flex-col items-end gap-3">
              <div className="flex items-center gap-3">
                <span className={`px-3 py-1.5 rounded-full text-sm font-medium ${
                  booking.status === 'confirmed' 
                    ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600' 
                    : booking.status === 'cancelled' 
                    ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-600' 
                    : 'bg-amber-100 dark:bg-amber-900/30 text-amber-600'
                }`}>
                  {booking.status === 'confirmed' ? 'مؤكد' : booking.status === 'cancelled' ? 'ملغى' : 'قيد الانتظار'}
                </span>
                <span className="text-xl font-bold text-teal-600 dark:text-teal-400">
                  {booking.payment?.amount || (booking.trip?.price * booking.passengers_count)} ج.م
                </span>
              </div>
              <p className="text-sm text-slate-500">عدد الركاب: {booking.passengers_count}</p>
              
              {['pending', 'confirmed'].includes(booking.status) && (
                <button
                  onClick={() => {
                    const hasPaid = booking.payment?.status === 'completed'
                    const refundOptions = [
                      { value: 'mail', label: 'البريد' },
                      { value: 'bank_transfer', label: 'تحويل بنكي' },
                      { value: 'wallet', label: 'رصيد لمشتريات مستقبلية' },
                    ]
                    Swal.fire({
                      title: 'إلغاء الحجز',
                      html: `
                        <div class="text-right space-y-3">
                          <label class="block text-sm font-medium text-slate-700 dark:text-slate-300">سبب الإلغاء <span class="text-rose-500">*</span></label>
                          <textarea id="cancel-reason" class="cancel-reason-textarea" placeholder="اكتب سبب إلغاء الحجز..." required></textarea>
                          ${hasPaid ? `
                            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mt-4">طريقة استرداد المبلغ <span class="text-rose-500">*</span></label>
                            <select id="cancel-refund-method" class="cancel-refund-select" required>
                              <option value="">اختر طريقة الاسترداد</option>
                              ${refundOptions.map(o => `<option value="${o.value}">${o.label}</option>`).join('')}
                            </select>
                            <p class="text-xs text-slate-500 mt-1">لقد قمت بالدفع، اختر كيف تفضل استلام المبلغ المسترد.</p>
                          ` : ''}
                        </div>
                      `,
                      showCancelButton: true,
                      confirmButtonText: 'تأكيد الإلغاء',
                      cancelButtonText: 'تراجع',
                      confirmButtonColor: '#ef4444',
                      reverseButtons: true,
                      customClass: { popup: 'swal2-popup-arabic' },
                      preConfirm: () => {
                        const reason = document.getElementById('cancel-reason')?.value?.trim()
                        if (!reason) {
                          Swal.showValidationMessage('يرجى إدخال سبب الإلغاء')
                          return false
                        }
                        const refundMethod = hasPaid ? document.getElementById('cancel-refund-method')?.value : null
                        if (hasPaid && !refundMethod) {
                          Swal.showValidationMessage('يرجى اختيار طريقة استرداد المبلغ')
                          return false
                        }
                        return { reason, refund_method: refundMethod || undefined }
                      },
                    }).then((result) => {
                      if (result.isConfirmed && result.value) {
                        cancelMutation.mutate({
                          id: booking.id,
                          reason: result.value.reason,
                          refund_method: result.value.refund_method,
                        })
                      }
                    })
                  }}
                  disabled={cancelMutation.isPending}
                  className="px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-800 text-rose-600 text-sm font-medium hover:bg-rose-50 dark:hover:bg-rose-900/20 transition disabled:opacity-50"
                >
                  إلغاء الحجز
                </button>
              )}
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  )
}

// ==================== Profile Tab ====================
function ProfileTab() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  })

  const updateMutation = useMutation({
    mutationFn: (data) => api.put('/user/profile', data),
    onSuccess: (res) => {
      localStorage.setItem('user', JSON.stringify(res.data.user))
      queryClient.invalidateQueries(['user'])
      setEditing(false)
      window.location.reload()
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    updateMutation.mutate(form)
  }

  return (
    <div className="max-w-xl">
      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold">معلومات الحساب</h3>
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm text-teal-600 hover:bg-teal-50 dark:hover:bg-teal-900/20"
            >
              <Edit3 className="w-4 h-4" />
              تعديل
            </button>
          )}
        </div>

        {editing ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">الاسم</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">رقم الهاتف</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                placeholder="01xxxxxxxxx"
              />
            </div>

            {updateMutation.error && (
              <p className="text-rose-600 text-sm">{updateMutation.error.response?.data?.message || 'حدث خطأ'}</p>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={updateMutation.isPending}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-500 text-white font-medium hover:bg-teal-600 disabled:opacity-50"
              >
                <Check className="w-4 h-4" />
                {updateMutation.isPending ? 'جاري الحفظ...' : 'حفظ'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setForm({ name: user?.name || '', phone: user?.phone || '' })
                  setEditing(false)
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
                إلغاء
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800">
              <User className="w-5 h-5 text-slate-400" />
              <div>
                <p className="text-xs text-slate-500 mb-0.5">الاسم</p>
                <p className="font-medium">{user?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800">
              <Mail className="w-5 h-5 text-slate-400" />
              <div>
                <p className="text-xs text-slate-500 mb-0.5">البريد الإلكتروني</p>
                <p className="font-medium">{user?.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800">
              <Phone className="w-5 h-5 text-slate-400" />
              <div>
                <p className="text-xs text-slate-500 mb-0.5">رقم الهاتف</p>
                <p className="font-medium">{user?.phone || 'غير محدد'}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ==================== Support Tab ====================
function SupportTab() {
  const queryClient = useQueryClient()
  const [showNewTicket, setShowNewTicket] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState(null)

  const { data: ticketsData, isLoading } = useQuery({
    queryKey: ['user-support-tickets'],
    queryFn: () => api.get('/support').then(r => r.data),
  })

  const tickets = ticketsData?.data || []

  const statusLabels = {
    open: 'مفتوحة',
    in_progress: 'قيد المعالجة',
    waiting_customer: 'بانتظار ردك',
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

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
        ))}
      </div>
    )
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">تذاكر الدعم</h2>
        <button
          onClick={() => setShowNewTicket(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-500 text-white font-medium hover:bg-teal-600"
        >
          <Plus className="w-4 h-4" />
          تذكرة جديدة
        </button>
      </div>

      {tickets.length === 0 ? (
        <div className="text-center py-16 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
          <MessageSquare className="w-16 h-16 mx-auto text-slate-400 mb-4" />
          <h3 className="text-lg font-bold mb-2">لا توجد تذاكر دعم</h3>
          <p className="text-slate-500 dark:text-slate-400 mb-6">تواصل معنا إذا كان لديك أي استفسار</p>
          <button
            onClick={() => setShowNewTicket(true)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-500 text-white font-semibold"
          >
            <Plus className="w-4 h-4" />
            إنشاء تذكرة
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((ticket, i) => (
            <motion.div
              key={ticket.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => setSelectedTicket(ticket)}
              className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 cursor-pointer hover:border-teal-500 transition"
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-sm text-slate-500">{ticket.ticket_number}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[ticket.status]}`}>
                      {statusLabels[ticket.status]}
                    </span>
                  </div>
                  <h3 className="font-bold">{ticket.subject}</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    {new Date(ticket.created_at).toLocaleDateString('ar-EG')}
                  </p>
                </div>
                {ticket.latest_message && !ticket.latest_message.is_read && ticket.latest_message.user_id !== ticket.user_id && (
                  <div className="w-3 h-3 rounded-full bg-teal-500" />
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* New Ticket Modal */}
      <AnimatePresence>
        {showNewTicket && (
          <NewTicketModal onClose={() => setShowNewTicket(false)} />
        )}
      </AnimatePresence>

      {/* Ticket Chat Modal */}
      <AnimatePresence>
        {selectedTicket && (
          <TicketChatModal ticket={selectedTicket} onClose={() => setSelectedTicket(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}

function NewTicketModal({ onClose }) {
  const queryClient = useQueryClient()
  const [form, setForm] = useState({
    subject: '',
    description: '',
    category: 'other',
    priority: 'medium',
  })

  const mutation = useMutation({
    mutationFn: (data) => api.post('/support', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['user-support-tickets'])
      onClose()
    },
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    mutation.mutate(form)
  }

  const categories = [
    { value: 'booking', label: 'حجوزات' },
    { value: 'payment', label: 'مدفوعات' },
    { value: 'technical', label: 'مشكلة تقنية' },
    { value: 'complaint', label: 'شكوى' },
    { value: 'suggestion', label: 'اقتراح' },
    { value: 'other', label: 'أخرى' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-xl"
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-lg font-bold">تذكرة دعم جديدة</h3>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">الموضوع</label>
            <input
              type="text"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              required
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              placeholder="عنوان المشكلة أو الاستفسار"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">التصنيف</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              {categories.map((cat) => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">التفاصيل</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
              rows={4}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
              placeholder="اشرح مشكلتك أو استفسارك بالتفصيل..."
            />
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
              {mutation.isPending ? 'جاري الإرسال...' : 'إرسال'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )
}

function TicketChatModal({ ticket: initialTicket, onClose }) {
  const queryClient = useQueryClient()
  const [message, setMessage] = useState('')

  const { data: ticket } = useQuery({
    queryKey: ['user-support-ticket', initialTicket.id],
    queryFn: () => api.get(`/support/${initialTicket.id}`).then(r => r.data),
    initialData: initialTicket,
    refetchInterval: 5000, // Auto-refresh every 5 seconds
  })

  const sendMutation = useMutation({
    mutationFn: (msg) => api.post(`/support/${ticket.id}/message`, { message: msg }),
    onSuccess: () => {
      queryClient.invalidateQueries(['user-support-ticket', ticket.id])
      queryClient.invalidateQueries(['user-support-tickets'])
      setMessage('')
    },
  })

  const handleSend = (e) => {
    e.preventDefault()
    if (message.trim()) {
      sendMutation.mutate(message)
    }
  }

  const statusLabels = {
    open: 'مفتوحة',
    in_progress: 'قيد المعالجة',
    waiting_customer: 'بانتظار ردك',
    resolved: 'تم الحل',
    closed: 'مغلقة',
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl h-[80vh] flex flex-col bg-white dark:bg-slate-900 rounded-2xl shadow-xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm text-slate-500">{ticket.ticket_number}</span>
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800">
                {statusLabels[ticket.status]}
              </span>
            </div>
            <h3 className="font-bold">{ticket.subject}</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-slate-900">
          {ticket.messages?.length === 0 ? (
            <div className="flex items-center justify-center h-full text-slate-400">
              <p>لا توجد رسائل بعد</p>
            </div>
          ) : (
            ticket.messages?.map((msg) => {
              const isUser = msg.user_id === ticket.user_id
              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    isUser ? 'bg-teal-500 text-white' : 'bg-slate-300 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                  }`}>
                    <span className="text-xs font-bold">{msg.user?.name?.charAt(0)?.toUpperCase() || 'U'}</span>
                  </div>
                  <div className={`max-w-[75%] ${isUser ? 'items-end' : 'items-start'} flex flex-col`}>
                    <div
                      className={`p-4 rounded-2xl shadow-sm ${
                        isUser
                          ? 'bg-teal-500 text-white rounded-br-sm'
                          : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-bl-sm'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.message}</p>
                    </div>
                    <p className={`text-xs mt-1 px-1 ${isUser ? 'text-right' : 'text-left'} text-slate-400`}>
                      {new Date(msg.created_at).toLocaleString('ar-EG', { 
                        month: 'short', 
                        day: 'numeric', 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </p>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* Send Message */}
        {!['resolved', 'closed'].includes(ticket.status) ? (
          <form onSubmit={handleSend} className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="flex gap-2">
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="اكتب رسالتك..."
                rows={2}
                className="flex-1 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 resize-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    if (message.trim()) handleSend(e)
                  }
                }}
              />
              <button
                type="submit"
                disabled={sendMutation.isPending || !message.trim()}
                className="px-6 py-3 rounded-xl bg-teal-500 text-white font-medium hover:bg-teal-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                <Send className="w-5 h-5" />
                {sendMutation.isPending ? 'جاري الإرسال...' : 'إرسال'}
              </button>
            </div>
            <p className="text-xs text-slate-400 mt-2">اضغط Enter للإرسال، Shift+Enter للسطر الجديد</p>
          </form>
        ) : (
          <div className="p-4 border-t border-slate-200 dark:border-slate-800 text-center text-slate-500 bg-amber-50 dark:bg-amber-900/20">
            <p className="font-medium">تم إغلاق هذه التذكرة</p>
            <p className="text-xs mt-1">لا يمكن إرسال رسائل جديدة</p>
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}

// ==================== Notifications Tab ====================
function NotificationsTab() {
  const queryClient = useQueryClient()

  const { data: notificationsData, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get('/notifications').then(r => r.data),
  })

  const markReadMutation = useMutation({
    mutationFn: (id) => api.post(`/notifications/${id}/read`),
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications'])
      queryClient.invalidateQueries(['notifications-unread-count'])
    },
  })

  const markAllReadMutation = useMutation({
    mutationFn: () => api.post('/notifications/read-all'),
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications'])
      queryClient.invalidateQueries(['notifications-unread-count'])
    },
  })

  const notifications = notificationsData?.data || []
  const unreadCount = notifications.filter(n => !n.read_at).length

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
        ))}
      </div>
    )
  }

  if (notifications.length === 0) {
    return (
      <div className="text-center py-16 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
        <Bell className="w-16 h-16 mx-auto text-slate-400 mb-4" />
        <h3 className="text-lg font-bold mb-2">لا توجد إشعارات</h3>
        <p className="text-slate-500 dark:text-slate-400">ستظهر هنا الإشعارات الخاصة بحجوزاتك</p>
      </div>
    )
  }

  return (
    <div>
      {unreadCount > 0 && (
        <div className="flex justify-end mb-4">
          <button
            onClick={() => markAllReadMutation.mutate()}
            disabled={markAllReadMutation.isPending}
            className="text-sm text-teal-600 hover:underline"
          >
            تحديد الكل كمقروء
          </button>
        </div>
      )}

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
                  <p className="font-medium mb-0.5">{config.label}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{notification.data?.message}</p>
                  <p className="text-xs text-slate-400 mt-2">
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
              ? 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
              : 'bg-teal-50 dark:bg-teal-900/20 border border-teal-200 dark:border-teal-800'
          }`
          return (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => {
                if (!notification.read_at) {
                  markReadMutation.mutate(notification.id)
                }
              }}
            >
              {link ? (
                <Link
                  to={`${link.to}${link.tab ? `?tab=${link.tab}` : ''}`}
                  className={className + ' cursor-pointer hover:border-teal-300 dark:hover:border-teal-700'}
                >
                  {content}
                </Link>
              ) : (
                <div className={className + ' cursor-pointer'}>{content}</div>
              )}
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
