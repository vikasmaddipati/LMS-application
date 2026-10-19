import CourseContentManager from './CourseContentManagerClient';

export function generateStaticParams() {
  return [
    { id: 'c1' },
    { id: '1' },
    { id: 'default' },
  ];
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <CourseContentManager params={params} />;
}
