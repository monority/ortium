import type {
  ApiEndpointDoc,
  DocsNavGroup,
  RealmDocItem,
  ShaderPassDoc,
  ShortcutDoc,
  SpecimenJump,
  TokenDocItem,
} from '../data/docsCatalog';
import {
  DOCS_NAV_GROUPS,
  ENGINE_SPECIMENS,
  MONORITY_TOKEN_DOCS,
  REALM_DOCS,
  SHADER_PIPELINE_DOCS,
  SHORTCUT_DOCS,
  VAULT_API_DOCS,
} from '../data/docsCatalog';
import type { Locale } from './types';

const NAV_GROUPS_FR: DocsNavGroup[] = [
  {
    group: 'Introduction',
    items: [{
      id: 'overview',
      label: 'Vue d’ensemble',
      subtitle: 'Présentation architecturale, trois royaumes célestes et principes directeurs.',
      anchors: [
        { id: 'overview-intro', label: 'Manifeste' },
        { id: 'overview-realms', label: 'Trois Royaumes' },
        { id: 'overview-principles', label: 'Principes' },
      ],
    }],
  },
  {
    group: 'Moteur 3D & Optique',
    items: [{
      id: 'engine',
      label: 'Optique & Pipeline',
      subtitle: 'Photométrie par magnitude, shaders GLSL et performances temps réel.',
      anchors: [
        { id: 'engine-photometry', label: 'Photométrie optique' },
        { id: 'engine-specimens', label: 'Spécimens 3D' },
        { id: 'engine-pipeline', label: 'Pipeline Shaders' },
      ],
    }],
  },
  {
    group: 'Système de Design',
    items: [{
      id: 'design-system',
      label: 'Monority UI',
      subtitle: 'Fondations OKLCH OLED, échelle d’élévation et composants en direct.',
      anchors: [
        { id: 'ds-tokens', label: 'Jetons OLED' },
        { id: 'ds-surfaces', label: 'Élévation' },
        { id: 'ds-components', label: 'Composants' },
        { id: 'ds-spectral', label: 'Système spectral' },
      ],
    }],
  },
  {
    group: 'Référence',
    items: [{
      id: 'reference',
      label: 'API & Contrôles',
      subtitle: 'Contrat REST de la Voûte, quota quotidien et raccourcis clavier.',
      anchors: [
        { id: 'ref-api', label: 'API REST Voûte' },
        { id: 'ref-shortcuts', label: 'Clavier & Caméra' },
        { id: 'ref-architecture', label: 'Architecture' },
      ],
    }],
  },
];

const REALM_DOCS_FR: RealmDocItem[] = [
  {
    mode: 'observatory',
    index: '01',
    title: 'Observatoire',
    summary: 'Ciel 3D J2000 intégral avec Voie Lactée de 40 000 étoiles, 22 constellations, étoiles filantes, nébuleuses 3D, M31 Andromède, lentille Sgr A* et filtres spectraux.',
    detail: '86 étoiles cataloguées, 22 constellations, modes Optique / IR JWST / H-α, météores sporadiques, parallaxe galactique 3D et auto-exposition optique.',
    cta: 'Ouvrir l’Observatoire',
  },
  {
    mode: 'system',
    index: '02',
    title: 'Système Solaire',
    summary: 'Système héliocentrique avec orbites képlériennes elliptiques, aurores polaires, sondes 3D ISS / JWST / Voyager 1, 10 lunes, 1P/Halley et ceinture de Kuiper.',
    detail: 'Vent solaire et lumière zodiacale, 9 mondes, 3 sondes PBR multi-pièces, aurores polaires GLSL, sélecteur de date J2000 et Comparateur d’échelles.',
    cta: 'Ouvrir le Système',
  },
  {
    mode: 'vault',
    index: '03',
    title: 'Voûte Communautaire',
    summary: 'Constellation partagée persistante avec rendu hybride LOD optique/photosphère, Visite Cosmique et résonance spatiale Web Audio.',
    detail: 'Sessions signées HttpOnly, quota d’une étoile par jour UTC, spirale à angle d’or et champ stellaire stéréoscopique.',
    cta: 'Ouvrir la Voûte',
  },
];

