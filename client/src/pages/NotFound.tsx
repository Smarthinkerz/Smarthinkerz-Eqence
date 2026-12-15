// Any address the site does not have. The host answers these with the app shell and status
// 200, so the page itself asks search engines not to index it (useNoIndex).
import { Link } from 'wouter';
import { useI18n } from '../contexts/I18nContext';
import { useNoIndex } from '../lib/pageMeta';
import { InfoLayout } from './InfoPages';

export default function NotFound() {
  const { t } = useI18n();
  useNoIndex(true);
  return (
    <InfoLayout title={t('notfound.title')}>
      <p className="text-center">{t('notfound.body')}</p>
      <p className="text-center"><Link href="/" className="inline-block btn-primary px-6 py-3 text-sm">{t('notfound.home')}</Link></p>
    </InfoLayout>
  );
}
