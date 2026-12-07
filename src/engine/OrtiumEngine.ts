import * as THREE from 'three';
import type { PlanetKey } from '../data/celestialCatalog';
import type { Locale } from '../i18n/types';
import { createCameraController, type CameraController } from './camera/cameraController';
import type { RawSnapshotPayload } from './captureSnapshot';
import { createOrtiumRenderer, createPacedLoop, type RendererBundle } from './glCapabilities';
import { createLabelProjector, type LabelProjector } from './labels/labelProjector';
import { createProxyPicker, type ProxyPicker } from './picking/proxyRaycaster';
import { createCinemaPipeline, type CinemaPipeline } from './post/cinemaComposer';
import { createSceneRig, type SceneRig } from './scene/sceneRig';
import { disposeSurfaceMapWorker } from './textures/planetSurfaceMaps';
import type { EngineCallbacks, GraphicsQuality, OrtiumMode, ObservatoryFilter, PickedBody, VaultStarDTO } from './types';

const _targetPos = new THREE.Vector3();

export class OrtiumEngine {
  private readonly bundle: RendererBundle;
  private readonly rig: SceneRig;
  private readonly cam: CameraController;
  private readonly cinema: CinemaPipeline;
  private readonly labels: LabelProjector;
  private readonly picker: ProxyPicker;
  private readonly resizeObserver: ResizeObserver;
  private readonly loop: { start: () => void; stop: () => void };

  private mode: OrtiumMode = 'observatory';
  private locale: Locale = 'en';
  private selected: PickedBody | null = null;
  private pendingSelection: { body: PickedBody; fly: boolean; pulse: boolean } | null = null;
  private transitionProgress = 1;
  private autoExposure = 1.04;
  private lastTickMs = performance.now();
  private lastTelemetryMs = 0;
  private elapsed = 0;
  private paused = false;
  private disposed = false;

  constructor(
    private readonly container: HTMLElement,
    labelOverlay: HTMLElement,
    private readonly telemetryEl: HTMLElement | null,
    private readonly callbacks: EngineCallbacks,
    initialQuality: GraphicsQuality = 'ultra',
  ) {
    this.bundle = createOrtiumRenderer(container);
    const { renderer, isSoftwareGl, isMobileGpu, getEnvMap } = this.bundle;
    container.appendChild(renderer.domElement);

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    const reducedBudget = isSoftwareGl || isMobileGpu;
    this.rig = createSceneRig(getEnvMap, renderer.getPixelRatio(), renderer.capabilities.getMaxAnisotropy(), reducedBudget);
    this.rig.applyModeVisibility(this.mode);
    this.cam = createCameraController(renderer.domElement, width, height, callbacks.onUserInteract);
    this.cinema = createCinemaPipeline(renderer, this.rig.scene, this.cam.camera, isSoftwareGl, width, height, initialQuality);
    this.labels = createLabelProjector(labelOverlay);
    this.picker = createProxyPicker({
      domElement: renderer.domElement,
      camera: this.cam.camera,
      getTargets: () => this.rig.getActiveProxies(this.mode),
      onSelect: (picked) => { this.selectBody(picked, true); this.callbacks.onSelect(picked); },
      onHover: (picked) => { this.rig.setHoverTarget(picked, this.selected); this.callbacks.onHover(picked); },
    });

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);
    renderer.domElement.addEventListener('webglcontextlost', this.onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', this.onContextRestored);
    document.addEventListener('visibilitychange', this.onVisibilityChange);

    this.loop = createPacedLoop(renderer, isSoftwareGl, (nowMs) => this.tick(nowMs));
    this.loop.start();
  }

  private onVisibilityChange = () => {
    if (this.disposed) return;
    if (document.hidden) this.loop.stop();
    else if (!this.paused) { this.lastTickMs = performance.now(); this.loop.start(); }
  };

  private onContextLost = (event: Event) => {
    event.preventDefault(); this.loop.stop();
    this.callbacks.onContextError?.('WebGL context interrupted.');
  };

  private onContextRestored = () => {
    if (this.disposed || this.paused) return;
    this.lastTickMs = performance.now(); this.loop.start();
  };

  private handleResize() {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.bundle.renderer.setSize(width, height);
    this.cam.resize(width, height); this.cinema.resize(width, height); this.labels.markDirty();
  }

  setMode(mode: OrtiumMode, skipCameraReset = false) {
    if (this.mode === mode) return;
    this.mode = mode; this.selected = null;
    this.rig.resetFollow(); this.rig.syncHighlights(null); this.rig.applyModeVisibility(mode);
    this.transitionProgress = skipCameraReset ? 1 : 0;
    this.cinema.setExposure(skipCameraReset ? 1 : 0.45);
    if (!skipCameraReset) this.cam.setModeView(mode, false);
    this.labels.markDirty();
  }

  setVaultStars(stars: VaultStarDTO[]) {
    this.rig.setVaultStars(stars); this.labels.setVaultStars(stars);
    if (this.pendingSelection?.body.kind === 'vault-star') {
      const queued = this.pendingSelection; this.pendingSelection = null;
      this.selectBody(queued.body, queued.fly, queued.pulse);
    }
  }

