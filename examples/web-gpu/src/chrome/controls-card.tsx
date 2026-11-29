import type { BijouCanvasBackend } from '@flyingrobots/bijou-web';
import { Button } from '@/vendor/components/ui/button';
import { Field, FieldDescription, FieldLegend, FieldSet } from '@/vendor/components/ui/field';
import { Label } from '@/vendor/components/ui/label';
import { Item } from '@/vendor/components/ui/item';
import { ToggleGroup, ToggleGroupItem } from '@/vendor/components/ui/toggle-group';
import { BACKEND_LABELS, BACKENDS } from '../boot.js';
import { HOST_LABELS, HOSTS, isHost } from '../handoff.js';
import { hostNote } from '../hud.js';
import type { ShowcaseStore, ShowcaseView } from '../showcase-store.js';

// One row per group, its label beside its choices, so the panel stays short: a horizontal shadcn Field
// (a role="group") named by a Label. Not FieldTitle: a horizontal Field grows its field-label slot,
// which would push the choices to the far edge.
const ROW = 'items-start gap-3';
const TITLE = 'w-16 shrink-0 pt-1 font-normal text-muted-foreground';

const isBackend = (value: string): value is BijouCanvasBackend => BACKENDS.some((name) => name === value);

/** The host and backend choices and the hostile events, each a session operation. The demo and cell font are chosen above the Surface. */
export function ControlsSection({ view, store }: { view: ShowcaseView; store: ShowcaseStore }) {
  const disabled = view.session === null;
  // The presenters belong to the canvas host; the DOM host is offered only to an app with a scene projection.
  const onDom = view.hud?.host === 'dom';
  const note = view.hud === null ? null : hostNote(view.hud);
  return (
    <FieldSet data-region="controls" data-nav-region="controls" className="gap-2 text-sm">
      <FieldLegend variant="label" className="mb-0">Controls</FieldLegend>
      <Field orientation="horizontal" aria-labelledby="controls-host" className={ROW}>
        <Label id="controls-host" className={TITLE}>Host</Label>
        <ToggleGroup type="single" variant="outline" size="sm" className="flex-wrap" value={view.hud?.host ?? ''} disabled={disabled}
          onValueChange={(host) => { if (isHost(host)) store.run((session) => session.switchHost(host)); }}>
          {HOSTS.map((host) => (
            <ToggleGroupItem key={host} value={host} data-host={host} data-nav="" disabled={host === 'dom' && view.hud?.sceneApp !== true}>{HOST_LABELS[host]}</ToggleGroupItem>
          ))}
        </ToggleGroup>
      </Field>
      {note === null ? null : <FieldDescription data-host-note="" className="text-xs">{note}</FieldDescription>}
      <Field orientation="horizontal" aria-labelledby="controls-backend" className={ROW}>
        <Label id="controls-backend" className={TITLE}>Backend</Label>
        <ToggleGroup type="single" variant="outline" size="sm" className="flex-wrap" value={view.hud?.backend ?? ''} disabled={disabled || onDom}
          onValueChange={(name) => { if (isBackend(name)) store.run((session) => session.switchBackend(name)); }}>
          {BACKENDS.map((name) => <ToggleGroupItem key={name} value={name} data-backend={name} data-nav="">{BACKEND_LABELS[name]}</ToggleGroupItem>)}
        </ToggleGroup>
      </Field>
      <Field orientation="horizontal" aria-labelledby="controls-hostile" className={ROW}>
        <Label id="controls-hostile" className={TITLE}>Hostile</Label>
        <Item size="xs" className="flex-wrap gap-2 p-0">
          <Button variant="outline" size="sm" data-action="lose-context" data-nav="" disabled={disabled}
            onClick={() => { store.run((session) => session.loseContext()); }}>Lose the WebGL2 context</Button>
          <Button variant="outline" size="sm" data-action="reset-atlas" data-nav="" disabled={disabled}
            onClick={() => { store.run((session) => session.resetAtlas()); }}>Reset the glyph atlas</Button>
        </Item>
      </Field>
    </FieldSet>
  );
}
