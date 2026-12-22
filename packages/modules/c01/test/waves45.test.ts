import { describe, expect, it } from 'vitest';
import { MODULE_IDS } from '@pahamin/contracts';
import { createSimulationSession } from '@pahamin/engine';
import { loadSimulator } from '../../src/registry.ts';
import { c01Simulator } from '../src/index.ts';
import { c02Simulator } from '../../c02/src/index.ts';
import { c04Simulator } from '../../c04/src/index.ts';
import { c05Simulator, calculateSubnet } from '../../c05/src/index.ts';
import { c06Simulator, longestPrefixMatch } from '../../c06/src/index.ts';
import { e01Simulator } from '../../e01/src/index.ts';
import { e03Simulator } from '../../e03/src/index.ts';
import { e04Simulator } from '../../e04/src/index.ts';
import { e05Simulator, solveTsp } from '../../e05/src/index.ts';
import { e06Simulator, solveTransportation } from '../../e06/src/index.ts';
import { e07Simulator, dot2 } from '../../e07/src/index.ts';
import { e08Simulator } from '../../e08/src/index.ts';
import { f02Simulator } from '../../f02/src/index.ts';
import { f03Simulator } from '../../f03/src/index.ts';
import { f04Simulator } from '../../f04/src/index.ts';
import { f05Simulator } from '../../f05/src/index.ts';
import { f06Simulator } from '../../f06/src/index.ts';
import { f07Simulator, formatHitRatio } from '../../f07/src/index.ts';
import { f08Simulator } from '../../f08/src/index.ts';

describe('All 41 simulators registry contract check', () => {
  it('loads every single one of the 41 module IDs, initializes deterministically, and executes guided steps', async () => {
    expect(MODULE_IDS).toHaveLength(41);
    for (const id of MODULE_IDS) {
      const sim = await loadSimulator(id);
      expect(sim).not.toBeNull();
      expect(sim!.id).toBe(id);
      expect(sim!.presets.length).toBeGreaterThanOrEqual(2);
      const first = sim!.presets[0]!;
      const s1 = sim!.init(first.id, first.seed);
      const s2 = sim!.init(first.id, first.seed);
      expect(s1).toEqual(s2);
      expect(Object.keys(sim!.summarizeState(s1)).length).toBeGreaterThan(0);

      const guided = first.guidedSteps ?? [];
      const session = createSimulationSession(sim!, first.id, first.seed);
      const results = session.replayActions(guided);
      expect(results.every((r) => r.ok)).toBe(true);
    }
  });
});

describe('Wave 4 Domain C oracles (C01, C02, C04-C06)', () => {
  it('ORC-C01 & C02: RTT 3 vs 4 vs 0 vs 1(304) and OSI encapsulation/decapsulation', () => {
    const c1 = createSimulationSession(c01Simulator, 'first-visit', 1);
    c1.dispatch({ type: 'run_all' });
    expect(c1.getSnapshot().state.totalRttAfterDns).toBe(3);
    expect(c1.grade('c01-ch-first-visit').passed).toBe(true);
    c1.dispatch({ type: 'set_mode', mode: 'cached-fresh' });
    c1.dispatch({ type: 'run_all' });
    expect(c1.getSnapshot().state.totalRttAfterDns).toBe(0);
    c1.dispatch({ type: 'set_mode', mode: 'cached-etag-304' });
    c1.dispatch({ type: 'run_all' });
    expect(c1.getSnapshot().state.totalRttAfterDns).toBe(1);
    expect(c1.getSnapshot().state.httpStatus).toBe(304);

    const c2 = createSimulationSession(c02Simulator, 'encapsulate', 1);
    for (let i = 0; i < 6; i += 1) c2.dispatch({ type: 'step' });
    expect(c2.grade('c02-ch-encap').passed).toBe(true);
  });

  it('ORC-C04, C05, C06: DNS TTL boundary/NXDOMAIN/TIMEOUT, IPv4 /24 /31 /32, LPM & asymmetric routing', () => {
    const dns = createSimulationSession(c04Simulator, 'ttl-and-cache', 1);
    dns.dispatch({ type: 'query', domain: 'www.kampus.test' });
    expect(dns.getSnapshot().state.lastResult?.outcome).toBe('RESOLVED');
    dns.dispatch({ type: 'advance_time', seconds: 100 });
    dns.dispatch({ type: 'query', domain: 'www.kampus.test' });
    expect(dns.getSnapshot().state.lastResult?.outcome).toBe('CACHE_HIT');
    expect(dns.getSnapshot().state.lastResult?.remainingTtl).toBe(200);
    dns.dispatch({ type: 'advance_time', seconds: 200 }); // t=300 == TTL -> expired miss!
    dns.dispatch({ type: 'query', domain: 'www.kampus.test' });
    expect(dns.getSnapshot().state.lastResult?.outcome).toBe('RESOLVED');
    expect(dns.grade('c04-ch-cache-ttl').passed).toBe(true);

    dns.dispatch({ type: 'query', domain: 'tidakada.kampus.test' });
    expect(dns.getSnapshot().state.lastResult?.outcome).toBe('NXDOMAIN');
    dns.dispatch({ type: 'query', domain: 'www.mati.test' });
    expect(dns.getSnapshot().state.lastResult?.outcome).toBe('TIMEOUT');
    expect(dns.grade('c04-ch-nxdomain-timeout').passed).toBe(true);

    const s24 = calculateSubnet('192.0.2.15', 24);
    expect(s24.network).toBe('192.0.2.0');
    expect(s24.broadcast).toBe('192.0.2.255');
    expect(s24.usableHosts).toBe(254);
    const s31 = calculateSubnet('192.0.2.14', 31);
    expect(s31.usableHosts).toBe(2);
    expect(s31.network).toBeNull();
    expect(calculateSubnet('192.0.2.15', 32).usableHosts).toBe(1);
    const subSession = createSimulationSession(c05Simulator, 'class-c-24', 1);
    expect(subSession.dispatch({ type: 'set_cidr', ip: '192.0.2.015', prefix: 24 }).ok).toBe(false);

    const lpm = longestPrefixMatch(
      [
        { destination: '0.0.0.0', prefix: 0, nextHop: 'X' },
        { destination: '203.0.113.0', prefix: 24, nextHop: 'Y' },
        { destination: '203.0.113.128', prefix: 25, nextHop: 'Z' },
      ],
      '203.0.113.200',
    );
    expect(lpm?.nextHop).toBe('Z');

    const topo = createSimulationSession(c06Simulator, 'one-way-route', 2);
    topo.dispatch({ type: 'ping_a_to_b' });
    expect(topo.getSnapshot().state.lastTrace?.dropAt).toBe('R2');
    topo.dispatch({ type: 'add_route', router: 'R2', destination: '198.51.100.0', prefix: 24, nextHop: '192.0.2.1' });
    topo.dispatch({ type: 'ping_a_to_b' });
    expect(topo.grade('c06-ch-asymmetric-reply').passed).toBe(true);
  });
});

