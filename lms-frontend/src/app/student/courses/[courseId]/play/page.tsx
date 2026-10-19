import CoursePlayClient from './CoursePlayClient';

export function generateStaticParams() {
  return [
    { courseId: 'c1' },
    { courseId: 'c2' },
    { courseId: 'c3' },
    { courseId: 'pc1' },
  ];
}

export default async function Page({ params }: { params: Promise<{ courseId: string }> | { courseId: string } }) {
  const resolvedParams = await params;
  return <CoursePlayClient params={resolvedParams} />;
}
