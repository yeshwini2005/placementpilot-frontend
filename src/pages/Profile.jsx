import { useAction } from "../lib/useAction"
import {
    User,
    Mail,
    Phone,
    GraduationCap,
    MapPin,
    Save,
} from "lucide-react"
import { useEffect, useState } from "react"
import { useProfile } from "../context/ProfileContext"

function Profile() {
    const { busy, error, run } = useAction()
    const { profile, updateProfile } = useProfile()

    const [formData, setFormData] = useState(profile)
    const [saved, setSaved] = useState(false)

    useEffect(() => {
        setFormData(profile)
    }, [profile])

    const handleChange = (e) => {
        const { name, value } = e.target
        setSaved(false)

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleSubmit = (e) => {
        e.preventDefault()

        run(async () => {
            await updateProfile(formData)
            setSaved(true)
        })
    }

    return (
        <div className="mx-auto max-w-4xl space-y-6">

            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    Profile
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                    Manage your personal and academic information.
                </p>
            </div>

            {/* Profile card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                        <User size={30} />
                    </div>

                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            {profile.name}
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            {profile.degree}
                        </p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="mt-8 space-y-6">

                    {/* Name + Email */}
                    <div className="grid gap-6 sm:grid-cols-2">

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Full Name
                            </label>

                            <div className="relative">
                                <User
                                    size={17}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    className="h-11 w-full rounded-xl border border-slate-200 pl-10 pr-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Email
                            </label>

                            <div className="relative">
                                <Mail
                                    size={17}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    type="email"
                                    name="email" readOnly
                                    value={formData.email}
                                    required
                                    className="h-11 w-full rounded-xl border border-slate-200 pl-10 pr-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                                />
                            </div>
                        </div>

                    </div>

                    {/* Phone + Location */}
                    <div className="grid gap-6 sm:grid-cols-2">

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Phone
                            </label>

                            <div className="relative">
                                <Phone
                                    size={17}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    placeholder="Your phone number"
                                    className="h-11 w-full rounded-xl border border-slate-200 pl-10 pr-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Location
                            </label>

                            <div className="relative">
                                <MapPin
                                    size={17}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                />

                                <input
                                    type="text"
                                    name="location"
                                    value={formData.location}
                                    onChange={handleChange}
                                    placeholder="City, State"
                                    className="h-11 w-full rounded-xl border border-slate-200 pl-10 pr-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                                />
                            </div>
                        </div>

                    </div>

                    {/* Education */}
                    <div className="border-t border-slate-100 pt-6">

                        <div className="mb-5 flex items-center gap-2">
                            <GraduationCap
                                size={20}
                                className="text-indigo-600"
                            />

                            <h2 className="font-semibold text-slate-900">
                                Education
                            </h2>
                        </div>

                        <div className="grid gap-6 sm:grid-cols-2">

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Degree
                                </label>

                                <input
                                    type="text"
                                    name="degree"
                                    value={formData.degree}
                                    onChange={handleChange}
                                    className="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Graduation Year
                                </label>

                                <input
                                    type="text"
                                    name="graduationYear"
                                    value={formData.graduationYear}
                                    onChange={handleChange}
                                    className="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                                />
                            </div>

                        </div>
                    </div>

                    {/* Bio */}
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Bio
                        </label>

                        <textarea
                            name="bio"
                            value={formData.bio}
                            onChange={handleChange}
                            rows={4}
                            placeholder="Tell recruiters a little about yourself..."
                            className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                        />
                    </div>

                    {/* Save */}
                    <div className="flex items-center justify-end gap-4 border-t border-slate-100 pt-6">

                        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
                        {saved && (
                            <p className="text-sm font-medium text-emerald-600">
                                Profile saved successfully!
                            </p>
                        )}

                        <button
                            type="submit" disabled={busy}
                            className="inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                        >
                            <Save size={17} />
                            Save Profile
                        </button>

                    </div>

                </form>
            </div>
        </div>
    )
}

export default Profile