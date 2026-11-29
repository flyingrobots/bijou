import { Skeleton } from '@/vendor/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableRow } from '@/vendor/components/ui/table';
import { hudRows } from '../hud.js';
import { SECTION_TITLE } from './controls-card.js';
import type { ShowcaseView } from '../showcase-store.js';

// The rows the HUD shows; while the first state is read, each value is a Skeleton.
const LABELS = ['App', 'Host', 'Model', 'Backend', 'Fallback reasons', 'Grid', 'Cell', 'Device pixel ratio', 'Frame time', 'Evidence', 'Adapter', 'Atlas generation', 'Shader', 'Frame', 'WebGL2 context', 'Refusal or fault'];

// Compact rows, so the panel beside the Surface holds every row without scrolling.
// One line a row: a long value is cut with an ellipsis and shown whole in its tooltip (`title`).
const HEAD = 'h-auto w-28 py-0 ps-0 pe-2 leading-4 font-normal text-muted-foreground';
const CELL = 'truncate py-0 pe-0 leading-4';

/** What the mount and each presenter's receipt report, refreshed five times a second. */
export function HudSection({ view }: { view: ShowcaseView }) {
  const rows = view.hud === null ? null : hudRows(view.hud);
  return (
    <section data-region="hud" data-motion="" aria-labelledby="hud-title" className="flex flex-col gap-1">
      <div className="flex items-baseline gap-1.5">
        <h2 id="hud-title" className={SECTION_TITLE}>HUD</h2>
        <p className="text-sm text-muted-foreground">the mount handle and the newest receipt</p>
      </div>
        <Table className="table-fixed text-xs">
          <TableBody>
            {rows === null
              ? LABELS.map((label) => (
                <TableRow key={label} className="border-0"><TableHead className={HEAD}>{label}</TableHead><TableCell className={CELL}><Skeleton className="h-4 w-24" /></TableCell></TableRow>
              ))
              : rows.map(([key, label, text]) => (
                <TableRow key={key} className="border-0">
                  <TableHead className={HEAD}>{label}</TableHead>
                  <TableCell data-hud={key} title={text} className={`${CELL} font-mono`}>{text}</TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
    </section>
  );
}
