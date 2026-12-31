import { t } from '@/i18n';
import { BodyTabs, Page } from '@/ui/Page';
import { BloodCard } from './BloodCard';

/** Opened a few times a year, so it does not lengthen the page of every day. */
export const Blood = () => <Page title={t('Body')} tabs={<BodyTabs at="blood" />}><BloodCard /></Page>;
