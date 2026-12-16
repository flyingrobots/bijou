import { initDefaultContext } from '@flyingrobots/bijou-node';
import { run } from '@flyingrobots/bijou-tui';
import { createMermaidShowcaseApp, PREVIEW_THEME } from './showcase-app.js';

const reducedMotion = process.argv.includes('--reduced-motion');
const lightPreview = process.argv.includes('--dark-colors-on-light');
const baseCtx = initDefaultContext(lightPreview ? { theme: PREVIEW_THEME, themeMode: 'light' } : {});
const app = createMermaidShowcaseApp({ ctx: baseCtx, reducedMotion, lightPreview });

await run(app, { ctx: baseCtx });
