import { createContext, useContext, useEffect, useState } from "react"

const SettingsContext = createContext()

const initialSettings = {
  notifications: true,
  interviewReminders: true,
  deadlineReminders: true,
  preparationReminders: true,
  darkMode: false,
}

const SETTINGS_STORAGE_KEY = "placementpilot.settings"

function getInitialSettings() {
  try {
    const storedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY)
    const parsedSettings = storedSettings && JSON.parse(storedSettings)

    return parsedSettings && typeof parsedSettings === "object"
      ? { ...initialSettings, ...parsedSettings }
      : initialSettings
  } catch {
    return initialSettings
  }
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(getInitialSettings)

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
    } catch {
      // Keep the in-memory experience working if browser storage is unavailable.
    }
  }, [settings])

  const updateSettings = (updatedSettings) => {
    setSettings((previousSettings) => ({
      ...previousSettings,
      ...updatedSettings,
    }))
  }

  return (
    <SettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  return useContext(SettingsContext)
}
