import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import {
  HALLEY_COMET,
  OBSERVATORY_STARS,
  SOL_BODY,
  SOLAR_MOONS,
  SOLAR_PLANETS,
  SPACECRAFT_CATALOG,
  type SpectralKey,
} from '../../data/celestialCatalog';
import { DEEP_SKY_OBJECTS } from '../../data/deepSkyCatalog';
import type { PickedBody, VaultStarDTO } from '../../engine/types';
import { Button } from '../../ui/Button';
import { Dialog } from '../../ui/Dialog';
import { Input } from '../../ui/Input';
import { OrtiumMark } from '../../ui/OrtiumMark';
import { SpectralDot } from '../../ui/SpectralDot';
import { Surface } from '../../ui/Surface';

interface ShareCardModalProps {
  open: boolean;
  selected: PickedBody | null;
  vaultStars: VaultStarDTO[];
  onClose: () => void;
}

interface ShareDetails {
  url: string;
  title: string;
  subtitle: string;
  spectral?: SpectralKey;
  excerpt: string;
}

function resolveShareDetails(selected: PickedBody | null, vaultStars: VaultStarDTO[]): ShareDetails {
  const base = typeof window !== 'undefined' ? window.location.origin : 'https://ortium.monority.dev';

  if (!selected) {
    return {
      url: base,
      title: 'ORTIUM Observatory',
      subtitle: 'Interactive 3D Sky & Secret Vault',
      excerpt: 'Explore the J2000 sky, Solar System worlds, moons, comets, and luminous secrets.',
    };
  }

  if (selected.kind === 'observatory-star') {
    const s = OBSERVATORY_STARS.find((item) => item.id === selected.id);
    return {
      url: `${base}/?body=${encodeURIComponent(selected.id)}`,
      title: s?.name ?? selected.id,
      subtitle: s ? `${s.designation} · ${s.constellation} · ${s.distanceLy}` : 'Observatory Star',
      spectral: s?.spectralKey,
      excerpt: s?.note ?? '',
    };
  }

  if (selected.kind === 'deep-sky') {
    const dso = DEEP_SKY_OBJECTS.find((item) => item.id === selected.id);
    const dsoSpec: SpectralKey =
      dso?.kind === 'nebula' ? 'M' : dso?.kind === 'black-hole' ? 'K' : dso?.kind === 'galaxy' ? 'G' : 'O';
    return {
      url: `${base}/?body=${encodeURIComponent(selected.id)}`,
      title: dso ? `${dso.messier} · ${dso.name}` : selected.id,
      subtitle: dso ? `${dso.classification} · ${dso.distanceLy}` : 'Deep Sky Object',
      spectral: dsoSpec,
      excerpt: dso?.note ?? '',
    };
  }

  if (selected.kind === 'sol' || selected.kind === 'planet') {
    const p =
      selected.kind === 'planet' ? SOLAR_PLANETS.find((item) => item.id === selected.id) : null;
    return {
      url: `${base}/?body=${encodeURIComponent(selected.id)}`,
      title: p ? p.name : SOL_BODY.name,
      subtitle: p ? `${p.classification} · ${p.distanceAu}` : SOL_BODY.classification,
      spectral: p ? 'A' : 'G',
      excerpt: p ? p.summary : SOL_BODY.summary,
    };
  }

  if (selected.kind === 'moon') {
    const m = SOLAR_MOONS.find((item) => item.id === selected.id);
    return {
      url: `${base}/?body=${encodeURIComponent(selected.id)}`,
      title: m?.name ?? selected.id,
      subtitle: m ? `${m.classification} · ${m.orbitalPeriod}` : 'Solar System Moon',
      spectral: 'A',
      excerpt: m?.summary ?? '',
    };
  }

  if (selected.kind === 'comet') {
    return {
      url: `${base}/?body=halley`,
      title: HALLEY_COMET.name,
      subtitle: `${HALLEY_COMET.classification} · ${HALLEY_COMET.orbitalPeriod}`,
      spectral: 'O',
      excerpt: HALLEY_COMET.summary,
    };
  }

  if (selected.kind === 'spacecraft') {
    const sc = SPACECRAFT_CATALOG.find((item) => item.id === selected.id);
    return {
      url: `${base}/?body=${encodeURIComponent(selected.id)}`,
      title: sc?.name ?? selected.id,
      subtitle: sc ? `${sc.classification} · ${sc.agency}` : 'Deep-Space Mission',
      spectral: 'K',
      excerpt: sc?.summary ?? '',
    };
  }

  const v = vaultStars.find((item) => item.id === selected.id);
  return {
    url: `${base}/?star=${encodeURIComponent(selected.id)}`,
    title: v?.title ?? 'Vault Star',
    subtitle: v
      ? `Secret Vault · Class ${v.spectralClass} · L ${Math.round(v.luminosity * 100)}%`
      : 'Secret Vault',
    spectral: v?.spectralClass,
    excerpt: v ? `“${v.message}”` : '',
  };
}

export function ShareCardModal({ open, selected, vaultStars, onClose }: ShareCardModalProps) {
  const [copied, setCopied] = useState(false);
  const details = resolveShareDetails(selected, vaultStars);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(details.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted iframe
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Share Deep Link"
      subtitle="Direct coordinate URL with OLED social card preview."
    >
      <div className="space-y-4">
        <Surface
          elevation="canvas"
          className="relative flex aspect-[1200/630] flex-col justify-between overflow-hidden p-6"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.22em] text-[var(--mr-text-primary)]">
              <OrtiumMark className="h-4 w-4" />
              ORTIUM
            </span>
            <SpectralDot spectral={details.spectral} />
          </div>

          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--mr-text-tertiary)]">
              {details.subtitle}
            </p>
            <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-[var(--mr-text-primary)]">
              {details.title}
            </h3>
            <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--mr-text-secondary)]">
              {details.excerpt}
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-[var(--mr-border-subtle)] pt-3 font-mono text-[10px] text-[var(--mr-text-tertiary)]">
            <span>PURE THREE.JS · OLED OBSERVATORY</span>
            <span>monority.dev</span>
          </div>
        </Surface>

        <div className="flex items-center gap-2">
          <Input readOnly value={details.url} className="font-mono text-xs" />
          <Button variant="primary" size="md" onClick={handleCopy}>
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
