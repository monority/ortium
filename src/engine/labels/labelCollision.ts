const MAX_BOXES = 48;

export interface LabelCollisionFilter {
  reset: () => void;
  tryReserve: (x: number, y: number, width: number, height: number, force?: boolean) => boolean;
}

/**
 * Zero-GC 2D screen-space AABB collision filter for projected astronomical callouts.
 * Prevents overlapping star, Messier, and constellation labels from any camera angle.
 */
export function createLabelCollisionFilter(): LabelCollisionFilter {
  const boxes = new Float32Array(MAX_BOXES * 4);
  let count = 0;

  return {
    reset() {
      count = 0;
    },
    tryReserve(x, y, width, height, force = false) {
      const x0 = x - 6;
      const y0 = y - 4;
      const x1 = x + width + 6;
      const y1 = y + height + 4;

      if (!force) {
        for (let i = 0; i < count; i += 1) {
          const o = i * 4;
          if (x0 < boxes[o + 2] && x1 > boxes[o] && y0 < boxes[o + 3] && y1 > boxes[o + 1]) {
            return false;
          }
        }
      }

      if (count < MAX_BOXES) {
        const o = count * 4;
        boxes[o] = x0;
        boxes[o + 1] = y0;
        boxes[o + 2] = x1;
        boxes[o + 3] = y1;
        count += 1;
      }
      return true;
    },
  };
}
