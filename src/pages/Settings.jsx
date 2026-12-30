import {
  Bell,
  Monitor,
  Shield,
  Save,
} from "lucide-react"
import { useState } from "react"
import { useSettings } from "../context/SettingsContext"

function Settings() {
  const { settings, updateSettings } = useSettings()
  const [saved, setSaved] = useState(false)

  const handleChange = (name) => {
    updateSettings({ [name]: !settings[name] })

    setSaved(false)
  }

  const handleSave = () => {
    setSaved(true)

    setTimeout(() => {
      setSaved(false)
    }, 3000)
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Settings
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Manage your PlacementPilot preferences.
        </p>
      </div>

      {/* Notifications */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex items-center gap-3 border-b border-slate-100 p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Bell size={20} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Notifications
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Control reminders and alerts.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100">

          <SettingRow
            title="Enable Notifications"
            description="Receive important PlacementPilot notifications."
            enabled={settings.notifications}
            onChange={() => handleChange("notifications")}
          />

          <SettingRow
            title="Interview Reminders"
            description="Get reminders before upcoming interviews."
            enabled={
              settings.notifications &&
              settings.interviewReminders
            }
            disabled={!settings.notifications}
            onChange={() =>
              handleChange("interviewReminders")
            }
          />

          <SettingRow
            title="Deadline Reminders"
            description="Get notified about approaching application deadlines."
            enabled={
              settings.notifications &&
              settings.deadlineReminders
            }
            disabled={!settings.notifications}
            onChange={() =>
              handleChange("deadlineReminders")
            }
          />

          <SettingRow
            title="Preparation Reminders"
            description="Receive reminders to continue your preparation."
            enabled={
              settings.notifications &&
              settings.preparationReminders
            }
            disabled={!settings.notifications}
            onChange={() =>
              handleChange("preparationReminders")
            }
          />

        </div>
      </div>

      {/* Appearance */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex items-center gap-3 border-b border-slate-100 p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <Monitor size={20} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Appearance
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Customize how PlacementPilot looks.
            </p>
          </div>
        </div>

        <div className="p-6">
          <SettingRow
            title="Dark Mode"
            description="Use a darker appearance throughout the application."
            enabled={settings.darkMode}
            onChange={() => handleChange("darkMode")}
          />
        </div>
      </div>

      {/* Privacy */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex items-center gap-3 border-b border-slate-100 p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <Shield size={20} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Privacy & Security
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Manage your account security.
            </p>
          </div>
        </div>

        <div className="p-6">
          <div>
            <p className="text-sm font-semibold text-slate-800">
              Account Security
            </p>

            <p className="mt-1 text-sm text-slate-500">
              Your account security settings will be available after backend authentication is connected.
            </p>
          </div>
        </div>
      </div>

      {/* Save */}
      <div className="flex items-center justify-end gap-4">

        {saved && (
          <p className="text-sm font-medium text-emerald-600">
            Settings saved successfully!
          </p>
        )}

        <button
          onClick={handleSave}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          <Save size={17} />
          Save Settings
        </button>

      </div>
    </div>
  )
}

function SettingRow({
  title,
  description,
  enabled,
  disabled = false,
  onChange,
}) {
  return (
    <div className="flex items-center justify-between gap-6 p-6">
      <div>
        <p
          className={`text-sm font-semibold ${
            disabled
              ? "text-slate-400"
              : "text-slate-800"
          }`}
        >
          {title}
        </p>

        <p
          className={`mt-1 text-xs ${
            disabled
              ? "text-slate-300"
              : "text-slate-400"
          }`}
        >
          {description}
        </p>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={onChange}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          enabled
            ? "bg-indigo-600"
            : "bg-slate-200"
        } ${
          disabled
            ? "cursor-not-allowed opacity-50"
            : ""
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition ${
            enabled
              ? "left-6"
              : "left-1"
          }`}
        />
      </button>
    </div>
  )
}

export default Settings
