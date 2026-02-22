import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Calendar, Clock, Ship, Percent, ChevronLeft } from 'lucide-react'
import api from '../lib/axios'
import PageTransition from '../components/PageTransition'

function getImageUrl(url) {
  if (!url) return null
  if (url.startsWith('http')) return url
  const apiBase = import.meta.env.VITE_API_URL || '/api'
  const base = apiBase.replace(/\/api\/?$/, '')
  return base ? `${base}${url.startsWith('/') ? '' : '/'}${url}` : url
}

function getTripImage(trip) {
  // فقط صورة الغلاف (cover image) - أولوية للرحلة ثم المركب
  return trip.cover_image?.url || trip.vessel?.cover_image?.url || null
}

const TRIP_TYPE_LABELS = { sunset: 'رحلات غروب', dinner_night: 'رحلات عشاء ليليه' }

export default function Trips() {
  const [searchParams] = useSearchParams()
  const typeFromUrl = searchParams.get('type') // sunset | dinner_night
  const [date, setDate] = useState('')
  const [vesselType, setVesselType] = useState('')

  const { data: vesselTypes } = useQuery({
    queryKey: ['vessel-types'],
    queryFn: () => api.get('/vessel-types').then(r => r.data),
  })

  const { data: tripsData, isLoading } = useQuery({
    queryKey: ['trips', date, vesselType, typeFromUrl],
    queryFn: () => {
      const params = new URLSearchParams()
      if (date) params.set('date', date)
      if (vesselType) params.set('vessel_type', vesselType)
      if (typeFromUrl === 'sunset' || typeFromUrl === 'dinner_night') params.set('type', typeFromUrl)
      return api.get(`/trips?${params}`).then(r => r.data)
    },
  })

  const trips = tripsData?.data || []
  const pageTitle = TRIP_TYPE_LABELS[typeFromUrl] || 'رحلات نيلية مميزة'
  const pageSubtitle = typeFromUrl ? (typeFromUrl === 'sunset' ? 'استمتع برحلات الغروب على النيل' : 'عشاء ليلي على النيل') : 'تصفح الرحلات المتاحة واحجز رحلتك على نهر النيل'

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-1.5 sm:px-3 lg:px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-teal-600 dark:text-teal-400 font-medium hover:underline mb-4"
          >
            <ChevronLeft className="w-4 h-4" />
            الرئيسية
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-l from-teal-600 to-cyan-500 bg-clip-text text-transparent mb-2">
            {pageTitle}
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            {pageSubtitle}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="flex flex-wrap gap-5 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm mb-12"
        >
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">التاريخ</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-teal-500"
            />
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">نوع المركب</label>
            <select
              value={vesselType}
              onChange={(e) => setVesselType(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-teal-500"
            >
              <option value="">الكل</option>
              {vesselTypes?.map((t) => (
                <option key={t.id} value={t.id}>{t.name_ar}</option>
              ))}
            </select>
          </div>
        </motion.div>

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
            ))}
          </div>
        ) : trips.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 rounded-2xl bg-slate-100 dark:bg-slate-800/50"
          >
            <Ship className="w-16 h-16 mx-auto text-slate-400 mb-4" />
            <p className="text-slate-600 dark:text-slate-400">لا توجد رحلات متاحة حالياً</p>
          </motion.div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {trips.map((trip, i) => (
              <motion.div
                key={trip.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link to={`/trips/${trip.id}`}>
                  <motion.div
                    whileHover={{ y: -6, boxShadow: '0 20px 40px -12px rgba(20, 184, 166, 0.2)' }}
                    className="group h-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-400/60 shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden"
                  >
                    {getTripImage(trip) ? (
                      <div className="aspect-video overflow-hidden">
                        <img
                          src={getImageUrl(getTripImage(trip))}
                          alt={trip.vessel?.name_ar || trip.location?.name_ar}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    ) : (
                      <div className="aspect-video bg-gradient-to-br from-teal-100 to-cyan-100 dark:from-teal-900/30 dark:to-cyan-900/30 flex items-center justify-center">
                        <Ship className="w-12 h-12 text-teal-400" />
                      </div>
                    )}
                    <div className="p-5">
                      <div className="flex justify-between items-start gap-3 mb-3">
                        <span className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-teal-500/15 text-teal-600 dark:text-teal-400">
                          {trip.vessel?.vessel_type?.name_ar}
                        </span>
                        <div className="text-left">
                          {trip.price_after_discount != null && trip.price_after_discount < trip.original_price ? (
                            <div className="flex flex-col items-end gap-0.5">
                              <span className="text-xs text-slate-400 line-through">{Number(trip.original_price).toLocaleString('ar-EG')} ج.م</span>
                              <span className="text-xl font-bold text-teal-600 dark:text-teal-400">{Number(trip.price_after_discount).toLocaleString('ar-EG')} ج.م</span>
                              <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                                خصم {trip.discount_amount_per_seat > 0 ? `${Number(trip.discount_amount_per_seat).toLocaleString('ar-EG')} ج.م` : ''}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xl font-bold text-teal-600 dark:text-teal-400">{Number(trip.price).toLocaleString('ar-EG')} ج.م</span>
                          )}
                        </div>
                      </div>
                      {trip.applicable_offers?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {trip.applicable_offers.slice(0, 2).map((o) => (
                            <span key={o.id} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-400 border border-amber-200/50 dark:border-amber-800/50">
                              <Percent className="w-3 h-3 flex-shrink-0" />
                              {o.name_ar} {o.discount_type === 'percentage' ? `${o.discount_value}%` : `${o.discount_value} ج.م`}
                            </span>
                          ))}
                        </div>
                      )}
                      <h3 className="font-bold text-base mb-2 text-slate-800 dark:text-slate-100 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                        {trip.vessel?.name_ar}
                      </h3>
                      <div className="flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(trip.date).toLocaleDateString('ar-EG')}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {trip.start_time?.slice(0, 5)} - {trip.duration_minutes} دقيقة
                        </span>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {(trip.is_full || (trip.remaining_seats ?? trip.available_seats) === 0) && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400">
                            مكتملة
                          </span>
                        )}
                        <div className="flex gap-1.5 text-xs">
                          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">{trip.total_seats ?? trip.available_seats} كلياً</span>
                          <span className="px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400">{trip.reserved_seats ?? 0} محجوز</span>
                          <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400">{trip.remaining_seats ?? trip.available_seats} متبقي</span>
                        </div>
                      </div>
                      {trip.location && (
                        <p className="mt-2 text-xs text-teal-600 dark:text-teal-400">
                          {trip.location.name_ar}
                        </p>
                      )}
                    </div>
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  )
}
