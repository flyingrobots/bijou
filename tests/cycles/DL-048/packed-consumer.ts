import { execFileSync } from 'node:child_process';
import {
  cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readlinkSync, rmSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, resolve, sep } from 'node:path';

const repo = resolve(import.meta.dirname, '../../..');

/** A fresh consumer outside the worktree. No registry, shared npm cache or workspace links. */
export class PackedConsumer {
  readonly root = mkdtempSync(join(tmpdir(), 'bijou-mermaid-consumer-'));
  readonly modules = join(this.root, 'node_modules');
  readonly mcp = join(this.modules, '@flyingrobots/bijou-mcp');

  private npm(cwd: string, ...args: string[]): string {
    return execFileSync('npm', [...args, '--offline', '--cache', join(this.root, 'cache')], {
      cwd, encoding: 'utf8', timeout: 30_000, maxBuffer: 2_097_152,
      env: { ...process.env, npm_config_offline: 'true', NODE_DISABLE_COMPILE_CACHE: '1' },
    });
  }

  private copyRuntimeDependencies(): void {
    // Full-suite shards have no warmed consumer cache. Seed just the registry dependencies
    // from the producer install, preserving npm's nested versions. npm installs both tarballs.
    const listing = this.npm(repo, 'ls', '--workspace=@flyingrobots/bijou-mcp', '--omit=dev', '--all', '--parseable');
    for (const path of listing.trim().split(/\r?\n/u)) {
      const entry = relative(repo, path);
      if (!entry.startsWith('node_modules' + sep)) continue;
      if (entry.startsWith(`node_modules${sep}@flyingrobots${sep}`) || entry === join('node_modules', 'pele')) continue;
      cpSync(path, join(this.root, entry), {
        recursive: true, filter: (file) => !file.endsWith(sep + 'node_modules'),
      });
    }
    // npm reinstalls a package when its bin is missing. Recreate only links to the copied tree.
    const bin = join(this.modules, '.bin');
    mkdirSync(bin, { recursive: true });
    for (const file of readdirSync(join(repo, 'node_modules/.bin'), { withFileTypes: true })) {
      if (!file.isSymbolicLink()) continue;
      const target = readlinkSync(join(file.parentPath, file.name));
      if (resolve(bin, target).startsWith(this.modules + sep) && existsSync(resolve(bin, target))) {
        symlinkSync(target, join(bin, file.name));
      }
    }
  }

  install(): void {
    writeFileSync(join(this.root, 'package.json'), JSON.stringify({ name: 'mermaid-consumer', private: true }));
    const packs = join(this.root, 'packs');
    mkdirSync(packs);
    this.npm(repo, 'pack', '--workspace=@flyingrobots/bijou', '--workspace=@flyingrobots/bijou-mcp',
      '--pack-destination', packs, '--silent');
    const archives = readdirSync(packs).filter((file) => file.endsWith('.tgz'));
    if (archives.length !== 2) throw new Error(`Expected two npm tarballs, found ${archives.join(', ')}`);
    this.copyRuntimeDependencies();
    this.npm(this.root, 'install', '--no-audit', '--no-fund', '--no-package-lock',
      ...archives.map((file) => `file:${join(packs, file)}`));
  }

  dispose(): void {
    rmSync(this.root, { recursive: true, force: true });
  }
}
