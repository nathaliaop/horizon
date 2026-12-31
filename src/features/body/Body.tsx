import { t } from '@/i18n';
import { useState } from 'react';
import type { Method } from '@/domain/types';
import { BodyTabs, Page } from '@/ui/Page';
import { Composition } from './Composition';
import { KeepCard } from './KeepCard';
import { Patterns } from './Patterns';
import { Trend } from './Trend';
import { WeightTile } from './WeightTile';

export const Body = () => {
  const [method, setMethod] = useState<Method>('Skinfold');
  return <Page title={t('Body')} tabs={<BodyTabs at="body" />}><WeightTile /><KeepCard /><Trend method={method} /><Composition method={method} onMethod={setMethod} /><Patterns /></Page>;
};
