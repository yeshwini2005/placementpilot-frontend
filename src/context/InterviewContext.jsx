import { createContext, useContext, useEffect, useState } from "react"

const InterviewContext = createContext()

const initialInterviews = [
  {
    id: 1,
    company: "Google",
    role: "Software Engineer Intern",
    round: "Technical Interview",
    date: "2026-08-25",
    time: "10:00",
    mode: "Online",
    status: "Upcoming",
    notes: "Revise DSA and prepare project discussion.",
    outcome: "",
  },
  {
    id: 2,
    company: "Microsoft",
    role: "SDE Intern",
    round: "HR Interview",
    date: "2026-08-28",
    time: "14:30",
    mode: "Online",
    status: "Upcoming",
    notes: "Prepare behavioral questions.",
    outcome: "",
  },
  {
    id: 3,
    company: "Amazon",
    role: "SDE Intern",
    round: "Online Assessment",
    date: "2026-08-10",
    time: "11:00",
    mode: "Online",
    status: "Completed",
    notes: "Assessment completed.",
    outcome: "Passed",
  },
]

const INTERVIEWS_STORAGE_KEY = "placementpilot.interviews"

function getInitialInterviews() {
  try {
    const storedInterviews = localStorage.getItem(INTERVIEWS_STORAGE_KEY)
    const parsedInterviews = storedInterviews && JSON.parse(storedInterviews)

    return Array.isArray(parsedInterviews)
      ? parsedInterviews
      : initialInterviews
  } catch {
    return initialInterviews
  }
}

export function InterviewProvider({ children }) {
  const [interviews, setInterviews] = useState(getInitialInterviews)

  useEffect(() => {
    try {
      localStorage.setItem(INTERVIEWS_STORAGE_KEY, JSON.stringify(interviews))
    } catch {
      // Keep the in-memory experience working if browser storage is unavailable.
    }
  }, [interviews])

  const addInterview = (interview) => {
    const newInterview = {
      ...interview,
      id: Date.now(),
    }

    setInterviews((prev) => [newInterview, ...prev])
  }

  const updateInterview = (id, updatedInterview) => {
    setInterviews((prev) =>
      prev.map((interview) =>
        interview.id === id
          ? { ...interview, ...updatedInterview }
          : interview
      )
    )
  }

  const deleteInterview = (id) => {
    setInterviews((prev) =>
      prev.filter((interview) => interview.id !== id)
    )
  }

  return (
    <InterviewContext.Provider
      value={{
        interviews,
        addInterview,
        updateInterview,
        deleteInterview,
      }}
    >
      {children}
    </InterviewContext.Provider>
  )
}

export function useInterviews() {
  return useContext(InterviewContext)
}
