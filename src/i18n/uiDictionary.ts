import { UI_EN } from './dictionaries/uiEn';
import { UI_FR } from './dictionaries/uiFr';
import type { Locale } from './types';

export interface UiDictionary {
  nav: {
    observatory: string;
    system: string;
    vault: string;
    docs: string;
    igniteStar: string;
    todaysStar: string;
    navAria: string;
    localeAria: string;
  };
  dock: {
    capture: string;
    showHud: string;
    tour: string;
    touring: string;
    drift: string;
    search: string;
    controls: string;
    photoTitle: string;
    tourStartTitle: string;
    tourStopTitle: string;
    driftTitle: string;
    searchTitle: string;
    controlsTitle: string;
    hideHudTitle: string;
    targetObservatory: string;
    targetSystem: string;
    targetVault: string;
  };
  controls: {
    header: string;
    constellations: string;
    celestialGrid: string;
    spectralBand: string;
    orbitalPaths: string;
    simulation: string;
    timeScale: string;
    graphics: string;
    sizeComparator: string;
    callouts3d: string;
    spaceAmbience: string;
    cameraFrame: string;
    shown: string;
    hidden: string;
    playing: string;
    paused: string;
    on: string;
    off: string;
    muted: string;
    compare: string;
    reset: string;
    ephemerisLabel: string;
    ephemerisLive: string;
    ephemerisDateAria: string;
    today: string;
    filterOptical: string;
    filterInfrared: string;
    filterHAlpha: string;
    qualityEco: string;
    qualityStd: string;
    qualityUltra: string;
    qualityAria: string;
  };
  picker: {
    observatory: string;
    system: string;
    vault: string;
    deepSky: string;
    constellationStars: string;
    spacecraft: string;
    cometMoons: string;
    emptyVault: string;
  };
  stage: {
    calibrating: string;
    dragOrbit: string;
    scrollZoom: string;
    searchHint: string;
    webglUnavailable: string;
    webglDescription: string;
    vaultUnavailable: string;
    retry: string;
    retrying: string;
    emptyVaultTitle: string;
    emptyVaultBody: string;
    emptyVaultCta: string;
  };
  vaultFeedback: {
    loadFailed: string;
    ignited: string;
    resonated: string;
    resonateCooldown: string;
    reported: string;
    reportFailed: string;
    deleted: string;
    deleteFailed: string;
  };
}

export const UI_DICTIONARY: Record<Locale, UiDictionary> = {
  en: UI_EN,
  fr: UI_FR,
};
