import { resolve } from 'node:path';
import ts from 'typescript';

export function typecheck(root: string, relativePath: string): readonly string[] {
  const rootFile = resolve(root, relativePath);
  const program = ts.createProgram([rootFile], testCompilerOptions(root));

  return ts.getPreEmitDiagnostics(program)
    .filter((diagnostic) => diagnostic.file?.fileName === rootFile)
    .map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'));
}

function testCompilerOptions(root: string): ts.CompilerOptions {
  const configPath = resolve(root, 'tsconfig.tests.json');
  const configFile = ts.readConfigFile(configPath, (path) => ts.sys.readFile(path));
  if (configFile.error !== undefined) {
    throw new Error(formatDiagnostic(configFile.error));
  }
  const config: unknown = configFile.config;
  if (config === undefined) {
    throw new Error(`Missing TypeScript config content: ${configPath}`);
  }
  const parsed = ts.parseJsonConfigFileContent(config, ts.sys, root);
  if (parsed.errors.length > 0) {
    throw new Error(parsed.errors.map(formatDiagnostic).join('\n'));
  }
  return {
    ...parsed.options,
    noEmit: true,
  };
}

function formatDiagnostic(diagnostic: ts.Diagnostic): string {
  return ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n');
}
