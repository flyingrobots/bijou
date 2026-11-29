import { Field, FieldLabel } from '@/vendor/components/ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/vendor/components/ui/select';
import { SHOWCASE_APPS } from '../apps.js';
import { CELL_FONTS } from '../cell-fonts.js';
import type { ShowcaseStore, ShowcaseView } from '../showcase-store.js';

/** The demo and cell font choices, above the Surface: each a session operation, as in the Controls card. */
export function SurfacePickers({ view, store }: { view: ShowcaseView; store: ShowcaseStore }) {
  const disabled = view.session === null;
  return (
    <div className="flex flex-wrap gap-4" data-region="pickers">
      <Field className="w-auto min-w-56">
        <FieldLabel htmlFor="demo-select">Demo</FieldLabel>
        <Select value={view.hud?.app ?? ''} disabled={disabled}
          onValueChange={(id) => { store.run((session) => session.mountApp(id)); }}>
          <SelectTrigger id="demo-select" data-select="app" data-nav="" className="w-full"><SelectValue placeholder="Choose a demo" /></SelectTrigger>
          <SelectContent>
            {SHOWCASE_APPS.map((app) => <SelectItem key={app.id} value={app.id} data-app={app.id}>{app.title}</SelectItem>)}
          </SelectContent>
        </Select>
      </Field>
      <Field className="w-auto min-w-48">
        <FieldLabel htmlFor="font-select">Cell font</FieldLabel>
        <Select value={view.hud?.font ?? ''} disabled={disabled}
          onValueChange={(id) => {
            const font = CELL_FONTS.find((candidate) => candidate.id === id);
            if (font !== undefined) store.run((session) => session.setFont(font));
          }}>
          <SelectTrigger id="font-select" data-select="font" data-nav="" className="w-full"><SelectValue placeholder="Choose a font" /></SelectTrigger>
          <SelectContent>
            {CELL_FONTS.map((font) => <SelectItem key={font.id} value={font.id} data-font={font.id}>{font.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </Field>
    </div>
  );
}
