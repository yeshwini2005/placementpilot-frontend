import { createContext, useContext, useEffect, useState } from "react"

const PreparationContext = createContext()

const initialCategories = [
  {
    id: 1,
    name: "DSA",
    description: "Data Structures & Algorithms",
    progress: 72,
    topics: [
      { id: 101, name: "Arrays", progress: 100, status: "Completed" },
      { id: 102, name: "Strings", progress: 90, status: "Completed" },
      { id: 103, name: "Linked Lists", progress: 70, status: "In Progress" },
      { id: 104, name: "Stacks & Queues", progress: 65, status: "In Progress" },
      { id: 105, name: "Trees", progress: 45, status: "In Progress" },
      { id: 106, name: "Graphs", progress: 20, status: "Not Started" },
      { id: 107, name: "Dynamic Programming", progress: 15, status: "Not Started" },
    ],
  },
  {
    id: 2,
    name: "Aptitude",
    description: "Quantitative, Logical & Verbal",
    progress: 58,
    topics: [
      { id: 201, name: "Quantitative Aptitude", progress: 65, status: "In Progress" },
      { id: 202, name: "Logical Reasoning", progress: 60, status: "In Progress" },
      { id: 203, name: "Verbal Ability", progress: 50, status: "In Progress" },
    ],
  },
  {
    id: 3,
    name: "Core CS",
    description: "Fundamental Computer Science subjects",
    progress: 66,
    topics: [
      { id: 301, name: "OOP", progress: 85, status: "In Progress" },
      { id: 302, name: "DBMS", progress: 70, status: "In Progress" },
      { id: 303, name: "Operating Systems", progress: 60, status: "In Progress" },
      { id: 304, name: "Computer Networks", progress: 50, status: "In Progress" },
    ],
  },
]

const PREPARATION_STORAGE_KEY = "placementpilot.preparation"

function getInitialCategories() {
  try {
    const storedCategories = localStorage.getItem(PREPARATION_STORAGE_KEY)
    const parsedCategories = storedCategories && JSON.parse(storedCategories)

    return Array.isArray(parsedCategories)
      ? parsedCategories
      : initialCategories
  } catch {
    return initialCategories
  }
}

export function PreparationProvider({ children }) {
  const [categories, setCategories] = useState(getInitialCategories)

  useEffect(() => {
    try {
      localStorage.setItem(PREPARATION_STORAGE_KEY, JSON.stringify(categories))
    } catch {
      // Keep the in-memory experience working if browser storage is unavailable.
    }
  }, [categories])

  const updateTopicProgress = (categoryId, topicId, progress) => {
    setCategories((prev) =>
      prev.map((category) => {
        if (category.id !== categoryId) return category

        const updatedTopics = category.topics.map((topic) => {
          if (topic.id !== topicId) return topic

          const newProgress = Number(progress)

          let status = "Not Started"

          if (newProgress === 100) {
            status = "Completed"
          } else if (newProgress > 0) {
            status = "In Progress"
          }

          return {
            ...topic,
            progress: newProgress,
            status,
          }
        })

        const totalProgress = Math.round(
          updatedTopics.reduce(
            (sum, topic) => sum + topic.progress,
            0
          ) / updatedTopics.length
        )

        return {
          ...category,
          topics: updatedTopics,
          progress: totalProgress,
        }
      })
    )
  }

  return (
    <PreparationContext.Provider
      value={{
        categories,
        updateTopicProgress,
      }}
    >
      {children}
    </PreparationContext.Provider>
  )
}

export function usePreparation() {
  return useContext(PreparationContext)
}