describe('Wave 4 Domain E oracles (E01, E03-E08)', () => {
  it('ORC-E01, E03, E04, E05, E06, E07, E08: exact math benchmarks', () => {
    const simp = createSimulationSession(e01Simulator, 'oracle-standard', 1);
    simp.dispatch({ type: 'solve_all' });
    expect(simp.grade('e01-ch-optimum').passed).toBe(true);
    const p1 = createSimulationSession(e01Simulator, 'needs-phase1', 4);
    expect(p1.dispatch({ type: 'pivot_step' }).ok).toBe(false);

    const gd = createSimulationSession(e03Simulator, 'convex-converge', 1);
    gd.dispatch({ type: 'step' });
    expect(gd.getSnapshot().state.trajectory[1]?.x).toBe(2);
    gd.dispatch({ type: 'run_until_stop' });
    expect(gd.getSnapshot().state.trajectory.at(-1)?.step).toBe(10);
    expect(gd.grade('e03-ch-converge').passed).toBe(true);

    const gaA = createSimulationSession(e04Simulator, 'zero-mutation', 42);
    const gaB = createSimulationSession(e04Simulator, 'zero-mutation', 42);
    gaA.dispatch({ type: 'run_generations', count: 3 });
    gaB.dispatch({ type: 'run_generations', count: 3 });
    expect(gaA.getSnapshot().state.population).toEqual(gaB.getSnapshot().state.population);
    expect(gaA.grade('e04-ch-zero-mutation').passed).toBe(true);

    const tspSession = createSimulationSession(e05Simulator, 'five-cities-oracle', 1);
    const nn = solveTsp(tspSession.getSnapshot().state.cities, 'nearest-neighbor');
    expect(nn.length).toBeCloseTo(14.6503, 3);
    const opt2 = solveTsp(tspSession.getSnapshot().state.cities, 'two-opt');
    expect(opt2.length).toBeCloseTo(14.5765, 3);

    const costs = [
      [19, 30, 50, 10],
      [70, 30, 40, 60],
      [40, 8, 70, 20],
    ];
    expect(solveTransportation([7, 9, 18], [5, 8, 7, 14], costs, 'northwest-corner').totalCost).toBe(1015);
    expect(solveTransportation([7, 9, 18], [5, 8, 7, 14], costs, 'least-cost').totalCost).toBe(814);
    expect(solveTransportation([7, 9, 18], [5, 8, 7, 14], costs, 'vogel').totalCost).toBe(779);
    const unbal = solveTransportation([7, 9, 24], [5, 8, 7, 14], costs, 'northwest-corner');
    expect(unbal.dummyAdded).toBe('dummy_demand');
    expect(unbal.totalCost).toBe(1015);
    const e06 = createSimulationSession(e06Simulator, 'balanced-oracle', 1);
    e06.dispatch({ type: 'solve', method: 'vogel' });
    expect(e06.grade('e06-ch-vam').passed).toBe(true);

    const mat = createSimulationSession(e07Simulator, 'rotate-vs-scale', 1);
    expect(mat.getSnapshot().state.transformedP).toEqual([0, 2]);
    mat.dispatch({ type: 'set_order', order: 'BA' });
    expect(mat.getSnapshot().state.transformedP).toEqual([0, 1]);
    expect(dot2([1, 2], [3, 4])).toBe(11);
    expect(mat.dispatch({ type: 'check_dim_multiply', rowsA: 2, colsA: 3, rowsB: 2, colsB: 2 }).ok).toBe(false);

    const prob = createSimulationSession(e08Simulator, 'conditional-dice', 303);
    prob.dispatch({ type: 'sample', count: 25 });
    expect(prob.grade('e08-ch-conditional').passed).toBe(true);
  });
});

