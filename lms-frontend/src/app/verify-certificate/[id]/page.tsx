import VerifyCertificatePage from './VerifyCertificateClient';

export function generateStaticParams() {
  return [
    { id: 'cert-1' },
    { id: '1' },
    { id: 'default' },
  ];
}

export default function Page() {
  return <VerifyCertificatePage />;
}
