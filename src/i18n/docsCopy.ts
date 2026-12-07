import { DOCS_COPY_EN } from './dictionaries/docsCopyEn';
import { DOCS_COPY_FR } from './dictionaries/docsCopyFr';
import type { Locale } from './types';

export interface DocsCopy {
  shell: {
    guideTitle: string;
    styledAfter: string;
    onThisPage: string;
    returnViewport: string;
    next: string;
  };
  overview: {
    kicker: string;
    title: string;
    introBefore: string;
    introAfter: string;
    enterObservatory: string;
    exploreSystem: string;
    openVault: string;
    statStars: string;
    statStarsNote: string;
    statSolar: string;
    statSolarNote: string;
    statDeepSky: string;
    statDeepSkyNote: string;
    statVault: string;
    statVaultNote: string;
    realmsHeading: string;
    realmsIntro: string;
    realmSuffix: string;
    tenetsHeading: string;
    tenet1Title: string;
    tenet1Body: string;
    tenet2Title: string;
    tenet2Body: string;
  };
  engine: {
    kicker: string;
    title: string;
    intro: string;
    photometryBody: string;
    photometryCodeTitle: string;
    specimensHeading: string;
    specimensBody: string;
    colObject: string;
    colTelemetry: string;
    colOptics: string;
    colAction: string;
    inspectCta: string;
    pipelineHeading: string;
  };
  designSystem: {
    kicker: string;
    title: string;
    intro: string;
    surfacesHeading: string;
    surfacesBody: string;
    workbenchHeading: string;
    workbenchBody: string;
    tabPreview: string;
    tabCode: string;
    elevations: {
      canvas: string;
      sunken: string;
      surface: string;
      raised: string;
    };
    spectralHeading: string;
    spectralBody: string;
    calloutTitle: string;
    calloutBody: string;
  };
  reference: {
    kicker: string;
    title: string;
    intro: string;
    apiNote: string;
    shortcutsHeading: string;
    architectureHeading: string;
    architectureBody: string;
    boundaries: Array<{ title: string; body: string }>;
  };
}

export const DOCS_COPY: Record<Locale, DocsCopy> = {
  en: DOCS_COPY_EN,
  fr: DOCS_COPY_FR,
};
