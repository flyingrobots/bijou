import type { BijouCanvasBackend } from '@flyingrobots/bijou-web';
import { Button } from '@/vendor/components/ui/button';
import { FieldDescription } from '@/vendor/components/ui/field';
import { ToggleGroup, ToggleGroupItem } from '@/vendor/components/ui/toggle-group';
import { BACKEND_LABELS, BACKENDS } from '../boot.js';
import { HOST_LABELS, HOSTS, isHost } from '../handoff.js';
import { hostNote } from '../hud.js';
import type { ShowcaseStore, ShowcaseView } from '../showcase-store.js';

// One row per group, its label beside its choices, so the panel stays short. A <legend> cannot sit in a flex row,
// so each group is a role="group" labelled by its span.
const ROW = 'flex items-start gap-3';
const LEGEND = 'w-16 shrink-0 pt-1 text-muted-foreground';
export const SECTION_TITLE = 'font-heading text-sm font-medium';

const isBackend = (value: string): value is BijouCanvasBackend => BACKENDS.some((name) => name === value);

/** The host and backend choices and the hostile events, each a session operation. The demo and cell font are chosen above the Surface. */
export function ControlsSection({ view, store }: { view: ShowcaseView; store: ShowcaseStore }) {
  const disabled = view.session === null;
  // The presenters belong to the canvas host; the DOM host is offered only to an app with a scene projection.
  const onDom = view.hud?.host === 'dom';
  const note = view.hud === null ? null : hostNote(view.hud);
  return (
    <section data-region="controls" data-nav-region="controls" data-motion="" aria-labelledby="controls-title" className="flex flex-col gap-2 text-sm">
      <h2 id="controls-title" className={SECTION_TITLE}>Controls</h2>
      <div role="group" aria-labelledby="controls-host" className={ROW}>
        <span id="controls-host" className={LEGEND}>Host</span>
        <ToggleGroup type="single" variant="outline" size="sm" className="flex-wrap" value={view.hud?.host ?? ''} disabled={disabled}
          onValueChange={(host) => { if (isHost(host)) store.run((session) => session.switchHost(host)); }}>
          {HOSTS.map((host) => (
            <ToggleGroupItem key={host} value={host} data-host={host} data-nav="" disabled={host === 'dom' && view.hud?.sceneApp !== true}>{HOST_LABELS[host]}</ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      {note === null ? null : <FieldDescription data-host-note="" className="text-xs">{note}</FieldDescription>}
      <div role="group" aria-labelledby="controls-backend" className={ROW}>
        <span id="controls-backend" className={LEGEND}>Backend</span>
        <ToggleGroup type="single" variant="outline" size="sm" className="flex-wrap" value={view.hud?.backend ?? ''} disabled={disabled || onDom}
          onValueChange={(name) => { if (isBackend(name)) store.run((session) => session.switchBackend(name)); }}>
          {BACKENDS.map((name) => <ToggleGroupItem key={name} value={name} data-backend={name} data-nav="">{BACKEND_LABELS[name]}</ToggleGroupItem>)}
        </ToggleGroup>
      </div>
      <div role="group" aria-labelledby="controls-hostile" className={ROW}>
        <span id="controls-hostile" className={LEGEND}>Hostile</span>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" data-action="lose-context" data-nav="" disabled={disabled}
            onClick={() => { store.run((session) => session.loseContext()); }}>Lose the WebGL2 context</Button>
          <Button variant="outline" size="sm" data-action="reset-atlas" data-nav="" disabled={disabled}
            onClick={() => { store.run((session) => session.resetAtlas()); }}>Reset the glyph atlas</Button>
        </div>
      </div>
    </section>
  );
}
