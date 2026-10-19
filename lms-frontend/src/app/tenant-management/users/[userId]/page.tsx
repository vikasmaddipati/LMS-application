import UserDetailView from './UserDetailClient';

export function generateStaticParams() {
  return [
    { userId: 'usr-12345' },
    { userId: '1' },
    { userId: 'default' },
  ];
}

export default async function Page({ params }: { params: Promise<{ userId: string }> | { userId: string } }) {
  const resolvedParams = await params;
  return <UserDetailView params={resolvedParams} />;
}
