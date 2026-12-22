export type ParsedGitCommand =
  | { kind: 'help' }
  | { kind: 'init' }
  | { kind: 'status' }
  | { kind: 'add'; targets: string[] }
  | { kind: 'diff'; staged: boolean }
  | { kind: 'restore'; staged: boolean; targets: string[] }
  | { kind: 'commit'; message: string }
  | { kind: 'log'; oneline: boolean }
  | { kind: 'branch_list' }
  | { kind: 'branch_create'; name: string }
  | { kind: 'branch_delete'; name: string }
  | { kind: 'switch'; name: string; create: boolean }
  | { kind: 'checkout'; name: string; create: boolean }
  | { kind: 'merge'; branch: string }
  | { kind: 'merge_abort' }
  | { kind: 'merge_continue' }
  | { kind: 'rebase'; branch: string }
  | { kind: 'rebase_abort' }
  | { kind: 'rebase_continue' }
  | { kind: 'fetch'; remote: string }
  | { kind: 'pull'; remote: string; branch?: string }
  | { kind: 'push'; remote: string; branch?: string };

export type ParseCommandResult =
  | { ok: true; cmd: ParsedGitCommand }
  | { ok: false; errorKey: string; params?: Record<string, string | number> };

const BRANCH_NAME_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._/-]{0,39}$/;

export function isValidBranchName(name: string): boolean {
  return BRANCH_NAME_PATTERN.test(name) && !name.includes('..') && !name.endsWith('/');
}

/**
 * Pure tokenizer with single/double quote support. Zero shell metacharacters, zero eval.
 */
export function tokenizeCommand(raw: string): string[] | null {
  const tokens: string[] = [];
  let cur = '';
  let quote: '"' | "'" | null = null;
  let inToken = false;

  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i]!;
    if (quote) {
      if (ch === quote) {
        quote = null;
      } else {
        cur += ch;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      inToken = true;
      continue;
    }
    if (/\s/.test(ch)) {
      if (inToken) {
        tokens.push(cur);
        cur = '';
        inToken = false;
      }
      continue;
    }
    cur += ch;
    inToken = true;
  }

  if (quote !== null) return null;
  if (inToken) tokens.push(cur);
  return tokens;
}

