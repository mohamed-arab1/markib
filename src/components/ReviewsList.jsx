import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Star, MessageSquare } from 'lucide-react'
import api from '../lib/axios'
import ReviewItem from './ReviewItem'

export default function ReviewsList({ tripId, averageRating, reviewsCount }) {
  const { data: reviewsData, isLoading } = useQuery({
    queryKey: ['trips', tripId, 'reviews'],
    queryFn: () => api.get(`/trips/${tripId}/reviews`).then((r) => r.data),
  })

  const reviews = reviewsData?.data || []

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-32 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse"
          />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* إحصائيات التقييمات */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 rounded-2xl bg-gradient-to-r from-teal-50 to-cyan-50 dark:from-teal-900/20 dark:to-cyan-900/20 border border-teal-200 dark:border-teal-800"
      >
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h3 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">
              {averageRating > 0 ? averageRating.toFixed(1) : '0.0'}
            </h3>
            <div className="flex items-center gap-1 mb-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-6 h-6 ${
                    star <= Math.round(averageRating || 0)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-slate-300 dark:text-slate-600'
                  }`}
                />
              ))}
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              بناءً على {reviewsCount || 0} {reviewsCount === 1 ? 'تقييم' : reviewsCount > 1 ? 'تقييمات' : 'تقييم'}
            </p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 mb-1">
              <MessageSquare className="w-6 h-6" />
              <span className="text-2xl font-bold">{reviews.length}</span>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-500">
              {reviews.length === 1 ? 'تعليق' : reviews.length > 1 ? 'تعليقات' : 'لا توجد تعليقات'}
            </p>
          </div>
        </div>
      </motion.div>

      {/* قائمة التقييمات */}
      {reviews.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700"
        >
          <MessageSquare className="w-16 h-16 mx-auto text-slate-300 dark:text-slate-600 mb-4" />
          <p className="text-slate-600 dark:text-slate-400 mb-2 text-lg">
            لا توجد تقييمات بعد
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-500 mb-6">
            كن أول من يقيم هذه الرحلة!
          </p>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <ReviewItem key={review.id} review={review} tripId={tripId} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {reviewsData?.links && reviewsData.links.length > 3 && (
        <div className="flex justify-center gap-2">
          {reviewsData.links.map((link, index) => (
            <button
              key={index}
              onClick={() => {
                if (link.url) {
                  const url = new URL(link.url)
                  const page = url.searchParams.get('page')
                  // يمكن إضافة pagination logic هنا
                }
              }}
              disabled={!link.url}
              className={`px-4 py-2 rounded-lg ${
                link.active
                  ? 'bg-teal-500 text-white'
                  : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
              } disabled:opacity-50`}
              dangerouslySetInnerHTML={{ __html: link.label }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