describe('Wave 5 Domain F oracles (F02-F08)', () => {
  it('ORC-F02..F08: HTTP semantics, CI/CD rollback, Docker volumes, Cloud outage, LB conservation, Cache hit ratio & Microservices breaker', () => {
    const api = createSimulationSession(f02Simulator, 'crud-students', 1);
    api.dispatch({ type: 'request', method: 'PUT', path: '/api/mahasiswa/1', body: { nama: 'Ani S' } });
    expect(api.getSnapshot().state.lastExchange?.status).toBe(422);
    api.dispatch({ type: 'request', method: 'PATCH', path: '/api/mahasiswa/1', body: { nama: 'Ani S', prodi: null } });
    expect(api.getSnapshot().state.records[1]?.prodi).toBeUndefined();
    expect(api.grade('f02-ch-put-vs-patch').passed).toBe(true);

    const ci = createSimulationSession(f03Simulator, 'failing-test', 1);
    ci.dispatch({ type: 'run_pipeline' });
    expect(ci.getSnapshot().state.productionVersion).toBe('v1');
    ci.dispatch({ type: 'fix_tests' });
    ci.dispatch({ type: 'run_pipeline' });
    expect(ci.grade('f03-ch-gate-and-fix').passed).toBe(true);
    ci.dispatch({ type: 'rollback', targetVersion: 'v1' });
    expect(ci.grade('f03-ch-rollback').passed).toBe(true);

    const dk = createSimulationSession(f04Simulator, 'volume-persistence', 1);
    dk.dispatch({ type: 'run_container', id: 'c1', withVolume: true });
    dk.dispatch({ type: 'write_files', containerId: 'c1' });
    dk.dispatch({ type: 'remove_container', id: 'c1' });
    dk.dispatch({ type: 'run_container', id: 'c2', withVolume: true });
    expect(dk.grade('f04-ch-volume-survives').passed).toBe(true);

    const cl = createSimulationSession(f05Simulator, 'three-tier-cloud', 1);
    expect(cl.getSnapshot().state.estimate.originRps).toBe(200);
    expect(cl.getSnapshot().state.estimate.dbRps).toBe(100);
    cl.dispatch({ type: 'toggle_node', node: 'db' });
    expect(cl.grade('f05-ch-db-outage').passed).toBe(true);

    const lb = createSimulationSession(f06Simulator, 'capacity-conservation', 1);
    lb.dispatch({ type: 'send_requests', count: 10 });
    expect(lb.getSnapshot().state.queuedCount).toBe(2);
    expect(lb.getSnapshot().state.failedTotal).toBe(2);
    lb.dispatch({ type: 'tick_complete' });
    lb.dispatch({ type: 'tick_complete' });
    expect(lb.grade('f06-ch-conservation').passed).toBe(true);

    expect(formatHitRatio(0, 0)).toBe('—');
    const cache = createSimulationSession(f07Simulator, 'lru-eviction', 2);
    for (const k of ['A', 'B', 'A', 'C', 'B']) cache.dispatch({ type: 'get', key: k });
    expect(cache.grade('f07-ch-lru-ratio').passed).toBe(true);
    expect(formatHitRatio(cache.getSnapshot().state.hits, cache.getSnapshot().state.misses)).toBe('20%');

    const ms = createSimulationSession(f08Simulator, 'idempotent-retry', 1);
    ms.dispatch({ type: 'call_order_payment', idempotencyKey: 'k1' });
    expect(ms.grade('f08-ch-idempotency').passed).toBe(true);

    const br = createSimulationSession(f08Simulator, 'circuit-breaker', 2);
    for (let i = 0; i < 5; i += 1) br.dispatch({ type: 'call_order_payment' });
    expect(br.getSnapshot().state.breakerState).toBe('OPEN');
    const callsWhenOpened = br.getSnapshot().state.paymentCallsReached;
    br.dispatch({ type: 'call_order_payment' }); // fast-fail without hitting Payment
    expect(br.getSnapshot().state.paymentCallsReached).toBe(callsWhenOpened);
    expect(br.grade('f08-ch-breaker-open').passed).toBe(true);
    br.dispatch({ type: 'call_catalog' });
    expect(br.getSnapshot().state.spans.at(-1)?.outcome).toBe('ok');
  });
});
