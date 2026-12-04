import { finalizeWrappedLine, tokensRaw, tokensWidth, type WrapToken } from './wrap-tokens.js';

export function pushWrappedTokensIfNonEmpty(
  lines: string[],
  tokens: readonly WrapToken[],
  activeStyle: string,
  activeOsc8: string,
): void {
  if (tokensWidth(tokens) > 0) {
    lines.push(finalizeWrappedLine(tokensRaw(tokens), activeStyle, activeOsc8));
  }
}
