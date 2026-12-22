import type { GradeResult, InputLimits, PresetDef, Simulator, Step } from '@pahamin/contracts';

export type SubnetCalc = {
  ip: string;
  prefix: number;
  mask: string;
  binaryIp: string;
  network: string | null;
  broadcast: string | null;
  firstHost: string | null;
  lastHost: string | null;
  usableHosts: number;
  specialCase: 'standard' | 'point-to-point-31' | 'host-route-32' | 'default-route-0';
};

export type SubnetState = {
  presetId: string;
  calc: SubnetCalc;
};

export type SubnetAction = { type: 'set_cidr'; ip: string; prefix: number };

const LIMITS: InputLimits = { maxItems: 32, maxSteps: 80, maxLength: 32, reasonKey: 'c05.err.limitReason' };

export function parseIpv4Strict(ip: string): number[] | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  const nums: number[] = [];
  for (const p of parts) {
    if (!/^(0|[1-9][0-9]{0,2})$/.test(p)) return null; // Reject leading zeros like 015
    const n = Number(p);
    if (n < 0 || n > 255) return null;
    nums.push(n);
  }
  return nums;
}

function intToIp(n: number): string {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
}

function ipToInt(octets: readonly number[]): number {
  return (((octets[0]! << 24) | (octets[1]! << 16) | (octets[2]! << 8) | octets[3]!) >>> 0);
}

export function calculateSubnet(ip: string, prefix: number): SubnetCalc {
  const octets = parseIpv4Strict(ip)!;
  const ipInt = ipToInt(octets);
  const maskInt = prefix === 0 ? 0 : (0xffff_ffff << (32 - prefix)) >>> 0;
  const netInt = (ipInt & maskInt) >>> 0;
  const bcastInt = (netInt | (~maskInt >>> 0)) >>> 0;
  const binaryIp = octets.map((o) => o.toString(2).padStart(8, '0')).join('.');

  if (prefix === 0) {
    return {
      ip: octets.join('.'),
      prefix,
      mask: '0.0.0.0',
      binaryIp,
      network: '0.0.0.0',
      broadcast: null,
      firstHost: null,
      lastHost: null,
      usableHosts: 0,
      specialCase: 'default-route-0',
    };
  }
  if (prefix === 32) {
    return {
      ip: octets.join('.'),
      prefix,
      mask: '255.255.255.255',
      binaryIp,
      network: intToIp(ipInt),
      broadcast: null,
      firstHost: intToIp(ipInt),
      lastHost: intToIp(ipInt),
      usableHosts: 1,
      specialCase: 'host-route-32',
    };
  }
  if (prefix === 31) {
    // RFC 3021 point-to-point link: both addresses usable, no network/broadcast
    return {
      ip: octets.join('.'),
      prefix,
      mask: '255.255.255.254',
      binaryIp,
      network: null,
      broadcast: null,
      firstHost: intToIp(netInt),
      lastHost: intToIp(bcastInt),
      usableHosts: 2,
      specialCase: 'point-to-point-31',
    };
  }

  const hostCount = Math.pow(2, 32 - prefix) - 2;
  return {
    ip: octets.join('.'),
    prefix,
    mask: intToIp(maskInt),
    binaryIp,
    network: intToIp(netInt),
    broadcast: intToIp(bcastInt),
    firstHost: intToIp((netInt + 1) >>> 0),
    lastHost: intToIp((bcastInt - 1) >>> 0),
    usableHosts: hostCount,
    specialCase: 'standard',
  };
}

function initPreset(presetId: string): SubnetState {
  if (presetId === 'rfc3021-31') return { presetId, calc: calculateSubnet('192.0.2.14', 31) };
  if (presetId === 'host-32') return { presetId, calc: calculateSubnet('192.0.2.15', 32) };
  return { presetId: 'class-c-24', calc: calculateSubnet('192.0.2.15', 24) };
}

export const C05_PRESETS: PresetDef<SubnetState, SubnetAction>[] = [
  {
    id: 'class-c-24',
    titleKey: 'c05.preset.classC24.title',
    descriptionKey: 'c05.preset.classC24.desc',
    seed: 1,
    guidedSteps: [
      { type: 'set_cidr', ip: '192.0.2.15', prefix: 26 },
      { type: 'set_cidr', ip: '192.0.2.14', prefix: 31 },
    ],
  },
  { id: 'rfc3021-31', titleKey: 'c05.preset.rfc3021.title', descriptionKey: 'c05.preset.rfc3021.desc', seed: 2 },
  { id: 'host-32', titleKey: 'c05.preset.host32.title', descriptionKey: 'c05.preset.host32.desc', seed: 3 },
];

export const c05Simulator: Simulator<SubnetState, SubnetAction> = {
  id: 'C05',
  version: 1,
  limits: LIMITS,
  presets: C05_PRESETS,
  init: (presetId) => initPreset(presetId),

  validate(_state, action): string[] {
    if (!parseIpv4Strict(action.ip)) return ['c05.err.invalidIp'];
    if (!Number.isInteger(action.prefix) || action.prefix < 0 || action.prefix > 32) return ['c05.err.invalidPrefix'];
    return [];
  },

  apply(state, action): Step<SubnetState> {
    const calc = calculateSubnet(action.ip, action.prefix);
    const after: SubnetState = { presetId: state.presetId, calc };
    return {
      id: '',
      index: 0,
      actionLabel: 'c05.act.setCidr',
      before: state,
      after,
      changed: ['calc'],
      unchanged: [],
      explanationKey:
        calc.specialCase === 'point-to-point-31'
          ? 'c05.exp.slash31'
          : calc.specialCase === 'host-route-32'
            ? 'c05.exp.slash32'
            : 'c05.exp.standard',
      params: {
        ip: calc.ip,
        prefix: calc.prefix,
        network: calc.network ?? '-',
        broadcast: calc.broadcast ?? '-',
        hosts: calc.usableHosts,
      },
      highlights: ['bit-grid'],
      predictionPromptKey: action.prefix === 31 ? 'c05.pred.slash31' : undefined,
    };
  },

  grade(state, challengeId): GradeResult {
    if (challengeId === 'c05-ch-subnet-26') {
      const ok = state.calc.ip === '192.0.2.130' && state.calc.prefix === 26 && state.calc.network === '192.0.2.128' && state.calc.broadcast === '192.0.2.191';
      return ok ? { passed: true, feedbackKey: 'c05.grade.pass' } : { passed: false, feedbackKey: 'c05.grade.fail' };
    }
    if (challengeId === 'c05-ch-special-31') {
      const ok = state.calc.prefix === 31 && state.calc.specialCase === 'point-to-point-31' && state.calc.usableHosts === 2;
      return ok ? { passed: true, feedbackKey: 'c05.grade.pass' } : { passed: false, feedbackKey: 'c05.grade.fail' };
    }
    return { passed: false, feedbackKey: 'c05.grade.fail' };
  },

  summarizeState(state): Record<string, string | number> {
    return {
      cidr: `${state.calc.ip}/${state.calc.prefix}`,
      mask: state.calc.mask,
      network: state.calc.network ?? 'none',
      broadcast: state.calc.broadcast ?? 'none',
      usableHosts: state.calc.usableHosts,
    };
  },
};
