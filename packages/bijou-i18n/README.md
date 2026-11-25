# @flyingrobots/bijou-i18n

The in-memory localization runtime for Bijou.

`@flyingrobots/bijou-i18n` provides:

- namespaced catalogs
- locale and direction
- message lookup
- generic resource lookup
- runtime-safe references
- locale-aware formatting seams
- explicit fallback catalogs
- injectable missing-localization message formatting
- async locale loader support for runtime-integrated catalog activation
- an application-facing `LocalizationPort` that resolves structured localized
  objects
- `isJsonShapedLocalizedValue()` for adapter-side resource/data payload
  conformance checks

This package is intentionally runtime-only. Spreadsheet workflows, stale detection, pseudo-localization, and catalog compilation belong in `@flyingrobots/bijou-i18n-tools`.

## Catalogs And Lookup

A catalog is a namespace and a list of entries. Each entry has a key
(`{ namespace, id }`), a kind (`message`, `resource` or `data`), a source
locale, and one value per locale. A value may be `ref(key)`, which points at
another entry.

```ts
import { createI18nRuntime, ref, type I18nCatalog } from '@flyingrobots/bijou-i18n';

const app: I18nCatalog = {
  namespace: 'app',
  entries: [
    {
      key: { namespace: 'app', id: 'greeting' },
      kind: 'message',
      sourceLocale: 'en',
      values: { en: 'Hello, {name}', fr: 'Bonjour, {name}' },
    },
    {
      key: { namespace: 'app', id: 'title' },
      kind: 'message',
      sourceLocale: 'en',
      values: { en: ref({ namespace: 'app', id: 'greeting' }) },
    },
  ],
};

const runtime = createI18nRuntime({ locale: 'fr', direction: 'ltr', catalogs: [app] });

runtime.t({ namespace: 'app', id: 'greeting' }, { name: 'Ada' }); // 'Bonjour, Ada'
runtime.formatNumber(1234.5, runtime.locale);
```

- `t(key, values?)` returns a message string. `{name}` placeholders are
  replaced from `values`; a placeholder with no value stays as written. `t()`
  throws when the key is missing and no `missingMessage` is set, when the entry
  is not a message, or when the value is not a string.
- `resource(key)` returns the frozen value of a `resource` or `data` entry, or
  `undefined` when the key is missing.
