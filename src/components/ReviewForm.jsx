import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Star, Send } from 'lucide-react'
import api from '../lib/axios'
import { useAuth } from '../context/AuthContext'
import { showWarning } from '../lib/swal'

export default function ReviewForm({ tripId, bookingId, onSuccess }) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [rating, setRating] = useState(0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [comment, setComment] = useState('')

  const reviewMutation = useMutation({
    mutationFn: (data) => api.post('/reviews', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['trip', tripId])
      queryClient.invalidateQueries(['trips', tripId, 'reviews'])
      setRating(0)
      setComment('')
      if (onSuccess) onSuccess()
    },
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (rating === 0) {
      await showWarning('يرجى اختيار التقييم')
      return
    }
    reviewMutation.mutate({
      trip_id: tripId,
      booking_id: bookingId,
      rating,
      comment: comment.trim() || null,
    })
  }

  if (!user) {
    return null
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm"
    >
      <h3 className="text-xl font-bold mb-4 text-slate-800 dark:text-white">أضف تقييمك</h3>
      
      {reviewMutation.error && (
        <div className="mb-4 p-3 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 text-sm">
          {reviewMutation.error.response?.data?.message || 'حدث خطأ'}
        </div>
      )}

      <div className="mb-4">
        <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
          التقييم
        </label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(0)}
              className="focus:outline-none"
            >
              <Star
                className={`w-8 h-8 transition-colors ${
                  star <= (hoveredRating || rating)
                    ? 'fill-yellow-400 text-yellow-400'
                    : 'text-slate-300 dark:text-slate-600'
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
          التعليق (اختياري)
        </label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={4}
          maxLength={1000}
          placeholder="اكتب تعليقك هنا..."
          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none"
        />
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 text-left">
          {comment.length}/1000
        </p>
      </div>

      <motion.button
        type="submit"
        disabled={reviewMutation.isPending || rating === 0}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full py-3 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 text-white font-semibold disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {reviewMutation.isPending ? (
          'جاري الإرسال...'
        ) : (
          <>
            <Send className="w-4 h-4" />
            إرسال التقييم
          </>
        )}
      </motion.button>
    </motion.form>
  )
}
