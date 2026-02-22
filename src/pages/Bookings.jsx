import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Calendar, Ship, Ticket, X } from 'lucide-react'
import api from '../lib/axios'
import { useAuth } from '../context/AuthContext'
import PageTransition from '../components/PageTransition'

export default function Bookings() {
  const { user } = useAuth()
  const { data: bookingsData, isLoading } = useQuery({
    queryKey: ['bookings'],
    queryFn: () => api.get('/bookings').then(r => r.data),
    enabled: !!user,
  })

  const bookings = bookingsData?.data || []

  if (!user) {
    return (
      <PageTransition>
        <div className="max-w-2xl mx-auto px-1.5 sm:px-3 py-20 text-center">
          <Ticket className="w-16 h-16 mx-auto text-slate-400 mb-4" />
          <h2 className="text-xl font-bold mb-2">يرجى تسجيل الدخول</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6">سجلي الدخول لمشاهدة حجوزاتك</p>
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
      <div className="max-w-4xl mx-auto px-1.5 sm:px-3 py-12">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold mb-8"
        >
          حجوزاتي
        </motion.h1>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 rounded-2xl bg-slate-100 dark:bg-slate-800/50"
          >
            <Ticket className="w-16 h-16 mx-auto text-slate-400 mb-4" />
            <p className="text-slate-600 dark:text-slate-400 mb-6">لا توجد حجوزات</p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-500 text-white font-semibold"
            >
              تصفح الرحلات
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking, i) => (
              <motion.div
                key={booking.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap gap-4 justify-between items-center"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-teal-500/15">
                    <Ship className="w-6 h-6 text-teal-600 dark:text-teal-400" />
                  </div>
                  <div>
                    <p className="font-semibold">{booking.trip?.vessel?.name_ar}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {new Date(booking.trip?.date).toLocaleDateString('ar-EG')} - {booking.trip?.start_time?.slice(0, 5)}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">رقم الحجز: {booking.booking_reference}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    booking.status === 'confirmed' ? 'bg-emerald-500/15 text-emerald-600' :
                    booking.status === 'cancelled' ? 'bg-rose-500/15 text-rose-600' :
                    'bg-amber-500/15 text-amber-600'
                  }`}>
                    {booking.status === 'confirmed' ? 'مؤكد' : booking.status === 'cancelled' ? 'ملغى' : 'قيد الانتظار'}
                  </span>
                  <span className="font-bold text-teal-600 dark:text-teal-400">
                    {booking.payment?.amount} ج.م
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  )
}
