import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Bell } from 'lucide-react'
import api from '../lib/axios'
import { getNotificationConfig } from '../lib/notificationHelpers'

export default function NotificationBell({ isAdminPage }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const queryClient = useQueryClient()

  const { data: countData } = useQuery({
    queryKey: ['notifications-unread-count'],
    queryFn: () => api.get('/notifications/unread-count').then((r) => r.data),
  })

  const markAllReadMutation = useMutation({
    mutationFn: () => api.post('/notifications/read-all'),
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications'])
      queryClient.invalidateQueries(['notifications-unread-count'])
      queryClient.invalidateQueries(['notifications-preview'])
    },
  })

  const { data: previewData, isLoading: previewLoading } = useQuery({
    queryKey: ['notifications-preview'],
    queryFn: () => api.get('/notifications?per_page=5').then((r) => r.data),
    enabled: open,
  })

  const unreadCount = countData?.unread_count ?? 0
  const previewList = previewData?.data || []

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false)
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  const allUrl = isAdminPage ? '/admin?tab=notifications' : '/dashboard?tab=notifications'

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`relative p-2.5 rounded-xl transition-colors ${
          isAdminPage
            ? 'bg-slate-800 hover:bg-slate-700 text-slate-300'
            : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400'
        }`}
        aria-label="الإشعارات"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-xs font-bold flex items-center justify-center">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className={`absolute top-full mt-2 right-0 w-80 max-h-[70vh] overflow-hidden rounded-2xl border shadow-xl z-50 ${
            isAdminPage
              ? 'bg-slate-800 border-slate-700'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
          }`}
        >
          <div className="p-3 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <span className="font-bold text-slate-800 dark:text-white">الإشعارات</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  markAllReadMutation.mutate()
                }}
                disabled={markAllReadMutation.isPending}
                className="text-sm text-teal-600 dark:text-teal-400 hover:underline"
              >
                تحديد الكل كمقروء
              </button>
            )}
          </div>
          <div className="overflow-y-auto max-h-[50vh]">
            {previewLoading ? (
              <div className="p-4 text-center text-slate-500">جاري التحميل...</div>
            ) : previewList.length === 0 ? (
              <div className="p-6 text-center text-slate-500 dark:text-slate-400 text-sm">
                لا توجد إشعارات
              </div>
            ) : (
              <ul className="divide-y divide-slate-200 dark:divide-slate-700">
                {previewList.slice(0, 5).map((n) => {
                  const config = getNotificationConfig(n.data?.type)
                  const Icon = config.icon
                  return (
                    <li key={n.id}>
                      <Link
                        to={allUrl}
                        onClick={() => setOpen(false)}
                        className={`flex items-start gap-2 p-3 text-right hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                          !n.read_at ? 'bg-teal-50/50 dark:bg-teal-900/20' : ''
                        }`}
                      >
                        <div className={`p-1.5 rounded-lg shrink-0 ${config.color}`}>
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-800 dark:text-white truncate">
                            {config.label}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                            {n.data?.message}
                          </p>
                        </div>
                        {!n.read_at && (
                          <span className="w-2 h-2 rounded-full bg-teal-500 shrink-0 mt-1.5" />
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
          <div className="p-2 border-t border-slate-200 dark:border-slate-700">
            <Link
              to={allUrl}
              onClick={() => setOpen(false)}
              className="block text-center py-2 text-sm font-medium text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/20 rounded-xl"
            >
              عرض كل الإشعارات
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
