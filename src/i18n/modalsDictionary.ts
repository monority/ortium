import { MODALS_EN } from './dictionaries/modalsEn';
import { MODALS_FR } from './dictionaries/modalsFr';
import type { Locale } from './types';

export interface ModalsDictionary {
  inspectors: {
    closeAria: string;
    link: string;
    compare: string;
    sol: string;
    earth: string;
    planet: string;
    parent: string;
    orbit: string;
    day: string;
    distance: string;
    temp: string;
    diameter: string;
    moons: string;
    perihelion: string;
    aphelion: string;
    nucleus: string;
    velocity: string;
    span: string;
    magnitude: string;
    spectrum: string;
    size: string;
    constellation: string;
    luminosity: string;
    resonances: string;
    resonanceSingular: string;
    resonate: string;
    report: string;
    extinguish: string;
    vaultStar: string;
    classLabel: string;
    agency: string;
    scaleVsSol: string;
    none: string;
    surfaceTemp: string;
    hrPosition: string;
    phenomena: Record<string, string>;
  };
  search: {
    title: string;
    subtitle: string;
    placeholder: string;
    empty: string;
  };
  ignite: {
    title: string;
    subtitle: string;
    quotaReachedTitle: string;
    quotaReachedBody: string;
    locateToday: string;
    starTitleLabel: string;
    starTitlePlaceholder: string;
    optional: string;
    messageLabel: string;
    messagePlaceholder: string;
    spectralLabel: string;
    classShort: string;
    privacyHint: string;
    cancel: string;
    submit: string;
    submitting: string;
  };
  photo: {
    title: string;
    subtitle: string;
    signedCard: string;
    raw3d: string;
    styleAria: string;
    capturing: string;
    copyImage: string;
    copied: string;
    useDownload: string;
    downloadPng: string;
    savedPng: string;
    subtitles: {
      observatory: string;
      system: string;
      vault: string;
    };
  };
  share: {
    title: string;
    subtitle: string;
    copy: string;
    copied: string;
    defaultTitle: string;
    defaultSubtitle: string;
    defaultExcerpt: string;
    footerTag: string;
  };
  compare: {
    title: string;
    subtitle: string;
    trueScale: string;
    logFit: string;
    scaleAria: string;
    swap: string;
    bodyA: string;
    bodyB: string;
    equalSize: string;
    largerThan: string;
    metricColumn: string;
    metricDiameter: string;
    metricMass: string;
    metricGravity: string;
    metricTemp: string;
    categories: Record<'Star' | 'Planet' | 'Moon' | 'Comet' | 'Spacecraft', string>;
  };
}

export const MODALS_DICTIONARY: Record<Locale, ModalsDictionary> = {
  en: MODALS_EN,
  fr: MODALS_FR,
};
