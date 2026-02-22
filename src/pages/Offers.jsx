import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Percent, Calendar, Tag, Users, Sparkles, Gift } from 'lucide-react'
import api from '../lib/axios'
import PageTransition from '../components/PageTransition'

function getDayLabel(day) {
  const days = {
    saturday: 'السبت',
    sunday: 'الأحد',
    monday: 'الإثنين',
    tuesday: 'الثلاثاء',
    wednesday: 'الأربعاء',
    thursday: 'الخميس',
    friday: 'الجمعة',
  }
  return days[day] || day
}

export default function Offers() {
  const { data: offers = [], isLoading } = useQuery({
    queryKey: ['offers'],
    queryFn: () => api.get('/offers').then(r => r.data),
  })

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-1.5 sm:px-3 lg:px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <Gift className="w-10 h-10 text-teal-500" />
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-l from-teal-600 to-cyan-500 bg-clip-text text-transparent">
              العروض والخصومات
            </h1>
          </div>
          <p className="text-slate-600 dark:text-slate-400">
            استمتع بأفضل العروض والخصومات الحصرية على رحلاتنا النيلية
          </p>
        </motion.div>

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
            ))}
          </div>
        ) : offers.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 rounded-2xl bg-slate-100 dark:bg-slate-800/50"
          >
            <Gift className="w-16 h-16 mx-auto text-slate-400 mb-4" />
            <p className="text-slate-600 dark:text-slate-400">لا توجد عروض متاحة حالياً</p>
          </motion.div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer, i) => (
              <motion.div
                key={offer.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-800 border-2 border-teal-200 dark:border-teal-800 hover:border-teal-400 dark:hover:border-teal-600 shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-teal-500/20 to-cyan-500/20 rounded-bl-full" />
                <div className="relative p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-1">
                        {offer.name_ar}
                      </h3>
                      {offer.description_ar && (
                        <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                          {offer.description_ar}
                        </p>
                      )}
                    </div>
                    <div className="ml-4 p-3 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 text-white shadow-lg">
                      <Percent className="w-6 h-6" />
                    </div>
                  </div>

                  <div className="mb-4 p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-amber-700 dark:text-amber-400">
                        الخصم
                      </span>
                      <span className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                        {offer.discount_type === 'percentage' ? (
                          `${offer.discount_value}%`
                        ) : (
                          `${offer.discount_value} ج.م`
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                      <Calendar className="w-4 h-4 text-teal-500" />
                      <span>
                        {new Date(offer.start_date).toLocaleDateString('ar-EG')} - {new Date(offer.end_date).toLocaleDateString('ar-EG')}
                      </span>
                    </div>

                    {offer.min_passengers && (
                      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                        <Users className="w-4 h-4 text-teal-500" />
                        <span>خصم عند الحجز لـ {offer.min_passengers} أشخاص أو أكثر</span>
                      </div>
                    )}

                    {offer.applicable_days && offer.applicable_days.length > 0 && (
                      <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                        <Calendar className="w-4 h-4 text-teal-500" />
                        <span>
                          {offer.applicable_days.map(getDayLabel).join('، ')}
                        </span>
                      </div>
                    )}

                    {offer.promo_code && (
                      <div className="flex items-center gap-2 text-sm">
                        <Tag className="w-4 h-4 text-teal-500" />
                        <span className="font-mono font-bold text-teal-600 dark:text-teal-400">
                          {offer.promo_code}
                        </span>
                      </div>
                    )}
                  </div>

                  {offer.applies_to === 'all_trips' ? (
                    <div className="px-3 py-1.5 rounded-lg bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-400 text-xs font-medium text-center">
                      ينطبق على جميع الرحلات
                    </div>
                  ) : (
                    <div className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 text-xs font-medium text-center">
                      ينطبق على رحلات محددة
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  )
}
