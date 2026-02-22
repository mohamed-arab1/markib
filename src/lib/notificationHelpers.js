import { Bell, Ship, MessageSquare, Star, AlertCircle, Ticket } from 'lucide-react'

const TYPE_CONFIG = {
  booking_confirmation: { label: 'تأكيد حجز', icon: Ship, color: 'text-teal-600 dark:text-teal-400 bg-teal-100 dark:bg-teal-900/30' },
  booking_cancelled: { label: 'إلغاء حجز', icon: AlertCircle, color: 'text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30' },
  booking_cancelled_staff: { label: 'إلغاء حجز', icon: AlertCircle, color: 'text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30' },
  new_booking: { label: 'حجز جديد', icon: Ticket, color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/30' },
  new_support_ticket: { label: 'تذكرة دعم جديدة', icon: MessageSquare, color: 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30' },
  support_ticket_reply: { label: 'رد من الدعم', icon: MessageSquare, color: 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30' },
  support_ticket_customer_reply: { label: 'رد عميل على تذكرة', icon: MessageSquare, color: 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30' },
  new_review: { label: 'تقييم جديد', icon: Star, color: 'text-violet-600 dark:text-violet-400 bg-violet-100 dark:bg-violet-900/30' },
}

export function getNotificationConfig(type) {
  return TYPE_CONFIG[type] || { label: 'إشعار', icon: Bell, color: 'text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800' }
}

/** رابط مناسب حسب نوع الإشعار (لتوجيه المستخدم من قائمة الإشعارات) */
export function getNotificationLink(notification) {
  const data = notification?.data || {}
  if (data.ticket_id != null) return { to: '/dashboard', tab: 'support' }
  if (data.booking_id != null) return { to: '/dashboard', tab: 'bookings' }
  if (data.review_id != null) return { to: '/admin', tab: 'reviews' }
  return null
}
