import { useMemo } from 'react';
import { getLocalizedDocsCatalog } from './docsCatalogFr';
import { DOCS_COPY } from './docsCopy';
import { useI18n } from './LocaleContext';

export function useDocsI18n() {
  const { locale, ui, modals } = useI18n();
  const docsCopy = DOCS_COPY[locale];
  const docsCatalog = useMemo(() => getLocalizedDocsCatalog(locale), [locale]);
  return { locale, ui, modals, docsCopy, docsCatalog };
}
