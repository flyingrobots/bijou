import { lazy, Suspense, useMemo, useRef, useState, type ReactNode } from 'react';
import { ThemeProvider, useTheme } from '@/components/theme-provider';
import { ThemeSwitch } from '@/components/theme-switch';
import { Badge } from '@/vendor/components/ui/badge';
import { Button } from '@/vendor/components/ui/button';
import { TooltipProvider } from '@/vendor/components/ui/tooltip';
import { pageCommands, type ChromeCommand } from './commands.js';
import { KeyHint } from './key-hint.js';
import { usePageKeys, type LeaderKey } from './keys.js';
import { useChromeMotion } from './motion.js';
import { openPage, PAGES, type ShowcasePage } from './pages.js';

export const THEME_STORAGE_KEY = 'bijou-web-gpu-theme';


// The palette, its dialog and cmdk load on first use, so the first paint does not pay for them.
const Palette = lazy(() => import('./palette.js').then((module) => ({ default: module.Palette })));

interface ShellProps {
  readonly page: ShowcasePage['id'];
  readonly title: string;
  /** Commands of this page, listed in the palette before the pages and themes. */
  readonly commands: readonly ChromeCommand[];
  /** More `Space` leaders, such as `s` to focus the Surface. */
  readonly leaders: readonly LeaderKey[];
  /** From `lg`, size the page to the window and never scroll it: the children share the height left under the header. */
  readonly fit?: boolean;
  readonly children: ReactNode;
}

function Shell({ page, title, commands, leaders, fit = false, children }: ShellProps) {
  const { setTheme } = useTheme();
  const [palette, setPaletteOpen] = useState(false);
  const [paletteUsed, setPaletteUsed] = useState(false);
  const setPalette = (open: boolean): void => {
    if (open) setPaletteUsed(true);
    setPaletteOpen(open);
  };
  const [themeMenu, setThemeMenu] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useChromeMotion(root);
  const all = useMemo(() => [...commands, ...pageCommands(setTheme)], [commands, setTheme]);
  const { leader } = usePageKeys(() => { setPalette(true); }, [
    ...leaders,
    ...PAGES.map((entry) => ({ key: entry.leader, label: entry.label, run: () => { openPage(entry); } })),
    { key: 't', label: 'Theme', run: () => { setThemeMenu(true); } },
  ]);
  const body = (
    <>
      <div data-nav-region="header" className="flex flex-wrap items-center gap-4">
        {fit ? <h1 className="text-2xl font-semibold tracking-tight">{title}</h1> : <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{title}</h1>}
        {/* Fixed at the top of the window, outside the layout: showing it never moves the header or resizes the Surface. */}
        {leader && <Badge variant="secondary" aria-live="polite" className="fixed start-1/2 top-2 z-50 -translate-x-1/2 shadow-md"><KeyHint keys={['Space']} /> then a key</Badge>}
        <div className="ms-auto flex flex-wrap items-center gap-2">
          {PAGES.map((entry) => (
            <Button key={entry.id} asChild size="lg" variant={entry.id === page ? 'secondary' : 'ghost'} data-nav="">
              <a href={entry.href}>{entry.label} <KeyHint keys={['Space', entry.leader]} /></a>
            </Button>
          ))}
          <Button size="lg" variant="outline" data-nav="" onClick={() => { setPalette(true); }}>
            Commands <KeyHint keys={['Esc']} />
          </Button>
          <ThemeSwitch open={themeMenu} onOpenChange={setThemeMenu} keys={['Space', 't']} data-nav="" />
        </div>
      </div>
      {children}
      {paletteUsed && <Suspense fallback={null}><Palette open={palette} onOpenChange={setPalette} commands={all} /></Suspense>}
    </>
  );
  return (
    // fit: from lg the page is the window's height, and its children share what the header leaves.
    fit
      ? <div ref={root} className="flex min-h-svh w-full flex-col gap-4 p-4 md:p-6 lg:h-dvh lg:min-h-0">{body}</div>
      : <div ref={root} className="flex min-h-svh w-full flex-col gap-6 p-4 md:p-6 2xl:p-10">{body}</div>
  );
}

/** The page chrome both showcase pages share: theme, header, keys and command palette. */
export function ChromeShell(props: ShellProps) {
  return (
    <ThemeProvider storageKey={THEME_STORAGE_KEY}>
      <TooltipProvider>
        <Shell {...props} />
      </TooltipProvider>
    </ThemeProvider>
  );
}