const SHADER_PIPELINE_FR: ShaderPassDoc[] = [
  {
    layer: 'Photosphère stellaire & LOD hybride',
    technique: 'Bruit Simplex 3D + assombrissement centre-bord',
    purpose: 'Granulation convective animée en gros plan pour les étoiles du catalogue, binaires et étoiles de la Voûte.',
  },
  {
    layer: 'Nébuleuses 3D & Lentille gravitationnelle',
    technique: 'Double passe émission + poussières sombres + déviation géodésique',
    purpose: 'Nuages volumétriques M31, M42, M45, M1 et M57 avec occultation réelle par poussières et lentille relativiste de Sgr A*.',
  },
  {
    layer: 'Orbites képlériennes, Aurores & Sondes 3D',
    technique: 'Mécanique elliptique + ovales auroraux GLSL + sondes PBR',
    purpose: 'Excentricités réelles avec accélération au périhélie, aurores polaires sur Terre/Jupiter/Saturne et sondes ISS, JWST et Voyager 1.',
  },
  {
    layer: 'Qualité adaptative, Filtres & Audio spatial',
    technique: 'Profils Éco/Std/Ultra + Bloom HDR HalfFloat + Web Audio',
    purpose: 'DPR et bloom ajustables en direct, pause GPU hors onglet, bandes IR JWST / H-α, Mode Photo et Comparateur d’échelles.',
  },
];

const SPECIMENS_FR: SpecimenJump[] = [
  { label: 'Sagittarius A*', meta: '4,3M M☉ · Cœur galactique', optics: 'Lentille gravitationnelle temps réel, anneau d’Einstein et disque Doppler', target: { kind: 'deep-sky', id: 'sgr-a-star' } },
  { label: 'M31 Andromède', meta: 'Mag +3,4 · 2,54M al', optics: 'Galaxie spirale 3D de 28 000 particules, bandes de poussières sombres et M32/M110', target: { kind: 'deep-sky', id: 'm31-andromeda' } },
  { label: 'M42 Nébuleuse d’Orion', meta: 'Mag +4,0 · 1 344 al', optics: 'Cavité H-α 3D de 14 000 particules, poussières sombres et Trapèze', target: { kind: 'deep-sky', id: 'm42-orion' } },
  { label: 'M45 Les Pléiades', meta: 'Mag +1,6 · 444 al', optics: 'Sept sœurs bleues de type B et 7 500 filaments saphir de réflexion', target: { kind: 'deep-sky', id: 'm45-pleiades' } },
  { label: 'M1 Nébuleuse du Crabe', meta: 'Mag +8,4 · 6 500 al', optics: 'Cage filamentaire 3D de 32 bras, cœur synchrotron et jets de pulsar à 30 Hz', target: { kind: 'deep-sky', id: 'm1-crab' } },
  { label: 'M57 Nébuleuse de la Lyre', meta: 'Mag +8,8 · 2 567 al', optics: 'Tore creux 3D stratifié de 10 000 particules et naine blanche centrale', target: { kind: 'deep-sky', id: 'm57-ring' } },
  { label: 'Lune', meta: '27,32 j · 3 474 km · Terre', optics: 'Sphère lunaire sélectionnable avec ombre d’éclipse terrestre cuivrée', target: { kind: 'moon', id: 'moon' } },
  { label: '1P/Halley', meta: '75,3 ans · Comète périodique', optics: 'Ellipse inclinée avec queue ionique anti-solaire et queue de poussières dorée', target: { kind: 'comet', id: 'halley' } },
  { label: 'James Webb (JWST)', meta: 'Point L2 · 1,5M km', optics: 'Pare-soleil Kapton 5 couches et miroir primaire doré à 18 hexagones biseautés', target: { kind: 'spacecraft', id: 'jwst' } },
  { label: 'Pluton', meta: '39,48 UA · Binaire Kuiper', optics: 'Cœur de Tombaugh Regio, compagnon Charon et ceinture de Kuiper', target: { kind: 'planet', id: 'pluto' } },
];

