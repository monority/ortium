import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BottomControlDock } from './components/hud/BottomControlDock';
import { OrtiumCanvasStage } from './components/hud/OrtiumCanvasStage';
import { TopNavBar, type TopNavView } from './components/hud/TopNavBar';
import { VaultEmptyState } from './components/hud/VaultEmptyState';
import { VaultErrorBanner } from './components/hud/VaultErrorBanner';
import type { SpectralKey } from './data/celestialCatalog';
import { computePlanetHeliocentricAngles, formatUtcEphemerisDate, parseIsoUtcDate, toIsoDateInput } from './astronomy/ephemerisJ2000';
import { playResonanceChime } from './engine/audio/resonanceAudio';
import { playOpticalTransition } from './engine/audio/spaceAmbienceAudio';
import type { RawSnapshotPayload } from './engine/captureSnapshot';
import type { OrtiumEngine } from './engine/OrtiumEngine';
import { resolveBodyMode } from './engine/targetFocusResolver';
import type { OrtiumMode, PickedBody, VaultStarDTO } from './engine/types';
import { useCosmicTour } from './hooks/useCosmicTour';
import { useOrtiumHudState } from './hooks/useOrtiumHudState';
import { useOrtiumShortcuts } from './hooks/useOrtiumShortcuts';
import { useSpaceAmbience } from './hooks/useSpaceAmbience';
import { useVaultState } from './hooks/useVaultState';
import { parseInitialDeepLink, syncUrlToSelection } from './utils/deepLinks';
import { pickDriftTarget } from './utils/targetLabels';

const DocsShell = lazy(() => import('./components/docs/DocsShell').then((m) => ({ default: m.DocsShell })));
const IgniteStarModal = lazy(() => import('./components/modals/IgniteStarModal').then((m) => ({ default: m.IgniteStarModal })));
const CoordinateSearchModal = lazy(() => import('./components/modals/CoordinateSearchModal').then((m) => ({ default: m.CoordinateSearchModal })));
const ShareCardModal = lazy(() => import('./components/modals/ShareCardModal').then((m) => ({ default: m.ShareCardModal })));
const PhotoModeModal = lazy(() => import('./components/modals/PhotoModeModal').then((m) => ({ default: m.PhotoModeModal })));
const ScaleComparatorModal = lazy(() => import('./components/modals/ScaleComparatorModal').then((m) => ({ default: m.ScaleComparatorModal })));

