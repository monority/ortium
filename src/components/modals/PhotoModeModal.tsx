import { Check, Copy, Download } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { formatUtcEphemerisDate } from '../../astronomy/ephemerisJ2000';
import {
  composeSignedSnapshot,
  copySnapshotPng,
  downloadSnapshotPng,
  type RawSnapshotPayload,
  type SnapshotFrameMode,
} from '../../engine/captureSnapshot';
import type { OrtiumMode, PickedBody, VaultStarDTO } from '../../engine/types';
import { useI18n } from '../../i18n/LocaleContext';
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

export function PhotoModeModal({
  open,
  snapshot,
  mode,
  selected,
  vaultStars,
  ephemerisDate,
  onClose,
}: PhotoModeModalProps) {
  const { locale, modals } = useI18n();
  const copy = modals.photo;
  const [frameMode, setFrameMode] = useState<SnapshotFrameMode>('signed');
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'unsupported'>('idle');
  const savedTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current !== null) clearTimeout(savedTimerRef.current);
      if (copyTimerRef.current !== null) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const frameOptions = useMemo<TabOption<SnapshotFrameMode>[]>(
    () => [
      { id: 'signed', label: copy.signedCard },
      { id: 'raw', label: copy.raw3d },
    ],
    [copy.signedCard, copy.raw3d],
  );

  const meta = useMemo(() => {
    const title = resolveTargetLabel(mode, selected, vaultStars, locale);
    const utcDate = mode === 'system' && ephemerisDate ? ephemerisDate : formatUtcEphemerisDate();
    return {
      title,
      subtitle: copy.subtitles[mode],
      telemetry: snapshot?.telemetry ?? 'J2000',
      utcDate,
    };
  }, [mode, selected, vaultStars, ephemerisDate, snapshot?.telemetry, locale, copy.subtitles]);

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
    if (savedTimerRef.current !== null) clearTimeout(savedTimerRef.current);
    savedTimerRef.current = window.setTimeout(() => { setSaved(false); savedTimerRef.current = null; }, 1800);
  };

  const handleCopy = async () => {
    if (!activeUrl) return;
    const ok = await copySnapshotPng(activeUrl);
    setCopyState(ok ? 'copied' : 'unsupported');
    if (copyTimerRef.current !== null) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => { setCopyState('idle'); copyTimerRef.current = null; }, 2000);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={copy.title}
      subtitle={copy.subtitle}
      closeLabel={modals.inspectors.closeAria}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <SegmentedTabs
            options={frameOptions}
            value={frameMode}
            onChange={setFrameMode}
            ariaLabel={copy.styleAria}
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
              alt={`ORTIUM · ${meta.title}`}
              referrerPolicy="no-referrer"
              className="block max-h-[320px] w-full object-contain"
            />
          ) : (
            <div className="flex aspect-video items-center justify-center text-xs text-[var(--mr-text-tertiary)]">
              {copy.capturing}
            </div>
          )}
        </Surface>

        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[var(--mr-text-tertiary)]">
          <span className="truncate">{meta.title} · {meta.telemetry}</span>
          <span className="tabular-nums">{meta.utcDate}</span>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
          <Button variant="secondary" size="md" onClick={handleCopy} disabled={!activeUrl}>
            {copyState === 'copied' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copyState === 'copied'
              ? copy.copied
              : copyState === 'unsupported'
                ? copy.useDownload
                : copy.copyImage}
          </Button>
          <Button variant="primary" size="md" onClick={handleDownload} disabled={!activeUrl}>
            {saved ? <Check className="h-3.5 w-3.5" /> : <Download className="h-3.5 w-3.5" />}
            {saved ? copy.savedPng : copy.downloadPng}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
