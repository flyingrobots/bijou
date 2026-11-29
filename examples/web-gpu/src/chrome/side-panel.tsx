import { Card, CardContent } from '@/vendor/components/ui/card';
import { Separator } from '@/vendor/components/ui/separator';
import type { ShowcaseStore, ShowcaseView } from '../showcase-store.js';
import { ControlsSection } from './controls-card.js';
import { HudSection } from './hud-card.js';
import { KeysSection, type KeyHintRow } from './keys-card.js';
import { RefusedSection } from './refused-card.js';
import { SurfaceAlerts } from './surface-card.js';

/**
 * Controls, HUD and Keys in one panel beside the Surface. From `lg` it has a
 * fixed width and the window's height; it holds its sections at 1440 × 900, and
 * a shorter window scrolls the panel, never the page.
 */
export function SidePanel({ view, store, keys }: { view: ShowcaseView; store: ShowcaseStore; keys: readonly KeyHintRow[] }) {
  return (
    <Card data-region="panel" data-motion="" className="min-h-0 gap-0 py-3 lg:w-120 lg:shrink-0 lg:overflow-y-auto">
      <CardContent className="flex flex-col gap-2.5 px-4">
        <SurfaceAlerts view={view} />
        <ControlsSection view={view} store={store} />
        <RefusedSection />
        <Separator />
        <HudSection view={view} />
        <Separator />
        <KeysSection rows={keys} />
      </CardContent>
    </Card>
  );
}
