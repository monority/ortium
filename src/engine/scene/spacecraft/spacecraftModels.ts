import * as THREE from 'three';

export interface SculptedSpacecraft {
  group: THREE.Group;
  update?: (elapsed: number, solDirWorld: THREE.Vector3) => void;
  dispose: () => void;
}

export { buildIssModel } from './issModelBuilder';
export { buildJwstModel } from './jwstModelBuilder';
export { buildVoyagerModel } from './voyagerModelBuilder';
