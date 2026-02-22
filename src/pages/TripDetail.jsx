import { useState, useMemo } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Calendar, Clock, Ship, Percent, Tag, X, Star } from 'lucide-react'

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
function getImgUrl(img) {
  if (!img) return null
  if (img.url) return img.url
  if (img.path) return img.path.startsWith('/') ? img.path : `/storage/${img.path}`
  return null
}
function getAllTripImages(trip) {
  const imgs = []
  const add = (url, id) => {
    if (url && !imgs.some(x => x.url === url)) imgs.push({ url, id })
  }
  const c = trip.cover_image
  if (c) add(getImgUrl(c), c.id || 'cover')
  ;(trip.gallery_images || trip.images || []).forEach((img, i) => {
    const u = getImgUrl(img)
    if (u) add(u, img.id || `g${i}`)
  })
  ;(trip.vessel?.images || []).forEach((img, i) => {
    const u = getImgUrl(img)
    if (u) add(u, `v${img.id ?? i}`)
  })
  const vc = trip.vessel?.cover_image
  if (vc) add(getImgUrl(vc), 'vcover')
  return imgs
}
import Swal from 'sweetalert2'
import api from '../lib/axios'
import { useAuth } from '../context/AuthContext'
import PageTransition from '../components/PageTransition'
import ReviewForm from '../components/ReviewForm'
import ReviewsList from '../components/ReviewsList'

