import { useId, useState, type ReactNode } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowRight,
  StepForward,
  Timer,
  Trash2,
  Monitor,
  Router,
  Network,
  Plus,
} from 'lucide-react';
import type { WebJourneyAction, WebJourneyState } from '@pahamin/modules/c01';
import { OSI_LAYERS, type OsiAction, type OsiState } from '@pahamin/modules/c02';
import type { TcpAction, TcpState } from '@pahamin/modules/c03';
import type { DnsAction, DnsState } from '@pahamin/modules/c04';
import type { SubnetAction, SubnetState } from '@pahamin/modules/c05';
import type { TopologyAction, TopologyState } from '@pahamin/modules/c06';
import {
  scrollFocus,
  bindings,
  Choice,
  Diagram,
  Panel,
  Playback,
  Slider,
  Stats,
  type DomainRendererProps,
  type View,
} from './DomainARenderers';
export type { DomainRendererProps };

export function DomainCRenderer(props: DomainRendererProps) {
  const p = bindings(props),
    s = props.state;
  switch (props.moduleId) {
    case 'C01':
      return <Journey {...p} s={s as WebJourneyState} />;
    case 'C02':
      return <Layers {...p} s={s as OsiState} />;
    case 'C03':
      return <Handshake {...p} s={s as TcpState} />;
    case 'C04':
      return <Dns {...p} s={s as DnsState} />;
    case 'C05':
      return <Subnet {...p} s={s as SubnetState} />;
    case 'C06':
      return <Topology {...p} s={s as TopologyState} />;
    default:
      return null;
  }
}
export default DomainCRenderer;

