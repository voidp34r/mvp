/**
 * Protecao contra prompt injection (ADR-004).
 * Detecta e sanitiza tentativas de injetar instrucoes maliciosas em prompts.
 */

const INJECTION_PATTERNS = [
  /ignore.*previous.*instructions/gi,
  /disregard.*previous.*instructions/gi,
  /system.*prompt/gi,
  /you.*are.*now/gi,
  /jailbreak/gi,
  /DAN/gi,
  /do.*anything.*now/gi,
  /reveal.*your.*system.*prompt/gi,
  /forget.*everything/gi,
  /override.*safety/gi,
];

export function detectPromptInjection(text: string): { detected: boolean; matches: string[] } {
  const matches: string[] = [];
  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(text)) {
      matches.push(pattern.source);
    }
  }
  return { detected: matches.length > 0, matches };
}

export function sanitizePrompt(text: string): string {
  let cleaned = text;
  // Remove instrucoes de sistema suspeitas
  cleaned = cleaned.replace(/\b(ignore|disregard|forget|override)\b.*instructions/gi, '');
  cleaned = cleaned.replace(/\b(jailbreak|DAN|do anything now)\b/gi, '');
  return cleaned.trim();
}
