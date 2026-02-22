import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Ship, Sun, Moon, User, LogOut, LayoutDashboard, MapPin, Ticket, Home, Gift, Sunset, UtensilsCrossed } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useSettings } from '../contexts/SettingsContext'
import NotificationBell from './NotificationBell'

export default function Layout({ children }) {
  const { user, logout, canAccessAdmin } = useAuth()
  const { dark, toggle } = useTheme()
  const { settings } = useSettings()
  const location = useLocation()
  
  // Check if we're on the admin page
  const isAdminPage = location.pathname === '/admin'

  const navLinks = [
    { to: '/', label: 'الرئيسية', icon: Home },
    { to: '/trips', label: 'الرحلات', icon: Ship },
    { to: '/trips?type=sunset', label: 'رحلات غروب', icon: Sunset },
    { to: '/trips?type=dinner_night', label: 'رحلات عشاء ليليه', icon: UtensilsCrossed },
    { to: '/offers', label: 'العروض', icon: Gift },
    { to: '/locations', label: 'المواقع', icon: MapPin },
    ...(user && !canAccessAdmin ? [{ to: '/dashboard', label: 'حسابي', icon: User }] : []),
    ...(user && !canAccessAdmin ? [{ to: '/bookings', label: 'حجوزاتي', icon: Ticket }] : []),
    ...(canAccessAdmin ? [{ to: '/admin', label: 'لوحة التحكم', icon: LayoutDashboard }] : []),
  ]

  return (
    <div className={`min-h-screen flex flex-col ${isAdminPage ? 'bg-slate-950' : 'bg-gradient-to-b from-slate-50 via-teal-50/30 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-950'}`}>
      <header className={`sticky top-0 z-50 w-full backdrop-blur-xl border-b ${
        isAdminPage 
          ? 'bg-slate-900/95 border-slate-800/50' 
          : 'bg-white/80 dark:bg-slate-900/80 border-slate-200/50 dark:border-slate-800/50'
      }`}>
        <nav className="w-full px-3 sm:px-4 lg:px-5">
          <div className="flex items-center justify-between h-14 gap-4">
            {/* يسار: اللوجو */}
            <Link to="/" className="flex items-center gap-2 group shrink-0">
              <motion.div
                whileHover={{ rotate: 5, scale: 1.05 }}
                className="w-9 h-9 rounded-full overflow-hidden ring-2 ring-teal-500/20 shadow-lg shadow-teal-500/25"
              >
                <img 
                  src="/t9.jpeg" 
                  alt="Logo" 
                  className="w-full h-full object-cover"
                />
              </motion.div>
              <span className={`font-bold text-lg ${isAdminPage ? 'text-white' : 'text-slate-800 dark:text-white'}`}>
                {settings.site_name || 'Markeb'}
              </span>
            </Link>

            {/* النص: روابط التنقل في الوسط */}
            <div className="flex-1 flex justify-center items-center">
              {!isAdminPage && (
                <div className="flex items-center gap-2">
                  {navLinks.map(({ to, label, icon: Icon }) => {
                    const [path, search] = to.split('?')
                    const isActive = to === '/' ? location.pathname === '/' : location.pathname === path && (search ? location.search.includes(search) : !location.search.includes('type='))
                    return (
                      <Link key={to} to={to}>
                        <motion.span
                          whileHover={{ y: -2 }}
                          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-base font-medium transition-all ${
                            isActive
                              ? 'bg-teal-500/15 text-teal-600 dark:text-teal-400'
                              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          {label}
                        </motion.span>
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>

            {/* يمين: الإشعارات + ثيم + خروج */}
            <div className="flex items-center gap-1 shrink-0">
              {user && (
                <NotificationBell isAdminPage={isAdminPage} />
              )}
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={toggle}
                className={`p-2 rounded-lg transition-colors ${
                  isAdminPage 
                    ? 'bg-slate-800 hover:bg-slate-700' 
                    : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className={`w-4 h-4 ${isAdminPage ? 'text-slate-300' : 'text-slate-600'}`} />}
              </motion.button>

              {user ? (
<motion.button
                whileTap={{ scale: 0.95 }}
                onClick={logout}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium ${
                    isAdminPage 
                      ? 'bg-rose-500/20 text-rose-400 hover:bg-rose-500/30' 
                      : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20'
                  }`}
                >
                  <LogOut className="w-3.5 h-3.5" />
                  خروج
                </motion.button>
              ) : (
                <Link to="/login">
                  <motion.span
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-teal-500 to-cyan-600 text-white shadow-lg shadow-teal-500/30"
                  >
                    <User className="w-3.5 h-3.5" />
                    تسجيل الدخول
                  </motion.span>
                </Link>
              )}
            </div>
          </div>
        </nav>
      </header>

      <main className="flex-1">
        {children}
      </main>

      {!isAdminPage && (
        <footer className="py-8 mt-auto border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50">
          <div className="max-w-7xl mx-auto px-1.5 sm:px-3 text-center text-slate-500 dark:text-slate-400">
            <p>© {new Date().getFullYear()} {settings.site_name || 'Markeb'} - حجوزات المراكب النيلية بالقاهرة</p>
          </div>
        </footer>
      )}
    </div>
  )
}
