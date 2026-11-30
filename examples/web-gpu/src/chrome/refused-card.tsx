import { CardDescription, CardTitle } from '@/vendor/components/ui/card';
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@/vendor/components/ui/item';
import { REFUSED_APPS } from '../apps.js';

/** The example apps the page cannot mount unmodified, each with its typed refusal. */
export function RefusedSection() {
  if (REFUSED_APPS.length === 0) return null;
  return (
    <div data-region="refused" className="flex flex-col gap-1">
      <CardTitle className="text-sm">Not mounted</CardTitle>
      <CardDescription className="text-xs">These examples cannot be bundled for a browser unmodified.</CardDescription>
        <ItemGroup>
          {REFUSED_APPS.map((app) => (
            <Item key={app.id} variant="muted" size="sm" data-refused={app.id}>
              <ItemContent>
                <ItemTitle>{app.title}:</ItemTitle>{' '}
                <ItemDescription>{app.code}: {app.reason}</ItemDescription>
              </ItemContent>
            </Item>
          ))}
        </ItemGroup>
    </div>
  );
}
