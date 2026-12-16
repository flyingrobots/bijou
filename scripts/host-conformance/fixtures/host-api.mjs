/**
 * Resolve the public host barrel under test.
 * Controlled by BIJOU_HOST_CONFORMANCE_HOST=node|bun (default node).
 */

export async function loadHostApi() {
  const host = process.env['BIJOU_HOST_CONFORMANCE_HOST'] ?? 'node';
  if (host === 'bun') {
    const mod = await import('@flyingrobots/bijou-bun');
    return {
      createContext: mod.createBunContext,
      io: mod.bunIO,
      runInWorker: mod.runInWorker,
    };
  }
  const mod = await import('@flyingrobots/bijou-node');
  return {
    createContext: mod.createNodeContext,
    io: mod.nodeIO,
    runInWorker: mod.runInWorker,
  };
}