const TOKEN_ROLES_FR: Record<string, string> = {
  '--mr-bg-canvas': 'Fond principal espace profond OLED',
  '--mr-bg-sunken': 'Champs, blocs de code et panneaux encastrés',
  '--mr-bg-surface': 'Cartes principales et panneaux d’inspection',
  '--mr-bg-raised': 'Menus contextuels, modales et onglets actifs',
  '--mr-border-subtle': 'Filets architecturaux 1px entre sections',
  '--mr-border-default': 'Bordures interactives et états de survol',
  '--mr-text-primary': 'Titres principaux et valeurs à haut contraste',
  '--mr-text-secondary': 'Texte courant, légendes et actions secondaires',
  '--mr-accent-solid': 'Or Monority — CTA principal, focus actif et constellations',
  '--mr-danger-text': 'Actions destructives et erreurs de validation',
};

const VAULT_API_FR: ApiEndpointDoc[] = [
  { method: 'GET', path: '/api/vault/stars', summary: 'Retourne les étoiles visibles de la Voûte, émet un cookie signé HttpOnly et indique le quota UTC du jour.' },
  { method: 'POST', path: '/api/vault/stars', summary: 'Allume une étoile par observateur et par jour UTC avec validation serveur et contrôle d’origine.' },
  { method: 'POST', path: '/api/vault/stars/:id/resonate', summary: 'Incrémente les résonances avec délai anti-spam et ravive la luminosité optique.' },
  { method: 'POST', path: '/api/vault/stars/:id/report', summary: 'Signale une entrée inappropriée pour mise en quarantaine automatique.' },
  { method: 'DELETE', path: '/api/vault/stars/:id', summary: 'Permet à la session auteur vérifiée d’éteindre sa propre étoile.' },
];

const SHORTCUTS_FR: ShortcutDoc[] = [
  { keys: ['/'], action: 'Ouvrir la recherche céleste', scope: 'Vue 3D' },
  { keys: ['K'], action: 'Ouvrir le Comparateur d’échelles 3D', scope: 'Vue 3D' },
  { keys: ['P'], action: 'Ouvrir le Mode Photo (export PNG)', scope: 'Vue 3D' },
  { keys: ['H'], action: 'Basculer le mode Zen (masquer l’interface)', scope: 'Vue 3D' },
  { keys: ['R'], action: 'Réinitialiser la caméra sur la vue d’accueil', scope: 'Vue 3D' },
  { keys: ['Esc'], action: 'Effacer la sélection ou quitter le mode Zen', scope: 'Global' },
  { keys: ['Glisser'], action: 'Orbiter la caméra sphérique amortie', scope: 'Vue 3D' },
  { keys: ['Molette'], action: 'Zoom optique logarithmique', scope: 'Vue 3D' },
];

export function getLocalizedDocsCatalog(locale: Locale) {
  if (locale === 'en') {
    return {
      navGroups: DOCS_NAV_GROUPS,
      realms: REALM_DOCS,
      pipeline: SHADER_PIPELINE_DOCS,
      specimens: ENGINE_SPECIMENS,
      tokens: MONORITY_TOKEN_DOCS,
      vaultApi: VAULT_API_DOCS,
      shortcuts: SHORTCUT_DOCS,
    };
  }
  const tokens: TokenDocItem[] = MONORITY_TOKEN_DOCS.map((t) => ({
    ...t,
    role: TOKEN_ROLES_FR[t.variable] ?? t.role,
  }));
  return {
    navGroups: NAV_GROUPS_FR,
    realms: REALM_DOCS_FR,
    pipeline: SHADER_PIPELINE_FR,
    specimens: SPECIMENS_FR,
    tokens,
    vaultApi: VAULT_API_FR,
    shortcuts: SHORTCUTS_FR,
  };
}
