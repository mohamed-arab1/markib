import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Star, MessageSquare, Send, User } from 'lucide-react'
import api from '../lib/axios'
import { useAuth } from '../context/AuthContext'

export default function ReviewItem({ review, tripId }) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [showReplyForm, setShowReplyForm] = useState(false)
  const [replyText, setReplyText] = useState('')

  const isSupport = user && ['admin', 'support'].includes(user.role)

  const replyMutation = useMutation({
    mutationFn: (data) => api.post(`/reviews/${review.id}/reply`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['trip', tripId])
      queryClient.invalidateQueries(['trips', tripId, 'reviews'])
      setReplyText('')
      setShowReplyForm(false)
    },
  })

  const handleReplySubmit = (e) => {
    e.preventDefault()
    if (!replyText.trim()) return
    replyMutation.mutate({ reply: replyText.trim() })
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
    >
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-full bg-teal-500/20 flex items-center justify-center flex-shrink-0">
          <User className="w-6 h-6 text-teal-600 dark:text-teal-400" />
        </div>
        
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <div>
              <h4 className="font-semibold text-slate-800 dark:text-white">
                {review.user?.name || 'مستخدم'}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {new Date(review.created_at).toLocaleDateString('ar-EG', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-4 h-4 ${
                    star <= review.rating
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-slate-300 dark:text-slate-600'
                  }`}
                />
              ))}
            </div>
          </div>

          {review.comment && (
            <p className="text-slate-700 dark:text-slate-300 mb-3 whitespace-pre-wrap">
              {review.comment}
            </p>
          )}

          {/* الردود */}
          {review.replies && review.replies.length > 0 && (
            <div className="mt-4 space-y-3 pr-4 border-r-2 border-teal-500/30">
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare className="w-4 h-4 text-teal-500" />
                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  ردود الدعم الفني ({review.replies.length})
                </span>
              </div>
              {review.replies.map((reply) => (
                <div key={reply.id} className="flex items-start gap-3 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg">
                  <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                    <MessageSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                        {reply.user?.name || 'دعم فني'}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {new Date(reply.created_at).toLocaleDateString('ar-EG', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                      {reply.reply}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* زر إضافة رد (للدعم الفني فقط) */}
          {isSupport && !showReplyForm && (
            <button
              onClick={() => setShowReplyForm(true)}
              className="mt-3 text-sm text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1"
            >
              <MessageSquare className="w-4 h-4" />
              إضافة رد
            </button>
          )}

          {/* نموذج الرد */}
          {isSupport && showReplyForm && (
            <form onSubmit={handleReplySubmit} className="mt-4">
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                rows={3}
                maxLength={1000}
                placeholder="اكتب ردك هنا..."
                className="w-full px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white placeholder-slate-400 focus:ring-2 focus:ring-teal-500 focus:border-transparent resize-none text-sm"
              />
              <div className="flex gap-2 mt-2">
                <motion.button
                  type="submit"
                  disabled={replyMutation.isPending || !replyText.trim()}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-4 py-2 rounded-lg bg-teal-500 text-white text-sm font-medium disabled:opacity-50 flex items-center gap-1"
                >
                  <Send className="w-3 h-3" />
                  {replyMutation.isPending ? 'جاري الإرسال...' : 'إرسال'}
                </motion.button>
                <button
                  type="button"
                  onClick={() => {
                    setShowReplyForm(false)
                    setReplyText('')
                  }}
                  className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-medium"
                >
                  إلغاء
                </button>
              </div>
              {replyMutation.error && (
                <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">
                  {replyMutation.error.response?.data?.message || 'حدث خطأ'}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </motion.div>
  )
}
