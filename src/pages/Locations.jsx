import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, Image as ImageIcon, X, ChevronRight, ChevronLeft, Search } from 'lucide-react'
import api from '../lib/axios'
import PageTransition from '../components/PageTransition'

function getImageUrl(url) {
  return url || null
}

export default function Locations() {
  const [galleryLocation, setGalleryLocation] = useState(null)
  const [galleryIndex, setGalleryIndex] = useState(0)
  const [search, setSearch] = useState('')
  const { data: locations = [], isLoading } = useQuery({
    queryKey: ['locations'],
    queryFn: () => api.get('/locations').then(r => r.data),
  })

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-1.5 sm:px-3 lg:px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-l from-teal-600 to-cyan-500 bg-clip-text text-transparent mb-4">
            أماكن المغادرة
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-lg max-w-2xl mx-auto">
            مواقع انطلاق رحلاتنا النيلية المميزة في القاهرة
          </p>
          <div className="mt-8 max-w-xl mx-auto">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث عن موقع..."
                className="w-full py-3 pr-11 pl-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition"
              />
            </div>
          </div>
        </motion.div>

        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
            ))}
          </div>
        ) : (() => {
          const q = search.trim().toLowerCase()
          const filtered = q
            ? locations.filter((loc) =>
                [loc.name_ar, loc.name_en, loc.description_ar, loc.description, loc.address]
                  .filter(Boolean)
                  .some((t) => String(t).toLowerCase().includes(q))
              )
            : locations
          return filtered.length === 0 ? (
          <div className="text-center py-20 rounded-2xl bg-slate-100 dark:bg-slate-800/50">
            <MapPin className="w-16 h-16 mx-auto text-slate-400 mb-4" />
            <p className="text-slate-600 dark:text-slate-400">
              {q ? 'لا توجد نتائج للبحث' : 'لا توجد مواقع حالياً'}
            </p>
          </div>
        ) : (
          <>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((loc, i) => (
              <motion.div
                key={loc.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="group overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-teal-500/50 transition-all"
              >
                <div
                  className="aspect-video bg-slate-200 dark:bg-slate-800 relative overflow-hidden cursor-pointer"
                  onClick={() => { if (loc.images?.length > 0) { setGalleryLocation(loc); setGalleryIndex(0) } }}
                >
                  {loc.images?.length > 0 ? (
                    <img
                      src={getImageUrl(loc.images.find(img => img.is_primary)?.url || loc.images[0]?.url)}
                      alt={loc.name_ar}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-teal-100 to-cyan-100 dark:from-teal-900/30 dark:to-cyan-900/30">
                      <ImageIcon className="w-16 h-16 text-teal-400" />
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                    <h3 className="font-bold text-lg text-white">{loc.name_ar}</h3>
                    {loc.images?.length > 1 && (
                      <p className="text-white/80 text-sm mt-1">{loc.images.length} صورة - اضغط للتكبير</p>
                    )}
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-slate-600 dark:text-slate-400 text-sm line-clamp-2">
                    {loc.description_ar || loc.description}
                  </p>
                  {loc.address && (
                    <p className="mt-2 flex items-center gap-1 text-sm text-teal-600 dark:text-teal-400">
                      <MapPin className="w-4 h-4" />
                      {loc.address}
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          <AnimatePresence>
            {galleryLocation && galleryLocation.images?.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
                onClick={() => setGalleryLocation(null)}
              >
                <button
                  className="absolute top-4 left-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white z-10"
                  onClick={(e) => { e.stopPropagation(); setGalleryLocation(null) }}
                >
                  <X className="w-6 h-6" />
                </button>
                <div className="relative max-w-4xl w-full" onClick={e => e.stopPropagation()}>
                  <img
                    src={getImageUrl(galleryLocation.images[galleryIndex]?.url)}
                    alt={galleryLocation.name_ar}
                    className="w-full max-h-[80vh] object-contain rounded-xl"
                  />
                  <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 flex justify-between px-2">
                    <button
                      onClick={() => setGalleryIndex(i => (i - 1 + galleryLocation.images.length) % galleryLocation.images.length)}
                      className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
                    >
                      <ChevronRight className="w-8 h-8" />
                    </button>
                    <button
                      onClick={() => setGalleryIndex(i => (i + 1) % galleryLocation.images.length)}
                      className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"
                    >
                      <ChevronLeft className="w-8 h-8" />
                    </button>
                  </div>
                  <p className="text-white text-center mt-2">
                    {galleryIndex + 1} / {galleryLocation.images.length}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          </>
        )
        })()}
      </div>
    </PageTransition>
  )
}
