import DirectorateDocumentsPage, { type ManualPageProps } from './DirectorateDocumentsPage';

export default function GCFDocumentsPage(props: ManualPageProps) {
  return <DirectorateDocumentsPage {...props} directorateSlug="gcf" />;
}