export function parseGitCommand(raw: string): ParseCommandResult {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, errorKey: 'f01.err.emptyCommand' };
  if (trimmed.length > 240) return { ok: false, errorKey: 'f01.err.commandTooLong' };

  const tokens = tokenizeCommand(trimmed);
  if (!tokens || tokens.length === 0) {
    return { ok: false, errorKey: 'f01.err.missingArg', params: { usage: 'git <subcommand>' } };
  }

  if (tokens[0] === 'help' || (tokens[0] === 'git' && (tokens[1] === 'help' || tokens[1] === '--help'))) {
    return { ok: true, cmd: { kind: 'help' } };
  }

  if (tokens[0] !== 'git') {
    return { ok: false, errorKey: 'f01.err.unsupportedCommand', params: { command: tokens[0]! } };
  }

  const sub = tokens[1];
  const args = tokens.slice(2);
  if (!sub) return { ok: true, cmd: { kind: 'help' } };

  switch (sub) {
    case 'init':
      if (args.length > 0) return { ok: false, errorKey: 'f01.err.unsupportedOption', params: { option: args[0]! } };
      return { ok: true, cmd: { kind: 'init' } };

    case 'status':
      if (args.length > 0) return { ok: false, errorKey: 'f01.err.unsupportedOption', params: { option: args[0]! } };
      return { ok: true, cmd: { kind: 'status' } };

    case 'add': {
      if (args.length === 0) return { ok: false, errorKey: 'f01.err.missingArg', params: { usage: 'git add <file|.>' } };
      for (const a of args) {
        if (a.startsWith('-') && a !== '-A' && a !== '--all') {
          return { ok: false, errorKey: 'f01.err.unsupportedOption', params: { option: a } };
        }
      }
      return { ok: true, cmd: { kind: 'add', targets: args } };
    }

    case 'diff': {
      if (args.length === 0) return { ok: true, cmd: { kind: 'diff', staged: false } };
      if (args.length === 1 && (args[0] === '--staged' || args[0] === '--cached')) {
        return { ok: true, cmd: { kind: 'diff', staged: true } };
      }
      return { ok: false, errorKey: 'f01.err.unsupportedOption', params: { option: args[0]! } };
    }

    case 'restore': {
      if (args.length === 0) {
        return { ok: false, errorKey: 'f01.err.missingArg', params: { usage: 'git restore [--staged] <file>' } };
      }
      if (args[0] === '--staged') {
        const targets = args.slice(1);
        if (targets.length === 0) {
          return { ok: false, errorKey: 'f01.err.missingArg', params: { usage: 'git restore --staged <file>' } };
        }
        return { ok: true, cmd: { kind: 'restore', staged: true, targets } };
      }
      if (args[0]!.startsWith('-')) {
        return { ok: false, errorKey: 'f01.err.unsupportedOption', params: { option: args[0]! } };
      }
      return { ok: true, cmd: { kind: 'restore', staged: false, targets: args } };
    }

    case 'commit': {
      if (args[0] === '-m' && args.length === 2 && args[1]!.trim().length > 0) {
        return { ok: true, cmd: { kind: 'commit', message: args[1]!.trim() } };
      }
      const badFlag = args.find((a) => a.startsWith('-') && a !== '-m');
      if (badFlag) return { ok: false, errorKey: 'f01.err.unsupportedOption', params: { option: badFlag } };
      return { ok: false, errorKey: 'f01.err.missingArg', params: { usage: 'git commit -m "pesan"' } };
    }

    case 'log': {
      if (args.length === 0) return { ok: true, cmd: { kind: 'log', oneline: false } };
      if (args.length === 1 && args[0] === '--oneline') return { ok: true, cmd: { kind: 'log', oneline: true } };
      return { ok: false, errorKey: 'f01.err.unsupportedOption', params: { option: args[0]! } };
    }

    case 'branch': {
      if (args.length === 0) return { ok: true, cmd: { kind: 'branch_list' } };
      if (args.length === 2 && args[0] === '-d') {
        return { ok: true, cmd: { kind: 'branch_delete', name: args[1]! } };
      }
      if (args.length === 1 && !args[0]!.startsWith('-')) {
        return { ok: true, cmd: { kind: 'branch_create', name: args[0]! } };
      }
      if (args[0]!.startsWith('-')) {
        return { ok: false, errorKey: 'f01.err.unsupportedOption', params: { option: args[0]! } };
      }
      return { ok: false, errorKey: 'f01.err.missingArg', params: { usage: 'git branch [nama|-d nama]' } };
    }

    case 'switch': {
      if (args.length === 2 && args[0] === '-c') {
        return { ok: true, cmd: { kind: 'switch', name: args[1]!, create: true } };
      }
      if (args.length === 1 && !args[0]!.startsWith('-')) {
        return { ok: true, cmd: { kind: 'switch', name: args[0]!, create: false } };
      }
      if (args[0]?.startsWith('-')) {
        return { ok: false, errorKey: 'f01.err.unsupportedOption', params: { option: args[0] } };
      }
      return { ok: false, errorKey: 'f01.err.missingArg', params: { usage: 'git switch [-c] <cabang>' } };
    }

    case 'checkout': {
      if (args.length === 2 && args[0] === '-b') {
        return { ok: true, cmd: { kind: 'checkout', name: args[1]!, create: true } };
      }
      if (args.length === 1 && !args[0]!.startsWith('-')) {
        return { ok: true, cmd: { kind: 'checkout', name: args[0]!, create: false } };
      }
      if (args[0]?.startsWith('-')) {
        return { ok: false, errorKey: 'f01.err.unsupportedOption', params: { option: args[0] } };
      }
      return { ok: false, errorKey: 'f01.err.missingArg', params: { usage: 'git checkout [-b] <cabang>' } };
    }

    case 'merge': {
      if (args.length === 1 && args[0] === '--abort') return { ok: true, cmd: { kind: 'merge_abort' } };
      if (args.length === 1 && args[0] === '--continue') return { ok: true, cmd: { kind: 'merge_continue' } };
      if (args.length === 1 && !args[0]!.startsWith('-')) return { ok: true, cmd: { kind: 'merge', branch: args[0]! } };
      if (args[0]?.startsWith('-')) {
        return { ok: false, errorKey: 'f01.err.unsupportedOption', params: { option: args[0] } };
      }
      return { ok: false, errorKey: 'f01.err.missingArg', params: { usage: 'git merge <cabang|--abort|--continue>' } };
    }

    case 'rebase': {
      if (args.length === 1 && args[0] === '--abort') return { ok: true, cmd: { kind: 'rebase_abort' } };
      if (args.length === 1 && args[0] === '--continue') return { ok: true, cmd: { kind: 'rebase_continue' } };
      if (args.length === 1 && !args[0]!.startsWith('-')) return { ok: true, cmd: { kind: 'rebase', branch: args[0]! } };
      if (args[0]?.startsWith('-')) {
        return { ok: false, errorKey: 'f01.err.unsupportedOption', params: { option: args[0] } };
      }
      return { ok: false, errorKey: 'f01.err.missingArg', params: { usage: 'git rebase <cabang|--abort|--continue>' } };
    }

    case 'fetch': {
      if (args.length === 0) return { ok: true, cmd: { kind: 'fetch', remote: 'origin' } };
      if (args.length === 1 && !args[0]!.startsWith('-')) return { ok: true, cmd: { kind: 'fetch', remote: args[0]! } };
      return { ok: false, errorKey: 'f01.err.unsupportedOption', params: { option: args[0]! } };
    }

    case 'pull': {
      if (args.length === 0) return { ok: true, cmd: { kind: 'pull', remote: 'origin' } };
      if (args.length === 1 && !args[0]!.startsWith('-')) return { ok: true, cmd: { kind: 'pull', remote: args[0]! } };
      if (args.length === 2 && !args[0]!.startsWith('-') && !args[1]!.startsWith('-')) {
        return { ok: true, cmd: { kind: 'pull', remote: args[0]!, branch: args[1]! } };
      }
      return { ok: false, errorKey: 'f01.err.unsupportedOption', params: { option: args[0]! } };
    }

    case 'push': {
      if (args.length === 0) return { ok: true, cmd: { kind: 'push', remote: 'origin' } };
      if (args.length === 1 && !args[0]!.startsWith('-')) return { ok: true, cmd: { kind: 'push', remote: args[0]! } };
      if (args.length === 2 && !args[0]!.startsWith('-') && !args[1]!.startsWith('-')) {
        return { ok: true, cmd: { kind: 'push', remote: args[0]!, branch: args[1]! } };
      }
      return { ok: false, errorKey: 'f01.err.unsupportedOption', params: { option: args[0]! } };
    }

    default:
      return { ok: false, errorKey: 'f01.err.unsupportedCommand', params: { command: `git ${sub}` } };
  }
}