export default function App() {
  const initialLink = useMemo(() => parseInitialDeepLink(), []);
  const engineRef = useRef<OrtiumEngine | null>(null);
  const appliedInitialTarget = useRef(false);

  const [activeMode, setActiveMode] = useState<OrtiumMode>(initialLink.mode);
  const [docsOpen, setDocsOpen] = useState(false);
  const [selected, setSelected] = useState<PickedBody | null>(initialLink.target);
  const [snapshot, setSnapshot] = useState<RawSnapshotPayload | null>(null);

  const hud = useOrtiumHudState();
  const vault = useVaultState(initialLink.requestedStarId);
  useSpaceAmbience(hud.audioEnabled, activeMode);

  useEffect(() => {
    if (appliedInitialTarget.current || !initialLink.target) return;
    engineRef.current?.selectBody(initialLink.target, true);
    appliedInitialTarget.current = true;
  }, [initialLink.target]);

  const focusTarget = useCallback((target: PickedBody | null) => {
    setSelected(target);
    syncUrlToSelection(target);
    if (!target) { engineRef.current?.selectBody(null, false); return; }
    if (hud.audioEnabled) playOpticalTransition();
    setDocsOpen(false);
    setActiveMode(resolveBodyMode(target));
    engineRef.current?.selectBody(target, true);
  }, [hud.audioEnabled]);

  const tour = useCosmicTour({
    mode: activeMode, vaultStars: vault.stars,
    blocked: docsOpen || hud.activeModal !== null, onFocusTarget: focusTarget,
  });

  const handleSelectTarget = useCallback((target: PickedBody | null) => {
    tour.stopTour();
    focusTarget(target);
  }, [tour, focusTarget]);

  const handleDriftRandom = useCallback(() => {
    handleSelectTarget(pickDriftTarget(activeMode, selected, vault.stars));
  }, [activeMode, selected, vault.stars, handleSelectTarget]);

  const handleApplyEphemerisDate = useCallback((iso?: string) => {
    const targetDate = iso ? parseIsoUtcDate(iso) : new Date();
    if (!targetDate) return;
    engineRef.current?.applyLiveEphemeris(computePlanetHeliocentricAngles(targetDate));
    hud.markEphemerisDate(toIsoDateInput(targetDate), formatUtcEphemerisDate(targetDate));
  }, [hud]);

  const handleCapturePhoto = useCallback(() => {
    const captured = engineRef.current?.captureSnapshot();
    if (!captured) return;
    setSnapshot(captured);
    hud.setActiveModal('photo');
  }, [hud]);

  const handleCloseModal = useCallback(() => { if (hud.activeModal === 'photo') setSnapshot(null); hud.closeModal(); }, [hud]);
  const handleChangeView = useCallback((nextView: TopNavView) => {
    tour.stopTour();
    if (nextView === 'docs') { setDocsOpen(true); return; }
    setDocsOpen(false); setActiveMode(nextView); setSelected(null); syncUrlToSelection(null);
  }, [tour]);

  const handleResonate = useCallback(async (star: VaultStarDTO) => {
    engineRef.current?.triggerVaultPulse(star.id);
    if (hud.audioEnabled) playResonanceChime(star.spectralClass);
    await vault.resonateStar(star.id);
  }, [hud.audioEnabled, vault]);

  const handleIgniteSubmit = useCallback(async (payload: { title: string; message: string; spectralClass: SpectralKey }) => {
    const created = await vault.igniteStar(payload);
    if (created) {
      tour.stopTour();
      if (hud.audioEnabled) playResonanceChime(created.spectralClass);
      const picked: PickedBody = { kind: 'vault-star', id: created.id };
      setDocsOpen(false); setActiveMode('vault'); setSelected(picked); syncUrlToSelection(picked);
      engineRef.current?.selectBody(picked, true, true);
    }
    return created;
  }, [hud.audioEnabled, tour, vault]);

  const handleReport = useCallback(async (star: VaultStarDTO) => { if (await vault.reportStar(star.id)) handleSelectTarget(null); }, [vault, handleSelectTarget]);
  const handleDelete = useCallback(async (star: VaultStarDTO) => { if (await vault.removeOwnStar(star.id)) handleSelectTarget(null); }, [vault, handleSelectTarget]);
  const handleResetCamera = useCallback(() => { tour.stopTour(); setSelected(null); syncUrlToSelection(null); engineRef.current?.resetCamera(); }, [tour]);

  useOrtiumShortcuts({
    enabled: hud.activeModal === null && !docsOpen,
    onOpenSearch: () => hud.setActiveModal('search'),
    onOpenCompare: () => hud.openCompare(),
    onToggleZen: hud.toggleZen,
    onCapturePhoto: handleCapturePhoto,
    onResetCamera: handleResetCamera,
    onEscape: () => {
      if (tour.tourActive) tour.stopTour();
      else if (selected) handleSelectTarget(null);
      else if (hud.zenMode) hud.setZenMode(false);
    },
  });

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[var(--mr-bg-canvas)] text-[var(--mr-text-primary)]">
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {vault.feedback ?? ''}
      </div>

      {(!hud.zenMode || docsOpen) && (
        <TopNavBar
          activeView={docsOpen ? 'docs' : activeMode}
          canCreateToday={vault.quota.canCreateToday}
          onChangeView={handleChangeView}
          onIgniteClick={() => { vault.clearSubmitError(); hud.setActiveModal('ignite'); }}
        />
      )}

      <main className="relative h-full w-full overflow-hidden">
        <div className={docsOpen ? 'pointer-events-none invisible absolute inset-0' : 'absolute inset-0'}>
          <OrtiumCanvasStage
            mode={activeMode} vaultStars={vault.stars}
            constellationsVisible={hud.constellationsVisible} celestialGridVisible={hud.celestialGridVisible}
            observatoryFilter={hud.observatoryFilter} orbitsVisible={hud.orbitsVisible}
            orbitalMotion={hud.orbitalMotion} timeScale={hud.timeScale} quality={hud.quality}
            labelsVisible={hud.labelsVisible} zenMode={hud.zenMode} paused={docsOpen}
            hintDismissed={hud.hintDismissed} engineRef={engineRef} onUserInteract={tour.stopTour}
            onSelect={(picked) => { tour.stopTour(); setSelected(picked); syncUrlToSelection(picked); if (picked && hud.audioEnabled) playOpticalTransition(); }}
            onDismissHint={hud.dismissHint}
            onResonateFallback={(id) => { const found = vault.stars.find((s) => s.id === id); if (found) void handleResonate(found); }}
          />
        </div>

        {!docsOpen && !hud.zenMode && activeMode === 'vault' && vault.loadError && (
          <VaultErrorBanner message={vault.loadError} retrying={vault.loading} onRetry={vault.retryLoad} />
        )}

        {!docsOpen && !hud.zenMode && activeMode === 'vault' && !vault.loading && !vault.loadError && vault.stars.length === 0 && (
          <VaultEmptyState onIgniteClick={() => { vault.clearSubmitError(); hud.setActiveModal('ignite'); }} />
        )}

        {docsOpen ? (
          <div className="relative z-10 h-full w-full">
            <Suspense fallback={null}>
              <DocsShell vaultStarCount={vault.stars.length} onEnterMode={handleChangeView} onFocusBody={handleSelectTarget} />
            </Suspense>
          </div>
        ) : (
          <BottomControlDock
            mode={activeMode} selected={selected} vaultStars={vault.stars} hud={hud}
            tourActive={tour.tourActive} busyAction={vault.busyAction} feedbackMessage={vault.feedback}
            onSelectTarget={handleSelectTarget} onApplyEphemerisDate={handleApplyEphemerisDate}
            onDriftRandom={handleDriftRandom} onToggleTour={tour.toggleTour}
            onCapturePhoto={handleCapturePhoto} onOpenSearch={() => hud.setActiveModal('search')}
            onOpenCompare={hud.openCompare} onResetCamera={handleResetCamera}
            onResonate={handleResonate} onShareSelected={() => hud.setActiveModal('share')}
            onReport={handleReport} onDelete={handleDelete}
          />
        )}
      </main>

      <Suspense fallback={null}>
        {hud.activeModal === 'ignite' && (
          <IgniteStarModal
            open quota={vault.quota} submitting={vault.busyAction} error={vault.submitError}
            onClose={handleCloseModal} onSubmit={handleIgniteSubmit}
            onFocusTodayStar={(id) => handleSelectTarget({ kind: 'vault-star', id })}
          />
        )}
        {hud.activeModal === 'search' && (
          <CoordinateSearchModal open vaultStars={vault.stars} onClose={handleCloseModal} onSelect={handleSelectTarget} />
        )}
        {hud.activeModal === 'share' && (
          <ShareCardModal open selected={selected} vaultStars={vault.stars} onClose={handleCloseModal} />
        )}
        {hud.activeModal === 'photo' && (
          <PhotoModeModal
            open snapshot={snapshot} mode={activeMode} selected={selected}
            vaultStars={vault.stars} ephemerisDate={hud.ephemerisDate} onClose={handleCloseModal}
          />
        )}
        {hud.activeModal === 'compare' && (
          <ScaleComparatorModal open initialLeftId={hud.compareBodyId} onClose={handleCloseModal} />
        )}
      </Suspense>
    </div>
  );
}
