export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status }
}
const bad = message => { throw new ApiError(400, message) }
export const applicationStatuses = ['Applied', 'Online Assessment', 'Interview', 'Offer', 'Rejected']
const interviewStatuses = ['Upcoming', 'Completed', 'Cancelled']
const rounds = ['Technical Interview', 'HR Interview', 'Managerial Interview', 'Online Assessment', 'Group Discussion']
const modes = ['Online', 'In Person', 'Phone']
const outcomes = ['', 'Passed', 'Rejected', 'Waiting for Result']
export function object(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) bad('Expected a JSON object.')
  return value
}
function string(value, label, max = 160, required = false) {
  if (value === undefined && !required) return ''
  if (typeof value !== 'string') bad(label + ' must be text.')
  const result = value.trim()
  if ((required && !result) || result.length > max) bad(label + ' must be ' + (required ? 'between 1 and ' : 'at most ') + max + ' characters.')
  return result
}
function choice(value, choices, label) {
  if (!choices.includes(value)) bad('Invalid ' + label + '.')
  return value
}
function date(value, label, required = false) {
  const result = string(value, label, 10, required)
  if (result && (!/^\d{4}-\d{2}-\d{2}$/.test(result) || Number.isNaN(Date.parse(result)) || new Date(result).toISOString().slice(0, 10) !== result)) bad('Invalid ' + label + '.')
  return result
}
export function credentials(body, registering = false) {
  object(body)
  const email = string(body.email, 'Email', 254, true).toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) bad('Enter a valid email address.')
  const password = body.password
  if (typeof password !== 'string' || password.length > 128 || password.length < (registering ? 8 : 1)) bad(registering ? 'Use a password of 8–128 characters.' : 'Enter your password.')
  return { email, password, ...(registering ? { name: string(body.name, 'Name', 100, true) } : {}) }
}
export function application(body) {
  object(body)
  return {
    company: string(body.company, 'Company', 160, true),
    role: string(body.role, 'Role', 160, true),
    status: choice(body.status, applicationStatuses, 'application status'),
    appliedDate: date(body.appliedDate, 'application date', true),
    deadline: date(body.deadline, 'deadline'),
    notes: string(body.notes, 'Notes', 5000),
  }
}
export function interview(body) {
  object(body)
  const time = string(body.time, 'Time', 5, true)
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) bad('Invalid interview time.')
  const status = choice(body.status, interviewStatuses, 'interview status')
  return {
    company: string(body.company, 'Company', 160, true),
    role: string(body.role, 'Role', 160, true),
    round: choice(body.round, rounds, 'interview round'),
    date: date(body.date, 'interview date', true),
    time, mode: choice(body.mode, modes, 'interview mode'), status,
    notes: string(body.notes, 'Notes', 5000),
    outcome: status === 'Completed' ? choice(body.outcome ?? '', outcomes, 'interview outcome') : '',
  }
}
export function initialProfile(user) {
  return { name: user.name, email: user.email, phone: '', college: '', degree: '', graduationYear: '', location: '', bio: '', skills: [] }
}
export function profile(body, user) {
  object(body)
  if (!Array.isArray(body.skills) || body.skills.length > 30) bad('Skills must be a list of up to 30 items.')
  const graduationYear = string(body.graduationYear, 'Graduation year', 4)
  if (graduationYear && !/^\d{4}$/.test(graduationYear)) bad('Enter a four-digit graduation year.')
  return {
    name: string(body.name, 'Name', 100, true), email: user.email,
    phone: string(body.phone, 'Phone', 40), college: string(body.college, 'College', 200),
    degree: string(body.degree, 'Degree', 160), graduationYear,
    location: string(body.location, 'Location', 160), bio: string(body.bio, 'Bio', 2000),
    skills: body.skills.map(skill => string(skill, 'Skill', 60, true)),
  }
}
export const defaultSettings = { notifications: false, interviewReminders: false, deadlineReminders: false, preparationReminders: false, darkMode: false }
export function settings(body, previous) {
  object(body)
  const result = { ...previous }
  for (const key of Object.keys(defaultSettings)) {
    if (Object.hasOwn(body, key)) {
      if (typeof body[key] !== 'boolean') bad('Preference must be true or false.')
      result[key] = body[key]
    }
  }
  return result
}
const curriculum = [
  [1, 'DSA', 'Data Structures & Algorithms', ['Arrays', 'Strings', 'Linked Lists', 'Stacks & Queues', 'Trees', 'Graphs', 'Dynamic Programming']],
  [2, 'Aptitude', 'Quantitative, Logical & Verbal', ['Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability']],
  [3, 'Core CS', 'Fundamental Computer Science subjects', ['OOP', 'DBMS', 'Operating Systems', 'Computer Networks']],
]
export function initialCategories() {
  return curriculum.map(([id, name, description, names]) => ({
    id, name, description, progress: 0,
    topics: names.map((name, i) => ({ id: id * 100 + i + 1, name, progress: 0, status: 'Not Started' })),
  }))
}
export function updateProgress(categories, categoryId, topicId, value) {
  if (!Number.isInteger(value) || value < 0 || value > 100) bad('Progress must be an integer from 0 to 100.')
  if (!categories.some(c => c.id === categoryId && c.topics.some(t => t.id === topicId))) throw new ApiError(404, 'Topic not found.')
  return categories.map(c => {
    if (c.id !== categoryId) return c
    const topics = c.topics.map(t => t.id === topicId ? { ...t, progress: value, status: value === 100 ? 'Completed' : value > 0 ? 'In Progress' : 'Not Started' } : t)
    return { ...c, topics, progress: Math.round(topics.reduce((sum, t) => sum + t.progress, 0) / topics.length) }
  })
}
