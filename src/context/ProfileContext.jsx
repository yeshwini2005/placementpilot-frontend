import { createContext, useContext, useEffect, useState } from "react"

const ProfileContext = createContext()

const initialProfile = {
  name: "Student",
  email: "student@example.com",
  phone: "",
  college: "",
  degree: "Computer Science Engineering",
  graduationYear: "2026",
  location: "",
  bio: "",
  skills: [
    "Java",
    "Python",
    "React",
    "SQL",
  ],
}

const PROFILE_STORAGE_KEY = "placementpilot.profile"

function getInitialProfile() {
  try {
    const storedProfile = localStorage.getItem(PROFILE_STORAGE_KEY)
    const parsedProfile = storedProfile && JSON.parse(storedProfile)

    return parsedProfile && typeof parsedProfile === "object"
      ? { ...initialProfile, ...parsedProfile }
      : initialProfile
  } catch {
    return initialProfile
  }
}

export function ProfileProvider({ children }) {
  const [profile, setProfile] = useState(getInitialProfile)

  useEffect(() => {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile))
    } catch {
      // Keep the in-memory experience working if browser storage is unavailable.
    }
  }, [profile])

  const updateProfile = (updatedProfile) => {
    setProfile((prev) => ({
      ...prev,
      ...updatedProfile,
    }))
  }

  return (
    <ProfileContext.Provider
      value={{
        profile,
        updateProfile,
      }}
    >
      {children}
    </ProfileContext.Provider>
  )
}

export function useProfile() {
  return useContext(ProfileContext)
}