export default function TripDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [passengers, setPassengers] = useState(1)
  const [paymentMethod, setPaymentMethod] = useState('online')
  const [promoCode, setPromoCode] = useState('')
  const [lightboxImage, setLightboxImage] = useState(null)
  const [showReviewForm, setShowReviewForm] = useState(false)

  const { data: trip, isLoading } = useQuery({
    queryKey: ['trip', id],
    queryFn: () => api.get(`/trips/${id}`).then(r => r.data),
  })

  // الحصول على حجوزات المستخدم لهذه الرحلة
  const { data: bookingsData } = useQuery({
    queryKey: ['bookings'],
    queryFn: () => api.get('/bookings').then(r => r.data),
    enabled: !!user,
  })

  const tripIdNum = Number(id)
  
  // فلترة الحجوزات للرحلة الحالية
  const userBookingsForTrip = useMemo(() => {
    if (!bookingsData?.data) return []
    
    return bookingsData.data.filter((booking) => {
      // التحقق من trip_id في أماكن مختلفة محتملة
      const bookingTripId = booking.trip_id || booking.trip?.id
      const matchesTrip = Number(bookingTripId) === tripIdNum
      const isNotCancelled = booking.status !== 'cancelled'
      
      return matchesTrip && isNotCancelled
    })
  }, [bookingsData, tripIdNum])
  
  // البحث عن حجز لم يتم تقييمه بعد
  const { data: reviewsData } = useQuery({
    queryKey: ['trips', id, 'reviews'],
    queryFn: () => api.get(`/trips/${id}/reviews`).then(r => r.data),
    enabled: !!user,
  })
  
  // الحصول على IDs الحجوزات المقيّمة من قبل المستخدم الحالي
  const userReviewedBookingIds = useMemo(() => {
    if (!reviewsData?.data || !user) return []
    
    return reviewsData.data
      .filter(review => review.user_id === user.id)
      .map(r => r.booking_id)
  }, [reviewsData, user])
  
  // البحث عن حجز لم يقيمه المستخدم بعد
  const availableBookingForReview = useMemo(() => {
    return userBookingsForTrip.find(
      (booking) => !userReviewedBookingIds.includes(booking.id)
    )
  }, [userBookingsForTrip, userReviewedBookingIds])

  const bookMutation = useMutation({
    mutationFn: (payload) => api.post('/bookings', payload),
    onSuccess: () => {
      queryClient.invalidateQueries(['bookings'])
      queryClient.invalidateQueries(['trip', id])
      queryClient.invalidateQueries(['notifications'])
      queryClient.invalidateQueries(['notifications-unread-count'])
      navigate('/bookings')
    },
  })

  const handleBook = (e) => {
    e.preventDefault()
    if (!user) {
      navigate('/login')
      return
    }
    Swal.fire({
      title: 'تفاصيل الحجز',
      html: `
        <div class="text-right space-y-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">الحجز باسم <span class="text-rose-500">*</span></label>
            <input type="text" id="booked-for-name" class="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800" placeholder="اسم صاحب الحجز" value="${(user?.name || '').replace(/"/g, '&quot;')}" />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">ملاحظات (اختياري)</label>
            <textarea id="booking-notes" class="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 min-h-[80px]" placeholder="أي ملاحظات إضافية..."></textarea>
          </div>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'تأكيد الحجز',
      cancelButtonText: 'إلغاء',
      confirmButtonColor: '#14b8a6',
      reverseButtons: true,
      customClass: { popup: 'swal2-popup-arabic' },
      preConfirm: () => {
        const name = document.getElementById('booked-for-name')?.value?.trim()
        if (!name) {
          Swal.showValidationMessage('يرجى إدخال اسم صاحب الحجز')
          return false
        }
        const notes = document.getElementById('booking-notes')?.value?.trim() || ''
        return { booked_for_name: name, booking_notes: notes || undefined }
      },
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        bookMutation.mutate({
          trip_id: Number(id),
          passengers_count: passengers,
          payment_method: paymentMethod,
          ...(promoCode.trim() && { promo_code: promoCode.trim() }),
          booked_for_name: result.value.booked_for_name,
          ...(result.value.booking_notes && { booking_notes: result.value.booking_notes }),
        })
      }
    })
  }

  if (isLoading || !trip) {
    return (
      <PageTransition>
        <div className="max-w-4xl mx-auto px-1.5 sm:px-3 py-12">
          <div className="h-96 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
        </div>
      </PageTransition>
    )
  }

  const unitPrice = trip.price_after_discount ?? trip.price
  const subtotal = (trip.original_price ?? trip.price) * passengers
  const discount = subtotal - (unitPrice * passengers)
  const total = unitPrice * passengers

  const tripImage = getTripImage(trip)
  const galleryImages = getAllTripImages(trip)

  return (
    <PageTransition>
      <div className="max-w-4xl mx-auto px-1.5 sm:px-3 py-12">
        {tripImage && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 rounded-2xl overflow-hidden aspect-video bg-slate-200 dark:bg-slate-800"
          >
            <img src={getImageUrl(tripImage)} alt={trip.vessel?.name_ar} className="w-full h-full object-cover" />
          </motion.div>
        )}
        {galleryImages.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-8"
          >
            <h2 className="text-lg font-bold mb-3 text-slate-800 dark:text-white">معرض الصور</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-3">
              {galleryImages.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setLightboxImage(img.url)}
                  className="relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800 ring-2 ring-transparent hover:ring-teal-500 focus:ring-teal-500 focus:outline-none transition"
                >
                  <img src={getImageUrl(img.url)} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </motion.section>
        )}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid gap-8 lg:grid-cols-2"
        >
          <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-teal-500/15 text-teal-600 dark:text-teal-400">
                {trip.vessel?.vessel_type?.name_ar}
              </span>
              {trip.is_full && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400">
                  مكتملة - الرحلة امتلأت
                </span>
              )}
              {trip.applicable_offers?.length > 0 && trip.applicable_offers.map((o) => (
                <span key={o.id} className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400">
                  <Percent className="w-3 h-3" />
                  {o.name_ar}
                </span>
              ))}
            </div>
            <h1 className="text-3xl font-bold mb-4">{trip.vessel?.name_ar}</h1>
            <p className="text-slate-600 dark:text-slate-400 mb-6">{trip.notes}</p>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
                <Calendar className="w-5 h-5 text-teal-500" />
                {new Date(trip.date).toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
              <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
                <Clock className="w-5 h-5 text-teal-500" />
                {trip.start_time?.slice(0, 5)} - مدة {trip.duration_minutes} دقيقة
              </div>
              <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
                <Ship className="w-5 h-5 text-teal-500" />
                <span>المقاعد: {trip.total_seats ?? trip.available_seats} كلياً • {trip.reserved_seats ?? 0} محجوز • {trip.remaining_seats ?? trip.available_seats} متبقي</span>
              </div>
            </div>
          </div>

          <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <h2 className="text-xl font-bold mb-6 text-slate-800 dark:text-white">احجز رحلتك</h2>
            {trip.is_full ? (
              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                <p className="text-amber-700 dark:text-amber-400 font-medium">الرحلة مكتملة - امتلأت جميع المقاعد</p>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">لا يمكن الحجز حالياً. جرب رحلة أخرى أو تاريخاً آخر.</p>
              </div>
            ) : (
            <form onSubmit={handleBook} className="space-y-5">
              {bookMutation.error && (
                <p className="p-3 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 text-sm">
                  {bookMutation.error.response?.data?.message || 'حدث خطأ'}
                </p>
              )}

              <div>
                <label className="block text-sm font-medium mb-2">عدد المسافرين</label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPassengers(Math.max(1, passengers - 1))}
                    className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold"
                  >-</button>
                  <span className="flex-1 text-center font-semibold">{passengers}</span>
                  <button
                    type="button"
                    onClick={() => setPassengers(Math.min(trip.available_seats, passengers + 1))}
                    className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold"
                  >+</button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">كود الخصم (اختياري)</label>
                <div className="relative">
                  <Tag className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                    placeholder="أدخل كود الخصم"
                    className="w-full px-4 py-2.5 pr-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">طريقة الدفع</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                >
                  <option value="online">أونلاين</option>
                  <option value="card">بطاقة</option>
                  <option value="cash">نقدي</option>
                  <option value="bank_transfer">تحويل بنكي</option>
                </select>
              </div>

              <div className="p-5 rounded-xl bg-teal-50 dark:bg-teal-900/20 border border-teal-200/50 dark:border-teal-800/50 space-y-1">
                {discount > 0 && (
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    المجموع قبل الخصم: <span className="line-through">{subtotal} ج.م</span>
                    {' '}(خصم {discount} ج.م)
                  </p>
                )}
                <p className="text-slate-600 dark:text-slate-400">المبلغ الإجمالي</p>
                <p className="text-2xl font-bold text-teal-600 dark:text-teal-400">{total} ج.م</p>
              </div>

              {user ? (
                <motion.button
                  type="submit"
                  disabled={bookMutation.isPending}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 text-white font-semibold shadow-lg shadow-teal-500/30 disabled:opacity-50"
                >
                  {bookMutation.isPending ? 'جاري الحجز...' : 'تأكيد الحجز'}
                </motion.button>
              ) : (
                <Link to="/login">
                  <motion.span
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="block w-full py-3.5 text-center rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 text-white font-semibold"
                  >
                    تسجيل الدخول للحجز
                  </motion.span>
                </Link>
              )}
            </form>
            )}
          </div>
        </motion.div>

        {/* قسم التقييمات والتعليقات */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-12"
        >
          <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">التقييمات والتعليقات</h2>
            <div className="flex items-center gap-4">
              {trip.average_rating > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold text-slate-600 dark:text-slate-400">
                    {trip.average_rating.toFixed(1)}
                  </span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-5 h-5 ${
                          star <= Math.round(trip.average_rating || 0)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}
              {/* زر إضافة تقييم */}
              {user ? (
                userBookingsForTrip.length > 0 ? (
                  availableBookingForReview ? (
                    !showReviewForm && (
                      <motion.button
                        onClick={() => setShowReviewForm(true)}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 text-white font-semibold flex items-center gap-2 shadow-lg shadow-teal-500/30"
                      >
                        <Star className="w-5 h-5" />
                        أضف تقييمك
                      </motion.button>
                    )
                  ) : (
                    <div className="px-4 py-2 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
                      <p className="text-sm text-blue-700 dark:text-blue-400">
                        لقد قمت بتقييم هذه الرحلة بالفعل
                      </p>
                    </div>
                  )
                ) : (
                  <div className="px-4 py-2 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                    <p className="text-sm text-amber-700 dark:text-amber-400">
                      يجب أن يكون لديك حجز لهذه الرحلة لإضافة تقييم
                    </p>
                  </div>
                )
              ) : (
                <Link to="/login">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-600 text-white font-semibold flex items-center gap-2 shadow-lg shadow-teal-500/30"
                  >
                    <Star className="w-5 h-5" />
                    سجل الدخول لإضافة تقييم
                  </motion.button>
                </Link>
              )}
            </div>
          </div>
          
          {/* نموذج إضافة تقييم */}
          {user && availableBookingForReview && showReviewForm && (
            <div className="mb-8">
              <ReviewForm
                tripId={Number(id)}
                bookingId={availableBookingForReview.id}
                onSuccess={() => {
                  setShowReviewForm(false)
                }}
              />
              <div className="mt-4 text-right">
                <button
                  onClick={() => setShowReviewForm(false)}
                  className="text-sm text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300"
                >
                  إلغاء
                </button>
              </div>
            </div>
          )}

          {/* قائمة التقييمات */}
          <ReviewsList
            tripId={Number(id)}
            averageRating={trip.average_rating || 0}
            reviewsCount={trip.reviews_count || 0}
          />
        </motion.section>

        {lightboxImage && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
            onClick={() => setLightboxImage(null)}
          >
            <button
              type="button"
              className="absolute top-4 left-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
              onClick={() => setLightboxImage(null)}
              aria-label="إغلاق"
            >
              <X className="w-6 h-6" />
            </button>
            <div className="max-w-4xl max-h-[90vh] w-full p-4" onClick={(e) => e.stopPropagation()}>
              <img
                src={getImageUrl(lightboxImage)}
                alt=""
                className="w-full h-full object-contain rounded-xl"
              />
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  )
}
