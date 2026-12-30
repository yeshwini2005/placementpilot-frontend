import { createContext, useContext, useEffect, useState } from "react"

const ApplicationContext = createContext()

const initialApplications = [
  {
    id: 1,
    company: "Google",
    role: "Software Engineer Intern",
    status: "Interview",
    appliedDate: "2026-08-12",
    deadline: "",
    notes: "Technical interview scheduled.",
  },
  {
    id: 2,
    company: "Microsoft",
    role: "SDE Intern",
    status: "Online Assessment",
    appliedDate: "2026-08-10",
    deadline: "2026-08-25",
    notes: "OA preparation in progress.",
  },
  {
    id: 3,
    company: "Amazon",
    role: "SDE Intern",
    status: "Applied",
    appliedDate: "2026-08-08",
    deadline: "2026-08-30",
    notes: "",
  },
  {
    id: 4,
    company: "Adobe",
    role: "Frontend Developer Intern",
    status: "Applied",
    appliedDate: "2026-08-05",
    deadline: "2026-09-02",
    notes: "",
  },
]

const APPLICATIONS_STORAGE_KEY = "placementpilot.applications"

function getInitialApplications() {
  try {
    const storedApplications = localStorage.getItem(APPLICATIONS_STORAGE_KEY)
    const parsedApplications = storedApplications && JSON.parse(storedApplications)

    return Array.isArray(parsedApplications)
      ? parsedApplications
      : initialApplications
  } catch {
    return initialApplications
  }
}

export function ApplicationProvider({ children }) {
  const [applications, setApplications] = useState(getInitialApplications)

  useEffect(() => {
    try {
      localStorage.setItem(
        APPLICATIONS_STORAGE_KEY,
        JSON.stringify(applications)
      )
    } catch {
      // Keep the in-memory experience working if browser storage is unavailable.
    }
  }, [applications])

  const addApplication = (application) => {
    const newApplication = {
      ...application,
      id: Date.now(),
    }

    setApplications((prev) => [newApplication, ...prev])
  }

  const updateApplication = (id, updatedApplication) => {
    setApplications((prev) =>
      prev.map((application) =>
        application.id === id
          ? { ...application, ...updatedApplication }
          : application
      )
    )
  }

  const deleteApplication = (id) => {
    setApplications((prev) =>
      prev.filter((application) => application.id !== id)
    )
  }

  return (
    <ApplicationContext.Provider
      value={{
        applications,
        addApplication,
        updateApplication,
        deleteApplication,
      }}
    >
      {children}
    </ApplicationContext.Provider>
  )
}

export function useApplications() {
  return useContext(ApplicationContext)
}
