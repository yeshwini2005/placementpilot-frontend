export function localDate(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}
export const activeApplication = application => !['Offer','Rejected'].includes(application.status)
export const isFutureInterview = (interview, now = new Date()) => interview.status === 'Upcoming' && new Date(interview.date + 'T' + interview.time) >= now
export function dashboardStats(applications, interviews, now = new Date()) {
  const deadlines = applications.filter(a => activeApplication(a) && a.deadline && a.deadline >= localDate(now)).sort((a, b) => a.deadline.localeCompare(b.deadline))
  return {
    totalApplications: applications.length, activeApplications: applications.filter(activeApplication).length,
    interviewCount: interviews.length, upcomingInterviews: interviews.filter(i => isFutureInterview(i, now)).length,
    totalOffers: applications.filter(a => a.status === 'Offer').length,
    deadlineCount: deadlines.length, upcomingDeadlines: deadlines.slice(0, 3),
  }
}