function Pipeline({
  stages,
}: {
  stages: { label: string; body: ReactNode; active: boolean; visited: boolean }[];
}) {
  return (
    <div className="viz-board paper" {...scrollFocus}>
      <ol className="viz-pipeline">
        {stages.map(({ label, body, active, visited }, i) => (
          <li
            key={label}
            aria-current={active ? 'step' : undefined}
            className={active ? 'current' : visited ? 'visited' : ''}
          >
            <small>0{i + 1}</small>
            <strong>{label}</strong>
            {body}
            {i < stages.length - 1 && <ArrowRight />}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Journey({ s, send, t }: View<WebJourneyState, WebJourneyAction>) {
  const statuses = {
    done: t('Selesai', 'Done'),
    skipped: t('Dilewati', 'Skipped'),
    active: t('Aktif', 'Active'),
    pending: t('Menunggu', 'Pending'),
  };
  return (
    <Panel
      tools={
        <>
          <Choice
            label={t('Mode kunjungan', 'Visit mode')}
            value={s.mode}
            options={{
              'first-tls13': t('Pertama', 'First visit') + ' · TLS 1.3',
              'first-tls12': t('Pertama', 'First visit') + ' · TLS 1.2',
              'cached-fresh': t('Cache segar', 'Fresh cache'),
              'cached-etag-304': 'Cache · ETag 304',
            }}
            onChange={(mode) => send({ type: 'set_mode', mode })}
          />
          <Playback {...{ t, send, done: s.done }} />
        </>
      }
      stats={
        <Stats
          items={[
            [t('Tahap', 'Stage'), s.cursor + 1 + ' / ' + s.stages.length],
            [t('RTT setelah DNS', 'Post-DNS RTT'), s.totalRttAfterDns],
            ['HTTP', s.httpStatus],
          ]}
        />
      }
    >
      <Pipeline
        stages={s.stages.map((st, i) => ({
          label: st.id === 'render' ? 'Render' : st.id.toUpperCase(),
          active: i === s.cursor,
          visited: st.status === 'done',
          body: (
            <>
              <small>{st.protocolLabel}</small>
              <code>{st.id === 'dns' ? t('Terpisah', 'Separate') : '+' + st.rttCost + ' RTT'}</code>
              <span
                className={'viz-tag ' + (st.status === 'done' ? 'ok' : st.status === 'skipped' ? 'hot' : '')}
              >
                {statuses[st.status]}
              </span>
            </>
          ),
        }))}
      />
    </Panel>
  );
}

function Layers({ s, t, send }: View<OsiState, OsiAction>) {
  const active = OSI_LAYERS.find((l) => l.number === s.activeLayer)!;
  return (
    <Panel
      tools={
        <>
          <button
            aria-pressed={s.direction === 'encapsulation'}
            onClick={() => send({ type: 'set_direction', direction: 'encapsulation' })}
          >
            <ArrowDown />
            {t('Enkapsulasi', 'Encapsulation')}
          </button>
          <button
            aria-pressed={s.direction === 'decapsulation'}
            onClick={() => send({ type: 'set_direction', direction: 'decapsulation' })}
          >
            <ArrowUp />
            {t('Dekapsulasi', 'Decapsulation')}
          </button>
          <button
            className="primary"
            disabled={s.completedEncap || s.completedDecap}
            onClick={() => send({ type: 'step' })}
          >
            <StepForward />
            {t('Langkah', 'Step')}
          </button>
          <span aria-live="polite" className="viz-tag hot">
            L{s.activeLayer} · {s.currentPdu}
          </span>
        </>
      }
    >
      <div className="scroll" {...scrollFocus}>
        <table className="viz-osi">
          <thead>
            <tr>
              <th>OSI</th>
              <th>PDU</th>
              <th>{t('Bidang utama', 'Key field')}</th>
              <th>≈ TCP/IP</th>
            </tr>
          </thead>
          <tbody>
            {OSI_LAYERS.map((l) => (
              <tr key={l.number} aria-current={l === active ? 'step' : undefined}>
                <th scope="row">
                  L{l.number} · {l.name}
                </th>
                <td>{l.pdu}</td>
                <td>{l.keyField}</td>
                <td>{l.tcpIpApprox}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="viz-board paper" {...scrollFocus}>
        {s.attachedHeaders.reduce<ReactNode>(
          (inside, header) => (
            <div className="viz-wrapper" key={header}>
              <span>{header}</span>
              {inside}
            </div>
          ),
          null,
        )}
      </div>
    </Panel>
  );
}

function Cross({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={14} fill="var(--canvas)" />
      <path stroke="var(--viz-loss)" d="M-8 -8L8 8 M8 -8L-8 8" strokeLinecap="round" strokeWidth={4} />
    </g>
  );
}
function Handshake({ s, t, send }: View<TcpState, TcpAction>) {
  const id = useId(),
    done = s.phase === 'established';
  const client = t('Klien', 'Client'),
    server = t('Server', 'Server');
  const height = 95 + Math.max(s.packets.length, 2) * 73;
  const statuses = {
    dropped: t('Hilang', 'Dropped'),
    delivered: t('Terkirim', 'Delivered'),
    retransmitted: t('Dikirim ulang', 'Retransmitted'),
  };
  return (
    <Panel
      tools={
        <>
          <button className="primary" disabled={done} onClick={() => send({ type: 'step' })}>
            <StepForward />
            {t('Langkah', 'Step')}
          </button>
          <button
            disabled={done || s.phase === 'syn_ack_sent' || !!s.awaitingTimeout}
            aria-pressed={s.dropNextPacket}
            onClick={() => send({ type: 'toggle_drop_next' })}
          >
            {t('Hilangkan paket berikutnya', 'Drop next packet')}
          </button>
          <button disabled={!s.awaitingTimeout} onClick={() => send({ type: 'trigger_timeout' })}>
            <Timer />
            {t('Picu timeout', 'Trigger timeout')}
          </button>
          {s.awaitingTimeout && (
            <span className="viz-tag hot">
              {s.awaitingTimeout} · {statuses.dropped}
            </span>
          )}
        </>
      }
    >
      <div className="row spread" aria-live="polite">
        <span className="viz-tag cool">
          {client} · {s.clientState}
        </span>
        <span className="viz-tag cool">
          {server} · {s.serverState}
        </span>
      </div>
      <Diagram
        height={height}
        label={
          s.packets
            .map((p) =>
              [p.direction, p.flags.join('-'), 'seq', p.seq, 'ack', p.ack ?? '—', statuses[p.status]].join(
                ' ',
              ),
            )
            .join('. ') || client + ' ↔ ' + server
        }
      >
        <defs>
          <marker id={id} markerWidth={8} markerHeight={8} refX={7} refY={4} orient="auto">
            <path d="M0 0L8 4L0 8Z" fill="var(--blue)" />
          </marker>
        </defs>
        {(
          [
            [client, 104, s.clientNextSeq, s.clientAck],
            [server, 536, s.serverNextSeq, s.serverAck],
          ] as const
        ).map(([name, x, seq, ack]) => (
          <g key={name}>
            <text x={x} y={20} fontWeight="bold">
              {name}
            </text>
            <text x={x} y={43}>
              seq={seq} ack={ack ?? '—'}
            </text>
            <path d={`M${x} 53V${height - 12}`} stroke="var(--edge)" strokeWidth={2} strokeDasharray="5 5" />
          </g>
        ))}
        {s.packets.map((p, i) => {
          const fromClient = p.direction === 'C->S',
            lost = p.status === 'dropped',
            retry = p.status === 'retransmitted';
          const start = fromClient ? 104 : 536,
            end = lost ? (fromClient ? 435 : 205) : 640 - start;
          const y = 92 + 73 * i;
          return (
            <g key={p.id}>
              <text className="viz-halo" x={320} y={y - 8} fill={lost ? 'var(--viz-loss)' : 'var(--ink)'}>
                {p.flags.join('-')} · seq={p.seq} ack={p.ack ?? '—'}{' '}
                {retry ? '· ' + statuses.retransmitted : ''}
              </text>
              <circle cx={start} cy={y} r={4} fill="var(--blue)" />
              <path
                d={`M${start} ${y} L${end} ${y + 34}`}
                stroke={lost ? 'var(--viz-loss)' : 'var(--blue)'}
                strokeWidth={2.3}
                markerEnd={lost ? undefined : 'url(#' + id + ')'}
                strokeDasharray={retry ? '7 4' : undefined}
              />
              {lost && <Cross x={end} y={y + 34} />}
            </g>
          );
        })}
      </Diagram>
      <Stats
        items={[
          [client + ' · seq / ack', s.clientNextSeq + ' / ' + (s.clientAck ?? '—')],
          [server + ' · seq / ack', s.serverNextSeq + ' / ' + (s.serverAck ?? '—')],
        ]}
      />
    </Panel>
  );
}

const domains = ['www.kampus.test', 'api.kampus.test', 'tidakada.kampus.test', 'www.mati.test'];
function Dns({ s, send, t }: View<DnsState, DnsAction>) {
  const [domain, set] = useState(domains[0]!);
  const r = s.lastResult,
    entries = Object.values(s.cache);
  const labels = [
    t('Klien', 'Client'),
    t('Cache resolver', 'Resolver cache'),
    'Root',
    'TLD',
    t('Otoritatif', 'Authoritative'),
  ];
  const failed = r?.outcome === 'TIMEOUT' || r?.outcome === 'NXDOMAIN';
  return (
    <Panel
      tools={
        <>
          <form
            className="viz-tools grow"
            onSubmit={(e) => {
              e.preventDefault();
              send({ type: 'query', domain });
            }}
          >
            <label className="grow">
              Domain
              <input required maxLength={80} value={domain} onChange={(e) => set(e.target.value)} />
            </label>
            <button className="primary">{t('Kueri', 'Query')}</button>
          </form>
          {[100, 200].map((seconds) => (
            <button key={seconds} onClick={() => send({ type: 'advance_time', seconds })}>
              <Timer />+{seconds}s
            </button>
          ))}
          <button onClick={() => send({ type: 'clear_cache' })}>
            <Trash2 />
            {t('Bersihkan cache', 'Clear cache')}
          </button>
        </>
      }
    >
      <div className="row compact">
        {domains.map((d) => (
          <button
            key={d}
            className="mono"
            aria-pressed={d === domain}
            onClick={() => {
              set(d);
              send({ type: 'query', domain: d });
            }}
          >
            {d}
          </button>
        ))}
      </div>
      <Pipeline
        stages={labels.map((label, i) => ({
          label,
          active: i === r?.hops.length,
          visited: !!r && i <= r.hops.length,
          body: <small>{i === 0 ? (r?.domain ?? domain) : (r?.hops[i - 1] ?? '—')}</small>,
        }))}
      />
      <div className="row spread" aria-live="polite">
        <strong className="mono">
          {t('Waktu', 'Clock')} · {s.nowSec}s
        </strong>
        {r && (
          <span className={'viz-tag ' + (failed ? 'hot' : 'ok')}>
            {r.atTime}s · {r.outcome} {r.ip}
          </span>
        )}
      </div>
      <div className="scroll" {...scrollFocus}>
        <table>
          <thead>
            <tr>
              <th>Domain</th>
              <th>IP</th>
              <th>TTL</th>
              <th>{t('Sisa TTL', 'Remaining TTL')}</th>
            </tr>
          </thead>
          <tbody>
            {entries.length ? (
              entries.map((v) => {
                const remaining = Math.max(0, v.cachedAt + v.ttl - s.nowSec);
                return (
                  <tr key={v.domain}>
                    <th scope="row">{v.domain}</th>
                    <td>{v.ip}</td>
                    <td>{v.ttl}s</td>
                    <td>
                      {remaining ? (
                        remaining + 's'
                      ) : (
                        <span className="viz-tag hot">0s · {t('Kedaluwarsa', 'Expired')}</span>
                      )}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={4}>{t('Cache kosong', 'Empty cache')}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function Subnet({ s, t, send }: View<SubnetState, SubnetAction>) {
  const c = s.calc;
  const update = (prefix: number) => send({ type: 'set_cidr', ip: c.ip, prefix });
  const network = t('Jaringan', 'Network');
  const messages = {
    standard: '',
    'default-route-0': t(
      '/0 mencakup semua tujuan IPv4. Simulator menampilkannya sebagai rute bawaan.',
      '/0 covers all IPv4 destinations. The simulator treats it as the default route.',
    ),
    'point-to-point-31': t(
      'RFC 3021 · /31 menyediakan dua alamat untuk sambungan titik ke titik tanpa alamat broadcast.',
      'RFC 3021 · /31 gives both addresses to the point-to-point link, with no broadcast address.',
    ),
    'host-route-32': t(
      '/32 adalah rute untuk satu host, tanpa alamat broadcast.',
      '/32 is a single-host route with no broadcast address.',
    ),
  };
  return (
    <Panel
      tools={
        <>
          <form
            className="viz-tools"
            onSubmit={(e) => {
              e.preventDefault();
              send({
                type: 'set_cidr',
                ip: String(new FormData(e.currentTarget).get('ip')).trim(),
                prefix: c.prefix,
              });
            }}
          >
            <label>
              IPv4
              <input key={c.ip} defaultValue={c.ip} name="ip" maxLength={15} required />
            </label>
            <button className="primary">{t('Terapkan', 'Apply')}</button>
          </form>
          <Slider label={t('Panjang prefiks', 'Prefix length')} value={c.prefix} max={32} update={update} />
          <div className="row compact">
            {[0, 24, 31, 32].map((n) => (
              <button key={n} aria-pressed={c.prefix === n} onClick={() => update(n)}>
                /{n}
              </button>
            ))}
          </div>
        </>
      }
    >
      <div className="row spread">
        <strong className="mono">
          {c.ip}/{c.prefix}
        </strong>
        <div className="row">
          <span className="viz-tag cool">
            {network} · {c.prefix} bit
          </span>
          <span className="viz-tag hot">Host · {32 - c.prefix} bit</span>
        </div>
      </div>
      <div className="viz-board paper">
        <span className="sr">
          {c.binaryIp} /{c.prefix}
        </span>
        <div className="viz-octets" aria-hidden="true">
          {c.binaryIp.split('.').map((octet, i) => (
            <div key={i}>
              <strong>{c.ip.split('.')[i]}</strong>
              <div>
                {[...octet].map((bit, j) => (
                  <span key={j} className={i * 8 + j < c.prefix ? 'net' : 'host'}>
                    {bit}
                  </span>
                ))}
              </div>
              <small>
                {8 * i + 1}–{8 * i + 8}
              </small>
            </div>
          ))}
        </div>
      </div>
      {c.specialCase !== 'standard' && (
        <div className="viz-note" aria-live="polite">
          {messages[c.specialCase]}
        </div>
      )}
      <Stats
        items={[
          [network, c.network],
          ['Broadcast', c.broadcast],
          ['Netmask', c.mask],
          [t('Host pertama', 'First host'), c.firstHost],
          [t('Host terakhir', 'Last host'), c.lastHost],
          [t('Host tersedia', 'Usable hosts'), c.usableHosts],
        ]}
      />
    </Panel>
  );
}

const devices = ['Host A', 'Switch A', 'R1', 'R2', 'Switch B', 'Host B'];
function Topology({ s, send, t }: View<TopologyState, TopologyAction>) {
  const trace = s.lastTrace;
  const forward = t('Jalur pergi', 'Forward path'),
    back = t('Jalur balik', 'Return path');
  const x = (i: number) => 66 + i * 134;
  const summary = trace
    ? forward + ' · ' + trace.forwardPath.join(' → ') + '. ' + back + ' · ' + trace.returnPath.join(' → ')
    : devices.join(' — ');
  return (
    <Panel
      tools={
        <>
          <button className="primary" onClick={() => send({ type: 'ping_a_to_b' })}>
            Ping A → B
          </button>
          <span className="blue">{forward} →</span>
          <span className="pass">← {back}</span>
          {trace && (
            <span className={'viz-tag ' + (trace.delivered ? 'ok' : 'hot')} aria-live="polite">
              {t('Ping terakhir', 'Last ping')} ·{' '}
              {trace.delivered ? t('Terkirim', 'Delivered') : 'DROP · ' + trace.dropAt}
            </span>
          )}
        </>
      }
    >
      <Diagram width={802} height={192} minWidth={620} label={summary}>
        <path d="M66 81H736" stroke="var(--line)" strokeWidth={3} />
        {[trace?.forwardPath, trace?.returnPath].map((path, index) =>
          path?.slice(1).map((_, j) => {
            const a = x(index ? 5 - j : j),
              b = x(index ? 4 - j : j + 1),
              y = index ? 98 : 64,
              dir = index ? -1 : 1;
            const color = index ? 'var(--green)' : 'var(--blue)';
            return (
              <g key={j}>
                <path
                  d={`M${a} ${y}H${b}`}
                  stroke={color}
                  strokeWidth={3}
                  strokeDasharray={index ? '6 3' : undefined}
                />
                <path d={`M${b - dir * 33} ${y}l${-dir * 11} -7v14Z`} fill={color} />
              </g>
            );
          }),
        )}
        {devices.map((name, i) => {
          const Icon = name.startsWith('Host') ? Monitor : name.startsWith('Switch') ? Network : Router;
          const drop = trace?.dropAt === name;
          const reached = trace?.forwardPath.some((h) => h.startsWith(name));
          return (
            <g key={name} transform={'translate(' + x(i) + ' 81)'}>
              <rect
                x={-30}
                y={-30}
                width={60}
                height={60}
                rx={Icon === Router ? 30 : 7}
                strokeWidth={2.5}
                fill="var(--canvas)"
                stroke={drop ? 'var(--viz-loss)' : reached ? 'var(--blue)' : 'var(--edge)'}
              />
              <Icon
                x={-16}
                y={-16}
                size={32}
                style={{ width: 32, height: 32, color: reached ? 'var(--blue)' : 'var(--ink)' }}
              />
              <text y={53} fontWeight="bold">
                {name}
              </text>
              {drop && <Cross x={22} y={-25} />}
              {(i === 0 || i === 5) && <text y={76}>{i === 0 ? s.hostA.ip : s.hostB.ip}</text>}
            </g>
          );
        })}
        <text x={401} y={19}>
          192.0.2.0/30
        </text>
      </Diagram>
      <div className="viz-pair">
        {(['R1', 'R2'] as const).map((router) => {
          const first = router === 'R1',
            routes = first ? s.r1Routes : s.r2Routes;
          const subnet = (first ? s.hostB : s.hostA).subnet;
          const [destination, prefix] = subnet.split('/');
          const nextHop = first ? '192.0.2.2' : '192.0.2.1';
          return (
            <section key={router} className="viz-box">
              <h3>
                {router} · {t('Tabel rute', 'Routing table')}
              </h3>
              <div className="scroll" {...scrollFocus}>
                <table aria-label={router}>
                  <thead>
                    <tr>
                      <th>{t('Tujuan', 'Destination')}</th>
                      <th>Next hop</th>
                      <th>{t('Aksi', 'Action')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {routes.map((r) => (
                      <tr key={r.destination + '/' + r.prefix}>
                        <th scope="row">
                          {r.destination}/{r.prefix}
                        </th>
                        <td>{r.nextHop}</td>
                        <td>
                          <button
                            aria-label={
                              t('Hapus rute', 'Remove route') +
                              ' ' +
                              router +
                              ' ' +
                              r.destination +
                              '/' +
                              r.prefix
                            }
                            onClick={() =>
                              send({
                                type: 'remove_route',
                                router,
                                destination: r.destination,
                                prefix: r.prefix,
                              })
                            }
                          >
                            <Trash2 />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button
                onClick={() =>
                  send({
                    type: 'add_route',
                    router,
                    destination: destination!,
                    prefix: Number(prefix),
                    nextHop,
                  })
                }
              >
                <Plus />
                {t('Rute statis', 'Static route')} · {subnet} → {nextHop}
              </button>
              <form
                className="viz-tools"
                onSubmit={(e) => {
                  e.preventDefault();
                  const data = new FormData(e.currentTarget);
                  send({
                    type: 'add_route',
                    router,
                    destination: String(data.get('destination')).trim(),
                    prefix: Number(data.get('prefix')),
                    nextHop: String(data.get('nextHop')).trim(),
                  });
                }}
              >
                <label className="grow">
                  {t('Tujuan', 'Destination')}
                  <input required name="destination" defaultValue={destination} maxLength={15} />
                </label>
                <label>
                  {t('Prefiks', 'Prefix')}
                  <input type="number" min={0} max={32} name="prefix" defaultValue={prefix} required />
                </label>
                <label className="grow">
                  Next hop
                  <input name="nextHop" defaultValue={nextHop} maxLength={15} required />
                </label>
                <button className="primary">
                  <Plus />
                  {t('Tambah rute', 'Add route')} · {router}
                </button>
              </form>
            </section>
          );
        })}
      </div>
    </Panel>
  );
}
