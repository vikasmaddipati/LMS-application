import WhiteLabelOrgDetailView from './WhiteLabelOrgDetailClient';

export function generateStaticParams() {
  return [
    { orgId: 'org-1' },
    { orgId: '1' },
    { orgId: 'default' },
  ];
}

export default function Page() {
  return <WhiteLabelOrgDetailView />;
}
