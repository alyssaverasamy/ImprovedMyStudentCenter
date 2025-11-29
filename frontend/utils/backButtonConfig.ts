interface BackButtonConfig {
  [key: string]: string;
}

export const BACK_BUTTON_CONFIG: BackButtonConfig = {
  'ClassAnalyticsScreen': 'Dashboard',
  'GPATrackerScreen': 'Dashboard',
  'AddGradesScreen': 'Class Analytics',
  'DetailedAnalyticsScreen': 'Class Analytics',

  '/myAnalytics-tabs/ClassAnalyticsScreen': 'Dashboard',
  '/myAnalytics-tabs/GPATrackerScreen': 'Dashboard',
  '/myAnalytics-tabs/AddGradesScreen': 'Class Analytics',
  '/myAnalytics-tabs/DetailedAnalyticsScreen': 'Class Analytics',

  '/(tabs)/myAnalytics-tabs/ClassAnalyticsScreen': 'Dashboard',
  '/(tabs)/myAnalytics-tabs/GPATrackerScreen': 'Dashboard',

  'ClassHistoryScreen': 'Dashboard',
  'CurrentEnrollmentsScreen': 'Dashboard',
  'IntentToRegisterScreen': 'Dashboard',
  'ProgramRequirementsScreen': 'Dashboard',

  '/myAcademics-tabs/ViewEligibleClassesScreen': 'EnrollmentCart',
  '/(tabs)/myAcademics-tabs/ViewEligibleClassesScreen': 'EnrollmentCart',
  'ViewEligibleClassesScreen': 'EnrollmentCart',


  '/myAcademics-tabs/CurrentEnrollmentsScreen': 'Dashboard',
  '/myAcademics-tabs/ClassHistoryScreen': 'Dashboard',
  '/myAcademics-tabs/IntentToRegisterScreen': 'Dashboard',
  '/myAcademics-tabs/ProgramRequirementsScreen': 'Dashboard',

  '/myFinancials-tabs/FeesScreen': 'Dashboard',
  '/myFinancials-tabs/PaymentHistoryScreen': 'Dashboard',
  '/myFinancials-tabs/FinancialAidScreen': 'Dashboard',

  '/mySchedule-tabs/WeeklyViewScreen': 'Dashboard',
  '/mySchedule-tabs/CalendarViewScreen': 'Dashboard',
  '/mySchedule-tabs/UpcomingEventsScreen': 'Dashboard',
};