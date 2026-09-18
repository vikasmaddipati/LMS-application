const fs = require('fs');
const files = [
  'lms-frontend/src/app/instructor/live-classes/page.tsx',
  'lms-frontend/src/app/student/live-classes/page.tsx'
];
for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  content = content.replace(/import DateFilterBar, { DatePeriod } from .@.components.analytics.DateFilterBar.;/g, 'type DatePeriod = any;');
  content = content.replace(/import LiveClassAnalyticsCharts from .@.components.analytics.LiveClassAnalyticsCharts.;/g, '');
  content = content.replace(/import LiveClassReportsSection from .@.components.analytics.LiveClassReportsSection.;/g, '');
  content = content.replace(/<DateFilterBar[^>]*>/g, '');
  content = content.replace(/<LiveClassAnalyticsCharts[^>]*>/g, '');
  content = content.replace(/<LiveClassReportsSection[^>]*>/g, '');
  fs.writeFileSync(file, content);
}
