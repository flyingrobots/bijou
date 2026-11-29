import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/vendor/components/ui/card';
import { Item, ItemActions, ItemContent, ItemGroup, ItemTitle } from '@/vendor/components/ui/item';
import { KeyHint } from './key-hint.js';

export interface KeyHintRow {
  readonly label: string;
  readonly keys: readonly (readonly string[])[];
}

const RULE = 'While a Bijou mount has focus, every key goes to the app; these keys work everywhere else.';

function KeyRows({ rows }: { rows: readonly KeyHintRow[] }) {
  return (
    <ItemGroup>
      {rows.map((row) => (
        <Item key={row.label} size="xs">
          <ItemContent><ItemTitle>{row.label}</ItemTitle></ItemContent>
          <ItemActions>{row.keys.map((keys) => <KeyHint key={keys.join(' ')} keys={keys} />)}</ItemActions>
        </Item>
      ))}
    </ItemGroup>
  );
}

/** The page's keys, and the rule that hands every key to a focused Bijou mount, as a card. */
export function KeysCard({ rows }: { rows: readonly KeyHintRow[] }) {
  return (
    <Card data-region="keys" data-motion="">
      <CardHeader>
        <CardTitle>Keys</CardTitle>
        <CardDescription>{RULE}</CardDescription>
      </CardHeader>
      <CardContent><KeyRows rows={rows} /></CardContent>
    </Card>
  );
}

/** The same keys as a compact section of the showcase's side panel: one line a key, with small key caps. */
export function KeysSection({ rows }: { rows: readonly KeyHintRow[] }) {
  return (
    <section data-region="keys" data-motion="" aria-labelledby="keys-title" className="flex flex-col gap-1">
      <div className="flex items-baseline gap-1.5">
        <h2 id="keys-title" className="font-heading text-sm font-medium">Keys</h2>
        <p className="text-sm text-muted-foreground">outside a focused Bijou mount, which takes every key</p>
      </div>
      <dl className="flex flex-col text-xs leading-4">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3">
            <dt>{row.label}</dt>
            <dd className="flex shrink-0 gap-1.5">{row.keys.map((keys) => <KeyHint key={keys.join(' ')} keys={keys} small />)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** The keys both pages share. */
export const SHARED_KEYS: readonly KeyHintRow[] = [
  { label: 'Command palette', keys: [['Esc'], ['Space', 'Space']] },
  { label: 'Move through the controls', keys: [['j', 'k'], ['↓', '↑']] },
  { label: 'Previous or next region', keys: [['h', 'l'], ['←', '→']] },
  { label: 'GPU showcase', keys: [['Space', 'g']] },
  { label: 'DOM check', keys: [['Space', 'd']] },
  { label: 'Demo gallery', keys: [['Space', 'a']] },
  { label: 'Theme', keys: [['Space', 't']] },
];
