import {
  HALLEY_COMET,
  OBSERVATORY_STARS,
  SOLAR_MOONS,
  SOLAR_PLANETS,
  SPACECRAFT_CATALOG,
} from '../../data/celestialCatalog';
import { DEEP_SKY_OBJECTS } from '../../data/deepSkyCatalog';
import type { PickedBody, VaultStarDTO } from '../../engine/types';
import { DeepSkyInspector } from './DeepSkyInspector';
import { MoonCometInspector } from './MoonCometInspector';
import { ObservatoryInspector } from './ObservatoryInspector';
import { SolarInspector } from './SolarInspector';
import { SpacecraftInspector } from './SpacecraftInspector';
import { VaultInspector } from './VaultInspector';

interface InspectorStripProps {
  selected: PickedBody;
  vaultStars: VaultStarDTO[];
  busyAction: boolean;
  feedbackMessage: string | null;
  onSelectTarget: (target: PickedBody) => void;
  onCompareBody: (bodyId: string) => void;
  onClose: () => void;
  onResonate: (star: VaultStarDTO) => void;
  onShare: () => void;
  onReport: (star: VaultStarDTO) => void;
  onDelete: (star: VaultStarDTO) => void;
}

export function InspectorStrip({
  selected,
  vaultStars,
  busyAction,
  feedbackMessage,
  onSelectTarget,
  onCompareBody,
  onClose,
  onResonate,
  onShare,
  onReport,
  onDelete,
}: InspectorStripProps) {
  if (selected.kind === 'observatory-star') {
    const star = OBSERVATORY_STARS.find((s) => s.id === selected.id);
    return star ? <ObservatoryInspector star={star} onShare={onShare} onClose={onClose} /> : null;
  }

  if (selected.kind === 'deep-sky') {
    const dso = DEEP_SKY_OBJECTS.find((item) => item.id === selected.id);
    return dso ? <DeepSkyInspector object={dso} onShare={onShare} onClose={onClose} /> : null;
  }

  if (selected.kind === 'sol' || selected.kind === 'planet') {
    const planet =
      selected.kind === 'planet'
        ? SOLAR_PLANETS.find((p) => p.id === selected.id) ?? null
        : null;
    return (
      <SolarInspector
        planet={planet}
        onSelectTarget={onSelectTarget}
        onCompare={onCompareBody}
        onShare={onShare}
        onClose={onClose}
      />
    );
  }

  if (selected.kind === 'moon') {
    const moon = SOLAR_MOONS.find((m) => m.id === selected.id);
    return moon ? (
      <MoonCometInspector
        moon={moon}
        onSelectTarget={onSelectTarget}
        onCompare={onCompareBody}
        onShare={onShare}
        onClose={onClose}
      />
    ) : null;
  }

  if (selected.kind === 'comet') {
    return (
      <MoonCometInspector
        comet={HALLEY_COMET}
        onSelectTarget={onSelectTarget}
        onCompare={onCompareBody}
        onShare={onShare}
        onClose={onClose}
      />
    );
  }

  if (selected.kind === 'spacecraft') {
    const craft = SPACECRAFT_CATALOG.find((c) => c.id === selected.id);
    return craft ? (
      <SpacecraftInspector
        spacecraft={craft}
        onSelectTarget={onSelectTarget}
        onCompare={onCompareBody}
        onShare={onShare}
        onClose={onClose}
      />
    ) : null;
  }

  const vaultStar = vaultStars.find((s) => s.id === selected.id);
  return vaultStar ? (
    <VaultInspector
      star={vaultStar}
      busyAction={busyAction}
      feedbackMessage={feedbackMessage}
      onResonate={onResonate}
      onShare={onShare}
      onReport={onReport}
      onDelete={onDelete}
      onClose={onClose}
    />
  ) : null;
}
