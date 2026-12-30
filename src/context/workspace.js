import { createContext, useContext } from 'react'
export const WorkspaceContext = createContext(null)
export const useWorkspace = () => useContext(WorkspaceContext)
export function useApplications() {
  const { data, createRecord, updateRecord, deleteRecord } = useWorkspace()
  return { applications: data.applications, addApplication: value => createRecord('applications', value), updateApplication: (id, value) => updateRecord('applications', id, value), deleteApplication: id => deleteRecord('applications', id) }
}
export function useInterviews() {
  const { data, createRecord, updateRecord, deleteRecord } = useWorkspace()
  return { interviews: data.interviews, addInterview: value => createRecord('interviews', value), updateInterview: (id, value) => updateRecord('interviews', id, value), deleteInterview: id => deleteRecord('interviews', id) }
}
export function useProfile() {
  const { data, updateProfile } = useWorkspace()
  return { profile: data.profile, updateProfile }
}
export function usePreparation() {
  const { data, updateTopicProgress } = useWorkspace()
  return { categories: data.categories, updateTopicProgress }
}
export function useSettings() {
  const { data, updateSettings } = useWorkspace()
  return { settings: data.settings, updateSettings }
}
