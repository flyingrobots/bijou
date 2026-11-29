/** Whether a test file's source reads the repository's `docs/` (not DOGFOOD's `examples/docs/`) or the changelog. */
export function readsDocs(source: string): boolean {
  void source;
  throw new Error('not implemented');
}

/** The tracked test files, of `candidates`, whose source reads `docs/`, sorted. */
export function docTests(candidates: readonly { readonly path: string; readonly source: string }[]): string[] {
  void candidates;
  throw new Error('not implemented');
}
