interface BackButtonConfig {
  [key: string]: string;
}

export const BACK_BUTTON_CONFIG: BackButtonConfig = {
  'ClassAnalyticsScreen': 'Dashboard',
  'GPATrackerScreen': 'Dashboard',
  'AddGradesScreen': 'Class Analytics',
  'DetailedAnalyticsScreen': 'Class Analytics',

  'ViewEligibleClassesScreen': 'Enrollment Cart',

  'CurrentEnrollmentsScreen': 'Course Enrollment',
  'EnrollmentCartScreen': 'Course Enrollment',
  'ClassHistoryScreen': 'Course Enrollment',
  'ProgramRequirementsScreen': 'CourseEnrollment',

  'FeesScreen': 'Dashboard',
  'PaymentHistoryScreen': 'Dashboard',
  'FinancialAidScreen': 'Dashboard',

  'WeeklyViewScreen': 'Dashboard',
  'CalendarViewScreen': 'Dashboard',
  'UpcomingEventsScreen': 'Dashboard',
};