import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { bootShowcase } from '../boot.js';
import type { ShowcaseStore } from '../showcase-store.js';
import { ChromeShell } from './chrome-shell.js';
import { showcaseCommands, toggleHost } from './commands.js';
import { SHARED_KEYS } from './keys-card.js';
import { SidePanel } from './side-panel.js';
import { SurfaceCard } from './surface-card.js';

// The canvas host takes keys in its hidden textarea; the DOM host has native controls, so the first one takes focus.
const focusSurface = (): void => { document.querySelector<HTMLElement>('#surface textarea, #surface button, #surface input')?.focus(); };
const KEYS = [{ label: 'Focus the Surface', keys: [['Space', 's']] }, { label: 'Switch host: canvas or DOM', keys: [['Space', 'm']] }, ...SHARED_KEYS];

/** The GPU showcase: from `lg`, the window without scrolling, the Surface filling it beside one panel of Controls, HUD and Keys. */
export function ShowcasePage({ store }: { store: ShowcaseStore }) {
  const view = useSyncExternalStore(store.subscribe, store.snapshot);
  const commands = useMemo(() => showcaseCommands(store), [store]);
  const leaders = useMemo(() => [
    { key: 's', label: 'Focus the Surface', run: focusSurface },
    { key: 'm', label: 'Switch host', run: () => { toggleHost(store); } },
  ], [store]);
  const onHost = useCallback((host: HTMLElement) => { bootShowcase(host, store); }, [store]);
  return (
    <ChromeShell page="gpu" title="Bijou GPU Showcase" commands={commands} leaders={leaders} fit>
      <div className="flex w-full flex-col gap-4 lg:min-h-0 lg:flex-1 lg:flex-row">
        <SurfaceCard view={view} store={store} onHost={onHost} />
        <SidePanel view={view} store={store} keys={KEYS} />
      </div>
    </ChromeShell>
  );
}
