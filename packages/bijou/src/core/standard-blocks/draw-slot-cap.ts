import { createSurface, type Surface } from '../../ports/surface.js';
import { createTextSurface } from '../components/surface-text.js';

/**
 * Caps `surface` to `sectionHeight` rows when set. If rows were cut, the last
 * row becomes an ellipsis marker (`…`) so clipping is never silent.
 */
export function capSlotHeight(surface: Surface, sectionHeight?: number): Surface {
  if (sectionHeight === undefined || surface.height <= sectionHeight) {
    return surface;
  }
  const safeHeight = Math.max(1, Math.floor(sectionHeight));
  if (surface.height <= safeHeight) return surface;
  const capped = createSurface(surface.width, safeHeight);
  if (safeHeight > 1) {
    capped.blit(surface, 0, 0, 0, 0, surface.width, safeHeight - 1);
  }
  capped.blit(createTextSurface('…'), 0, safeHeight - 1);
  return capped;
}
