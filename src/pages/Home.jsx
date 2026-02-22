import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Ship, MapPin, ChevronLeft, Sparkles, Sunset, UtensilsCrossed, Calendar, Clock } from 'lucide-react'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Pagination } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/pagination'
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
  return trip?.cover_image?.url || trip?.vessel?.cover_image?.url || trip?.vessel?.coverImage?.url || null
}

export default function Home() {
  const { data: homeData } = useQuery({
    queryKey: ['home'],
    queryFn: () => api.get('/home').then(r => r.data),
  })
  const heroSlides = homeData?.hero_slides || []
  const popularVessels = homeData?.popular_vessels || []

  const { data: locations = [] } = useQuery({
    queryKey: ['locations'],
    queryFn: () => api.get('/locations').then(r => r.data),
  })

  // رحلات غروب وعشاء ليلي: من الـ home API إن وُجدت، وإلا من واجهة الرحلات
  const sunsetTrips = homeData?.sunset_trips ?? []
  const dinnerTrips = homeData?.dinner_night_trips ?? []

  return (
    <PageTransition>
      <div>
        {/* Hero Carousel - Swiper بدون أسهم */}
        <section className="relative w-full h-[min(70vh,520px)] overflow-hidden bg-gradient-to-br from-teal-900 via-slate-900 to-cyan-900">
          {heroSlides.length > 0 ? (
            <Swiper
              modules={[Autoplay, Pagination]}
              spaceBetween={0}
              slidesPerView={1}
              autoplay={{ delay: 4500, disableOnInteraction: false }}
              pagination={{ clickable: true }}
              loop={heroSlides.length > 1}
              className="hero-swiper h-full w-full"
            >
              {heroSlides.map((slide, i) => (
                <SwiperSlide key={i}>
                  <div className="relative w-full h-full">
                    <img
                      src={getImageUrl(slide.url)}
                      alt={slide.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12">
                      <p className="text-2xl md:text-4xl font-bold text-white drop-shadow-lg">
                        {slide.title}
                      </p>
                      <p className="text-white/90 mt-1">
                        استمتع برحلة فريدة على نهر النيل
                      </p>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 flex flex-col items-center justify-center text-white px-6"
            >
              <Ship className="w-24 h-24 text-teal-400/80 mb-6" />
              <h1 className="text-3xl md:text-5xl font-bold text-center">رحلات نيلية مميزة</h1>
              <p className="text-lg text-white/80 mt-3 text-center max-w-xl">
                استمتع برحلة فريدة على نهر النيل الخالد في قلب القاهرة
              </p>
            </motion.div>
          )}
        </section>

        <div className="max-w-7xl mx-auto px-1.5 sm:px-3 lg:px-4 py-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-l from-teal-600 to-cyan-500 bg-clip-text text-transparent mb-2">
              مرحباً بكم في مركب
            </h1>
            <p className="text-slate-600 dark:text-slate-400">
              استمتع برحلة فريدة على نهر النيل الخالد في قلب القاهرة
            </p>
          </motion.div>

          {/* أفضل المراكب والأكثر طلباً */}
          {popularVessels.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="mb-16"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-teal-500" />
                  أفضل المراكب والأكثر طلباً
                </h2>
                <Link
                  to="/trips"
                  className="flex items-center gap-1 text-teal-600 dark:text-teal-400 font-medium hover:underline"
                >
                  كل الرحلات
                  <ChevronLeft className="w-4 h-4" />
                </Link>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {popularVessels.map((v, i) => (
                  <motion.div
                    key={v.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 + i * 0.05 }}
                  >
                    <Link to={v.next_trip_id ? `/trips/${v.next_trip_id}` : '/trips'}>
                      <div className="group overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-500/50 transition-all">
                        <div className="aspect-[16/10] bg-slate-200 dark:bg-slate-800 relative overflow-hidden">
                          {v.image_url ? (
                            <img
                              src={getImageUrl(v.image_url)}
                              alt={v.name_ar}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-teal-100 to-cyan-100 dark:from-teal-900/30 dark:to-cyan-900/30">
                              <Ship className="w-16 h-16 text-teal-400" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-500 text-white shadow-lg">
                            الأكثر طلباً
                          </span>
                          <div className="absolute bottom-0 left-0 right-0 p-4">
                            <h3 className="font-bold text-lg text-white">{v.name_ar}</h3>
                            {v.vessel_type && (
                              <p className="text-sm text-white/80 mt-0.5">{v.vessel_type}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </motion.section>
          )}

          {/* رحلات غروب - تظهر دائماً */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 }}
            className="mb-16"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Sunset className="w-6 h-6 text-amber-500" />
                رحلات غروب
              </h2>
              <Link
                to="/trips?type=sunset"
                className="flex items-center gap-1 text-teal-600 dark:text-teal-400 font-medium hover:underline"
              >
                عرض الكل
                <ChevronLeft className="w-4 h-4" />
              </Link>
            </div>
            {sunsetTrips.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {sunsetTrips.slice(0, 6).map((trip, i) => (
                  <motion.div
                    key={trip.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 + i * 0.05 }}
                  >
                    <Link to={`/trips/${trip.id}`}>
                      <div className="group overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-500/50 transition-all">
                        <div className="aspect-[16/10] bg-slate-200 dark:bg-slate-800 relative overflow-hidden">
                          {getTripImage(trip) ? (
                            <img
                              src={getImageUrl(getTripImage(trip))}
                              alt={trip.vessel?.name_ar}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30">
                              <Sunset className="w-16 h-16 text-amber-400" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-500 text-white shadow-lg">
                            غروب
                          </span>
                          <div className="absolute bottom-0 left-0 right-0 p-4">
                            <h3 className="font-bold text-lg text-white">{trip.vessel?.name_ar}</h3>
                            <p className="text-sm text-white/90 mt-0.5 flex items-center gap-2">
                              <Calendar className="w-3.5 h-3.5" />
                              {new Date(trip.date).toLocaleDateString('ar-EG')}
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {trip.start_time?.slice(0, 5)}
                              </span>
                            </p>
                            <p className="text-teal-300 font-semibold mt-1">
                              {(trip.price_after_discount ?? trip.price)?.toLocaleString('ar-EG')} ج.م
                            </p>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            ) : (
              <Link to="/trips?type=sunset">
                <div className="rounded-2xl border-2 border-dashed border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-900/10 p-12 text-center hover:border-amber-400 dark:hover:border-amber-600 transition-colors">
                  <Sunset className="w-14 h-14 mx-auto text-amber-400 mb-3" />
                  <p className="text-slate-600 dark:text-slate-400 font-medium">لا توجد رحلات غروب متاحة حالياً</p>
                  <p className="text-sm text-teal-600 dark:text-teal-400 mt-1">تصفح الرحلات بين 4 مساءً و 8 مساءً</p>
                </div>
              </Link>
            )}
          </motion.section>

          {/* رحلات عشاء ليليه - تظهر دائماً */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="mb-16"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <UtensilsCrossed className="w-6 h-6 text-violet-500" />
                رحلات عشاء ليليه
              </h2>
              <Link
                to="/trips?type=dinner_night"
                className="flex items-center gap-1 text-teal-600 dark:text-teal-400 font-medium hover:underline"
              >
                عرض الكل
                <ChevronLeft className="w-4 h-4" />
              </Link>
            </div>
            {dinnerTrips.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {dinnerTrips.slice(0, 6).map((trip, i) => (
                  <motion.div
                    key={trip.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 + i * 0.05 }}
                  >
                    <Link to={`/trips/${trip.id}`}>
                      <div className="group overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-500/50 transition-all">
                        <div className="aspect-[16/10] bg-slate-200 dark:bg-slate-800 relative overflow-hidden">
                          {getTripImage(trip) ? (
                            <img
                              src={getImageUrl(getTripImage(trip))}
                              alt={trip.vessel?.name_ar}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-900/30 dark:to-purple-900/30">
                              <UtensilsCrossed className="w-16 h-16 text-violet-400" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                          <span className="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-xs font-bold bg-violet-500 text-white shadow-lg">
                            عشاء ليلي
                          </span>
                          <div className="absolute bottom-0 left-0 right-0 p-4">
                            <h3 className="font-bold text-lg text-white">{trip.vessel?.name_ar}</h3>
                            <p className="text-sm text-white/90 mt-0.5 flex items-center gap-2">
                              <Calendar className="w-3.5 h-3.5" />
                              {new Date(trip.date).toLocaleDateString('ar-EG')}
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5" />
                                {trip.start_time?.slice(0, 5)}
                              </span>
                            </p>
                            <p className="text-teal-300 font-semibold mt-1">
                              {(trip.price_after_discount ?? trip.price)?.toLocaleString('ar-EG')} ج.م
                            </p>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            ) : (
              <Link to="/trips?type=dinner_night">
                <div className="rounded-2xl border-2 border-dashed border-violet-200 dark:border-violet-800 bg-violet-50/50 dark:bg-violet-900/10 p-12 text-center hover:border-violet-400 dark:hover:border-violet-600 transition-colors">
                  <UtensilsCrossed className="w-14 h-14 mx-auto text-violet-400 mb-3" />
                  <p className="text-slate-600 dark:text-slate-400 font-medium">لا توجد رحلات عشاء ليليه متاحة حالياً</p>
                  <p className="text-sm text-teal-600 dark:text-teal-400 mt-1">تصفح الرحلات من 8 مساءً فما بعد</p>
                </div>
              </Link>
            )}
          </motion.section>

          {locations.length > 0 && (
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mb-16"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">اكتشف مواقعنا</h2>
                <Link
                  to="/locations"
                  className="flex items-center gap-1 text-teal-600 dark:text-teal-400 font-medium hover:underline"
                >
                  عرض الكل
                  <ChevronLeft className="w-4 h-4" />
                </Link>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {locations.slice(0, 3).map((loc, i) => (
                  <motion.div
                    key={loc.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.05 }}
                  >
                    <Link to="/locations">
                      <div className="group overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-500/50 transition-all">
                        <div className="aspect-[16/10] bg-slate-200 dark:bg-slate-800 relative overflow-hidden">
                          {loc.images?.length > 0 ? (
                            <img
                              src={getImageUrl(loc.images.find(img => img.is_primary)?.url || loc.images[0]?.url)}
                              alt={loc.name_ar}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-teal-100 to-cyan-100 dark:from-teal-900/30 dark:to-cyan-900/30">
                              <MapPin className="w-16 h-16 text-teal-400 dark:text-teal-500" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                          <div className="absolute bottom-0 left-0 right-0 p-4">
                            <h3 className="font-bold text-lg text-white">{loc.name_ar}</h3>
                            {loc.address && (
                              <p className="text-sm text-white/80 flex items-center gap-1 mt-1">
                                <MapPin className="w-3 h-3" />
                                {loc.address}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </motion.section>
          )}

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="text-center py-12"
          >
            <Link
              to="/trips"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-teal-500 to-cyan-600 text-white font-semibold shadow-lg shadow-teal-500/30 hover:shadow-teal-500/40 transition-shadow"
            >
              تصفح الرحلات المتاحة
              <ChevronLeft className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  )
}