- `localize(request)` returns the structured `LocalizedObject` described in
  [Localization Port](#localization-port).
- A value resolves from the active locale, then the entry's source locale,
  then `fallbackLocale` (default `en`), then the entry's `fallbackValue`. A
  missing or cyclic `ref()` target throws.
- `loadCatalog()`, `loadCatalogs()` and `unloadCatalog(namespace)` change the
  loaded catalogs at run time. Entries with the same key in fallback catalogs,
  loaded catalogs and loader catalogs merge their per-locale values, with later
  sources winning for the same locale. Merged entries must agree on kind and
  source locale, or the merge throws.
- `setLocale(locale, direction?)` switches locale. Without a loader it takes
  effect at once; with a loader it loads the locale's catalogs first, and an
  older request that finishes after a newer one is discarded.
- `formatNumber`, `formatDate`, `formatTime` and `formatList` use `Intl`
  (`dateStyle: 'medium'`, `timeStyle: 'short'`, and a long conjunction list).
  Replace any of them with the `formatter` option.

## Loader Seam

Use `createI18nRuntime()` for fully preloaded catalogs, or
`createI18nRuntimeAsync()` when catalogs need to be loaded lazily:

```ts
import { createI18nRuntimeAsync, type I18nCatalogLoader } from '@flyingrobots/bijou-i18n';

const loader: I18nCatalogLoader = async (locale) => {
  const module = await import(`./catalogs/${locale}.js`);
  return module.catalogs;
};

const runtime = await createI18nRuntimeAsync({
  locale: 'fr',
  direction: 'ltr',
  loader,
});
```

When runtime payloads are generated as pure per-locale catalogs, load the source
or fallback catalog separately:

```ts
import { createI18nRuntime } from '@flyingrobots/bijou-i18n';

const runtime = createI18nRuntime({
  locale: 'fr',
  direction: 'ltr',
  fallbackLocale: 'en',
  fallbackCatalogs: [englishCatalog],
  catalogs: [frenchCatalog],
});
```

Production apps can use fallback catalogs for readable missing translations.
Development apps can inject `missingMessage` to render a loud marker instead of
quietly falling back when the selected locale is missing a string:

```ts
const runtime = createI18nRuntime({
  locale: 'fr',
  direction: 'ltr',
  fallbackLocale: 'en',
  fallbackCatalogs: [englishCatalog],
  missingMessage: ({ key }) => `<MISSING LOC STRING KEY=${key.namespace}:${key.id}>`,
});
```

The same loader seam also supports file-backed locale bundles through
`@flyingrobots/bijou-i18n-tools-node`:

```ts
import { createI18nRuntimeAsync } from '@flyingrobots/bijou-i18n';
import { createCatalogBundleFileLoader } from '@flyingrobots/bijou-i18n-tools-node';

const runtime = await createI18nRuntimeAsync({
  locale: 'fr',
  direction: 'ltr',
  loader: createCatalogBundleFileLoader({
    resolvePath: (locale) => `./i18n/${locale}.json`,
  }),
});
```

Once created, the runtime can preload and activate locales explicitly:

```ts
await runtime.preloadLocale('de');
await runtime.setLocale('de');
```

## Localization Port

Use `LocalizationPort` at application and view boundaries when callers need a
localized object instead of a concrete runtime:

```ts
import {
  createI18nRuntime,
  createRuntimeLocalizationPort,
} from '@flyingrobots/bijou-i18n';

const runtime = createI18nRuntime({
  locale: 'fr',
  direction: 'ltr',
  fallbackLocale: 'en',
  fallbackCatalogs: [englishCatalog],
  catalogs: [frenchCatalog],
});
const localization = createRuntimeLocalizationPort(runtime);

const title = localization.resolve({
  key: { namespace: 'app', id: 'title' },
});
```

`resolve()` returns a frozen localized object with the key, locale, direction,
entry kind, translated/fallback/missing status, value, issues, and facts. That
keeps rendering code away from catalog loading, filesystem paths, CSV data, and
runtime mutation details while preserving enough state for tooling and lower
modes.

## Resource And Data Payloads

Message entries resolve to strings. `resource` and `data` entries resolve to
portable structured values, and the runtime freezes those values before handing
them to callers.

Keep resource/data payloads JSON-shaped:

- strings, numbers, booleans, null, and undefined
- arrays with indexed entries only
- plain objects with enumerable data properties only

Do not use:

- class instances or built-ins such as `Date`
- symbol-keyed properties
- non-enumerable properties
- accessor properties
- cyclic object graphs
- functions, symbols, or bigint values

Unsupported shapes are rejected at the localization boundary rather than being
silently normalized. This keeps generated catalogs, runtime loader adapters, and
view code honest: adapters must produce portable data, and consumers can trust
that localized resource/data values are immutable snapshots rather than mutable
runtime handles.

Adapters can check payloads before building catalogs:

```ts
import { isJsonShapedLocalizedValue } from '@flyingrobots/bijou-i18n';

if (!isJsonShapedLocalizedValue(payload)) {
  throw new Error('i18n resource/data payload must be JSON-shaped');
}
```

Valid resource/data payloads are dense, plain data:

```ts
const validResource = {
  label: 'Counter',
  range: { min: 0, max: 10 },
  marks: ['empty', 'half', 'full'],
};
```

Invalid payloads are rejected instead of being silently normalized:

```ts
class CounterResource {
  readonly label = 'Counter';
}

const sparse = new Array<string>(2);
sparse[1] = 'full';

const accessor = Object.defineProperty({}, 'label', {
  enumerable: true,
  get() {
    return 'Counter';
  },
});

isJsonShapedLocalizedValue(new CounterResource()); // false
isJsonShapedLocalizedValue(sparse); // false
isJsonShapedLocalizedValue(accessor); // false
```

## Documentation

See the [Bijou repo](https://github.com/flyingrobots/bijou) for the full documentation map, architecture guide, and design system.
