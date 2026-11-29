import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '@/vendor/components/ui/item';
import { REFUSED_APPS } from '../apps.js';

/** The example apps the page cannot mount unmodified, each with its typed refusal. */
export function RefusedSection() {
  if (REFUSED_APPS.length === 0) return null;
  return (
    <section data-region="refused" data-motion="" aria-labelledby="refused-title" className="flex flex-col gap-1">
      <h2 id="refused-title" className="font-heading text-sm font-medium">Not mounted</h2>
      <p className="text-xs text-muted-foreground">These examples cannot be bundled for a browser unmodified.</p>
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
    </section>
  );
}
