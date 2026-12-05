import { Check, Copy, Download } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { formatUtcEphemerisDate } from '../../data/ephemerisJ2000';
import {
  composeSignedSnapshot,
  copySnapshotPng,
  downloadSnapshotPng,
  type RawSnapshotPayload,
  type SnapshotFrameMode,
} from '../../engine/captureSnapshot';
import type { OrtiumMode, PickedBody, VaultStarDTO } from '../../engine/types';
import { Button } from '../../ui/Button';
import { Dialog } from '../../ui/Dialog';
import { SegmentedTabs, type TabOption } from '../../ui/SegmentedTabs';
import { Surface } from '../../ui/Surface';
import { resolveTargetLabel } from '../../utils/targetLabels';

interface PhotoModeModalProps {
  open: boolean;
  snapshot: RawSnapshotPayload | null;
  mode: OrtiumMode;
  selected: PickedBody | null;
  vaultStars: VaultStarDTO[];
  ephemerisDate: string | null;
  onClose: () => void;
}

const FRAME_OPTIONS: TabOption<SnapshotFrameMode>[] = [
  { id: 'signed', label: 'Signed Card' },
  { id: 'raw', label: 'Raw 3D' },
];

const REALM_SUBTITLES: Record<OrtiumMode, string> = {
  observatory: 'OBSERVATORY · J2000 SKY',
  system: 'SOLAR SYSTEM · KEPLERIAN EPHEMERIS',
  vault: 'COMMUNITY VAULT · SHARED CONSTELLATION',
};

export function PhotoModeModal({
  open,
  snapshot,
  mode,
  selected,
  vaultStars,
  ephemerisDate,
  onClose,
}: PhotoModeModalProps) {
  const [frameMode, setFrameMode] = useState<SnapshotFrameMode>('signed');
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'unsupported'>('idle');

  const meta = useMemo(() => {
    const title = resolveTargetLabel(mode, selected, vaultStars);
    const utcDate = mode === 'system' && ephemerisDate ? ephemerisDate : formatUtcEphemerisDate();
    return {
      title,
      subtitle: REALM_SUBTITLES[mode],
      telemetry: snapshot?.telemetry ?? 'J2000',
      utcDate,
    };
  }, [mode, selected, vaultStars, ephemerisDate, snapshot?.telemetry]);

  useEffect(() => {
    if (!open || !snapshot) {
      setSignedUrl(null);
      return;
    }
    let cancelled = false;
    void composeSignedSnapshot(snapshot.rawDataUrl, meta)
      .then((url) => { if (!cancelled) setSignedUrl(url); })
      .catch(() => { if (!cancelled) setSignedUrl(snapshot.rawDataUrl); });
    return () => { cancelled = true; };
  }, [open, snapshot, meta]);

  useEffect(() => {
    if (!open) {
      setSaved(false);
      setCopyState('idle');
    }
  }, [open]);

  const activeUrl =
    frameMode === 'signed' ? (signedUrl ?? snapshot?.rawDataUrl ?? '') : (snapshot?.rawDataUrl ?? '');

  const handleDownload = () => {
    if (!activeUrl) return;
    downloadSnapshotPng(activeUrl, meta.title);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };

  const handleCopy = async () => {
    if (!activeUrl) return;
    const ok = await copySnapshotPng(activeUrl);
    setCopyState(ok ? 'copied' : 'unsupported');
    window.setTimeout(() => setCopyState('idle'), 2000);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Photo Mode"
      subtitle="Export a clean PNG capture of the current 3D frame."
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SegmentedTabs
            options={FRAME_OPTIONS}
            value={frameMode}
            onChange={setFrameMode}
            ariaLabel="Photo capture style"
          />
          {snapshot && (
            <span className="font-mono text-[11px] text-[var(--mr-text-tertiary)] tabular-nums">
              {snapshot.width}×{snapshot.height} PNG
            </span>
          )}
        </div>

        <Surface elevation="canvas" className="overflow-hidden">
          {activeUrl ? (
            <img
              src={activeUrl}
              alt={`ORTIUM 3D capture of ${meta.title}`}
              referrerPolicy="no-referrer"
              className="block max-h-[320px] w-full object-contain"
            />
          ) : (
            <div className="flex aspect-video items-center justify-center text-xs text-[var(--mr-text-tertiary)]">
              Capturing 3D frame...
            </div>
          )}
        </Surface>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[var(--mr-text-tertiary)]">
          <span className="truncate">{meta.title} · {meta.telemetry}</span>
          <span className="tabular-nums">{meta.utcDate}</span>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
          <Button variant="secondary" size="md" onClick={handleCopy} disabled={!activeUrl}>
            {copyState === 'copied' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copyState === 'copied'
              ? 'Copied'
              : copyState === 'unsupported'
                ? 'Use Download'
                : 'Copy Image'}
          </Button>
          <Button variant="primary" size="md" onClick={handleDownload} disabled={!activeUrl}>
            {saved ? <Check className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
            {saved ? 'Saved PNG' : 'Download PNG'}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
