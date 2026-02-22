import { createContext, useContext, useState, useEffect } from 'react'
import api from '../lib/axios'

const defaultSettings = {
  site_name: 'Markeb',
  site_name_en: 'Markeb',
  site_description: 'أفضل تجربة لرحلات المراكب النيلية في القاهرة',
  contact_email: 'info@nileboats.com',
  contact_phone: '+20 123 456 7890',
  contact_address: 'كورنيش النيل، القاهرة، مصر',
}

const SettingsContext = createContext({
  settings: defaultSettings,
  loading: false,
  updateSettings: () => {}
})

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(defaultSettings)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await api.get('/settings')
        if (response.data && Object.keys(response.data).length > 0) {
          setSettings(prev => ({ ...prev, ...response.data }))
        }
      } catch (error) {
        console.log('Using default settings')
      }
    }

    fetchSettings()
  }, [])

  const updateSettings = (newSettings) => {
    setSettings(prev => ({ ...prev, ...newSettings }))
  }

  return (
    <SettingsContext.Provider value={{ settings, loading, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  return useContext(SettingsContext)
}

export default SettingsContext