  setConstellationsVisible(visible: boolean) { this.rig.setConstellationsVisible(visible); this.labels.setConstellationsVisible(visible); }
  setCelestialGridVisible(visible: boolean) { this.rig.setCelestialGridVisible(visible); }
  setObservatoryFilter(filter: ObservatoryFilter) { this.rig.setObservatoryFilter(filter); }
  setOrbitsVisible(visible: boolean) { this.rig.setOrbitsVisible(visible); }
  setOrbitalMotion(running: boolean) { this.rig.setOrbitalMotion(running); }
  setTimeScale(scale: number) { this.rig.setTimeScale(scale); }
  applyLiveEphemeris(angles: Record<PlanetKey, number>) { this.rig.applyEphemerisAngles(angles); this.labels.markDirty(); }
  setLabelsVisible(visible: boolean) { this.labels.setVisible(visible); }
  setLocale(locale: Locale) {
    this.locale = locale; this.labels.setLocale(locale);
    if (this.telemetryEl) this.telemetryEl.textContent = this.cam.formatTelemetry(this.mode, this.locale);
  }
  triggerVaultPulse(starId: string) { this.rig.triggerVaultPulse(starId); }
  setQuality(quality: GraphicsQuality) {
    if (this.disposed) return;
    const cap = this.bundle.isSoftwareGl ? 1 : quality === 'eco' ? 1 : quality === 'standard' ? 1.5 : 2;
    const ratio = Math.min(window.devicePixelRatio || 1, cap);
    this.bundle.renderer.setPixelRatio(ratio); this.cinema.setPixelRatio(ratio);
    this.cinema.setQuality(quality); this.rig.setMeteorsEnabled(quality !== 'eco');
  }
  setPaused(paused: boolean) {
    if (this.paused === paused || this.disposed) return;
    this.paused = paused;
    if (paused) this.loop.stop(); else if (!document.hidden) { this.lastTickMs = performance.now(); this.loop.start(); }
  }
  captureSnapshot(): RawSnapshotPayload | null {
    if (this.disposed) return null;
    this.cinema.render(this.elapsed);
    const canvas = this.bundle.renderer.domElement;
    return { rawDataUrl: canvas.toDataURL('image/png'), width: canvas.width, height: canvas.height, telemetry: this.cam.formatTelemetry(this.mode, this.locale) };
  }
  resetCamera() {
    this.pendingSelection = null; this.selected = null;
    this.rig.resetFollow(); this.rig.syncHighlights(null);
    this.cam.resetView(this.mode); this.labels.markDirty();
  }

  selectBody(body: PickedBody | null, fly = true, pulse = false) {
    if (!body) {
      this.pendingSelection = null; this.selected = null;
      this.rig.resetFollow(); this.rig.syncHighlights(null); this.labels.markDirty();
      return;
    }
    const focus = this.rig.resolveFocus(body, _targetPos);
    if (this.mode !== focus.targetMode) this.setMode(focus.targetMode, fly);
    this.selected = body;
    this.rig.resetFollow(); this.rig.syncHighlights(body); this.labels.markDirty();
    if (!focus.found) {
      if (body.kind === 'vault-star') this.pendingSelection = { body, fly, pulse };
      return;
    }
    if (pulse && body.kind === 'vault-star') this.rig.triggerVaultPulse(body.id);
    if (!fly) return;
    if (focus.followPlanet) this.rig.armFollow(_targetPos);
    this.cam.flyTo(_targetPos, focus.offsetDistance);
  }

  private tick(nowMs: number) {
    if (this.disposed) return;
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - this.lastTickMs) / 1000));
    this.lastTickMs = nowMs;
    this.elapsed += dt;

    if (this.transitionProgress < 1) this.transitionProgress = Math.min(1, this.transitionProgress + dt * 3.2);
    const transGain = 0.45 + (1 - Math.pow(1 - this.transitionProgress, 3)) * 0.55;
    const isBrightFocus = this.selected?.kind === 'observatory-star' || this.selected?.kind === 'sol' || this.selected?.id === 'sgr-a-star';
    const dist = this.cam.getDistanceToTarget();
    const targetExp = isBrightFocus && dist < 36 ? 0.88 : this.mode === 'observatory' && !this.selected ? 1.05 : 1.0;
    this.autoExposure = THREE.MathUtils.damp(this.autoExposure, targetExp, 2.8, dt);
    this.cinema.setExposure(transGain * this.autoExposure);
    this.rig.updateLayers(
      this.mode, this.selected, dt, this.elapsed, this.bundle.renderer.getPixelRatio(),
      this.cam.camera.position, (pos, delta) => this.cam.followPosition(pos, delta),
    );
    this.cam.update(dt);
    this.cinema.render(this.elapsed);
    this.labels.update({
      mode: this.mode, selected: this.selected, camera: this.cam.camera,
      width: this.container.clientWidth, height: this.container.clientHeight,
      getSolarPosition: this.rig.getSolarPosition, getMoonPosition: this.rig.getMoonPosition,
      getCometPosition: this.rig.getCometPosition, getSpacecraftPosition: this.rig.getSpacecraftPosition,
    });
    if (this.telemetryEl && nowMs - this.lastTelemetryMs >= 160) {
      this.lastTelemetryMs = nowMs;
      const next = this.cam.formatTelemetry(this.mode, this.locale);
      if (this.telemetryEl.textContent !== next) this.telemetryEl.textContent = next;
    }
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true; this.loop.stop(); this.resizeObserver.disconnect();
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.picker.dispose(); this.cam.dispose(); this.cinema.dispose();
    this.labels.dispose(); this.rig.dispose(); this.bundle.disposeEnv();
    disposeSurfaceMapWorker();
    const canvas = this.bundle.renderer.domElement;
    canvas.removeEventListener('webglcontextlost', this.onContextLost);
    canvas.removeEventListener('webglcontextrestored', this.onContextRestored);
    this.bundle.renderer.dispose();
    if (canvas.parentElement === this.container) this.container.removeChild(canvas);
  }
}
