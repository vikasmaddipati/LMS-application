import WebinarDetailClient from './WebinarDetailClient';

export function generateStaticParams() {
  return [
    { id: 'w1' },
    { id: '1' },
    { id: 'default' },
  ];
}

export default function Page() {
  return <WebinarDetailClient />;
}
