import { Kbd, KbdGroup } from '@/vendor/components/ui/kbd';

// Small key caps for the showcase's side panel, where each row has one line.
const SMALL = 'h-4 min-w-4 px-1 text-[0.65rem]';

/** One key, or a sequence such as `Space` then `t`, in shadcn's Kbd; `small` for the dense side panel. */
export function KeyHint({ keys, small = false }: { keys: readonly string[]; small?: boolean }) {
  const className = small ? SMALL : undefined;
  if (keys.length === 1) return <Kbd className={className}>{keys[0]}</Kbd>;
  return (
    <KbdGroup>
      {keys.map((key, index) => <Kbd key={`${String(index)}:${key}`} className={className}>{key}</Kbd>)}
    </KbdGroup>
  );
}
