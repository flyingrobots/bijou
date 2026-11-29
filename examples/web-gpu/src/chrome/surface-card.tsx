import { Alert, AlertDescription, AlertTitle } from '@/vendor/components/ui/alert';
import { Badge } from '@/vendor/components/ui/badge';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/vendor/components/ui/card';
import { Skeleton } from '@/vendor/components/ui/skeleton';
import { Spinner } from '@/vendor/components/ui/spinner';
import { BACKEND_LABELS } from '../boot.js';
import type { ShowcaseStore, ShowcaseView } from '../showcase-store.js';
import { MountHost } from './mount-host.js';
import { SurfacePickers } from './surface-pickers.js';

/** Negotiating while an operation runs, or while a mounted app has not presented its first frame. */
function Status({ view }: { view: ShowcaseView }) {
  const hud = view.hud;
  if (hud === null) return <Skeleton className="h-6 w-32" />;
  // The DOM host presents no frames, so it is never waiting for a first one.
  const waiting = view.busy > 0 || (hud.host !== 'dom' && hud.app !== null && hud.presents === 0 && hud.problem === null);
  if (waiting) return <Badge variant="secondary"><Spinner data-icon="inline-start" />Negotiating</Badge>;
  if (hud.host === 'dom') return <Badge variant="outline" data-status="dom">DOM · native elements</Badge>;
  if (hud.backend === null) return <Badge variant="outline">Nothing mounted</Badge>;
  return <Badge variant="outline">{BACKEND_LABELS[hud.backend]} · {hud.evidenceLevel ?? 'no receipt'}</Badge>;
}

/** The fallback reasons, when `auto` had to skip a backend. */
function Fallback({ view }: { view: ShowcaseView }) {
  const reasons = view.hud?.fallbackReasons ?? [];
  if (reasons.length === 0 || view.hud?.backend == null) return null;
  return (
    <Alert data-fallback="">
      <AlertTitle>Fell back to {BACKEND_LABELS[view.hud.backend]}</AlertTitle>
      {reasons.map((reason) => (
        <AlertDescription key={reason.backend} data-fallback-reason={reason.backend}>
          {BACKEND_LABELS[reason.backend]}: {reason.code} ({reason.reason})
        </AlertDescription>
      ))}
    </Alert>
  );
}

/**
 * The fallback reasons and any boot or HUD problem, shown in the side panel: in the Surface card they
 * would change the canvas's height, and so its grid, whenever they appeared.
 */
export function SurfaceAlerts({ view }: { view: ShowcaseView }) {
  return (
    <>
      <Fallback view={view} />
      <Alert variant="destructive" id="boot-error" hidden={view.error === null}>
        {view.error !== null && <><AlertTitle>Problem</AlertTitle><AlertDescription>{view.error}</AlertDescription></>}
      </Alert>
    </>
  );
}

/** The Surface: the demo and font pickers, the container `mountBijouCanvas()` draws in and the mount's status. */
export function SurfaceCard({ view, store, onHost }: { view: ShowcaseView; store: ShowcaseStore; onHost: (host: HTMLElement) => void }) {
  return (
    <Card data-region="surface" className="min-w-0 lg:min-h-0 lg:flex-1">
      <CardHeader>
        <CardTitle>Bijou Surface</CardTitle>
        <CardDescription className="line-clamp-2 min-h-[2lh]">
          {view.hud?.host === 'dom'
            ? 'The same app, mounted with mountBijouDom() as native elements. Its state came from the canvas host.'
            : "Example apps mounted with mountBijouCanvas() on Geordi's presenters. Click the Surface, then type: every key goes to the app."}
        </CardDescription>
        <CardAction><Status view={view} /></CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 lg:min-h-0 lg:flex-1">
        <SurfacePickers view={view} store={store} />
        <MountHost id="surface" size="fill" label="Bijou Surface" onHost={onHost} />
      </CardContent>
    </Card>
  );
}
