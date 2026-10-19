import CourseDetailClient from './CourseDetailClient';

export function generateStaticParams() {
  return [
    { courseId: 'c1' },
    { courseId: 'c2' },
    { courseId: 'c3' },
    { courseId: 'pc1' },
    { courseId: 'default' },
  ];
}

export default function Page() {
  return <CourseDetailClient />;
}
