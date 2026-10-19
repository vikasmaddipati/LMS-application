import ExamPlayerClient from './ExamPlayerClient';

export function generateStaticParams() {
  return [
    { id: 't1' },
    { id: 'ex1' },
    { id: '1' },
  ];
}

export default function Page() {
  return <ExamPlayerClient />;
}
