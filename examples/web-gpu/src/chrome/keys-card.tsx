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
    <div data-region="keys" className="flex flex-col gap-1">
      <div className="flex items-baseline gap-2">
        <CardTitle className="text-sm">Keys</CardTitle>
        <CardDescription className="text-xs">outside a focused Bijou mount, which takes every key</CardDescription>
      </div>
      <div className="flex flex-col">
        {rows.map((row) => (
          <Item key={row.label} size="xs" className="min-h-0 gap-3 p-0">
            <ItemContent><ItemTitle className="text-xs font-normal">{row.label}</ItemTitle></ItemContent>
            <ItemActions className="gap-1.5">{row.keys.map((keys) => <KeyHint key={keys.join(' ')} keys={keys} small />)}</ItemActions>
          </Item>
        ))}
      </div>
    </div>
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
