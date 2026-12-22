import { useState } from 'react';
import {
  ArrowRight,
  Box,
  CheckCircle2,
  Circle,
  CircleX,
  Clock,
  Database,
  HardDrive,
  Layers,
  Network,
  Play,
  Send,
  Server,
  SkipForward,
  TriangleAlert,
} from 'lucide-react';
import type { ApiPlayState, ApiPlayAction, HttpMethod } from '@pahamin/modules/f02';
import type { CicdState, CicdAction, StageStatus } from '@pahamin/modules/f03';
import type { DockerState, DockerAction } from '@pahamin/modules/f04';
import type { CloudState, CloudAction, CloudNodeId } from '@pahamin/modules/f05';
import type { LbState, LbAction } from '@pahamin/modules/f06';
import type { CacheState, CacheAction } from '@pahamin/modules/f07';
import type { MicroState, MicroAction } from '@pahamin/modules/f08';
import {
  type DomainRendererProps,
  type ViewProps,
  translate,
  Panel,
  Stats,
  Badge,
  Table,
  Pick,
  Percent,
  Meter,
  grid,
  field,
  accent,
  change,
  ok,
  danger,
  muted,
  paper,
  surface,
  tint,
} from './DomainDRenderers';
const scrollFocus = { tabIndex: 0 };
export type { DomainRendererProps };

function Api({ s, send, t }: ViewProps<ApiPlayState, ApiPlayAction>) {
  const base = '/api/mahasiswa';
  const [method, setMethod] = useState<HttpMethod>('GET');
  const [path, setPath] = useState(base + '/1');
  const [contentType, setType] = useState('application/json');
  const [json, setJson] = useState(JSON.stringify({ nama: 'Budi', prodi: 'SI', angkatan: 2025 }, null, 2));
  const [invalid, setInvalid] = useState(false);
  const withBody = method !== 'GET' && method !== 'DELETE';
  function request() {
    let body: Record<string, unknown> | null = null;
    if (withBody && json.trim()) {
      try {
        const parsed: unknown = JSON.parse(json);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          setInvalid(true);
          return;
        }
        body = parsed as Record<string, unknown>;
      } catch {
        setInvalid(true);
        return;
      }
    }
    setInvalid(false);
    send({ type: 'request', method, path, contentType, body });
  }
  const last = s.lastExchange;
  return (
    <>
      <div style={grid(20)}>
        <Panel title={t('Permintaan HTTP', 'HTTP request')}>
          <div className="row">
            <Pick
              label={t('Metode', 'Method')}
              value={method}
              options={['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as const}
              onPick={setMethod}
            />
            <Pick
              label={t('Kondisi layanan', 'Service health')}
              value={s.serviceMode}
              options={['healthy', 'down_503', 'bug_500'] as const}
              names={{
                healthy: t('Sehat', 'Healthy'),
                down_503: t('Tidak tersedia · 503', 'Down · 503'),
                bug_500: t('Galat · 500', 'Bug · 500'),
              }}
              onPick={(mode) => send({ type: 'set_service_mode', mode })}
            />
          </div>
          <label style={field}>
            {t('Jalur', 'Path')}
            <input className="mono" value={path} maxLength={500} onChange={(e) => setPath(e.target.value)} />
          </label>
          <div className="row compact">
            {[base, base + '/1', base + '/999'].map((p) => (
              <button key={p} aria-pressed={path === p} onClick={() => setPath(p)}>
                {p}
              </button>
            ))}
          </div>
          <Pick
            label="Content-Type"
            options={['application/json', 'application/merge-patch+json', 'text/plain']}
            value={contentType}
            onPick={setType}
          />
          <label style={field}>
            {t('Isi JSON', 'JSON body')}
            <textarea
              rows={5}
              spellCheck={false}
              value={json}
              maxLength={500}
              aria-invalid={withBody && invalid}
              onChange={(e) => {
                setJson(e.target.value);
                setInvalid(false);
              }}
            />
          </label>
          {!withBody && (
            <small>
              {t('Isi tidak dikirim untuk', 'Body omitted for')} {method}.
            </small>
          )}
          {invalid && withBody && (
            <div className="phase error" role="alert">
              {t('Masukkan objek JSON yang valid.', 'Enter a valid JSON object.')}
            </div>
          )}
          <button className="primary" onClick={request}>
            <Send />
            {t('Kirim permintaan', 'Send request')}
          </button>
        </Panel>
        <div className="stack">
          <Panel
            title={t('Respons', 'Response')}
            extra={
              last && (
                <Badge color={last.status < 300 ? ok : danger}>
                  {Math.floor(last.status / 100)}xx · {last.status} {last.statusText}
                </Badge>
              )
            }
          >
            {last ? (
              <>
                <code>
                  {last.method} {last.path}
                </code>
                <b>Headers</b>
                <pre>
                  {Object.entries(last.headers)
                    .map(([k, v]) => k + ': ' + v)
                    .join('\n')}
                </pre>
                <b>JSON</b>
                <pre className="log">
                  {last.status === 204 ? '—' : JSON.stringify(last.responseBody, null, 2)}
                </pre>
              </>
            ) : (
              <small>
                {t('Kirim permintaan untuk melihat respons.', 'Send a request to see the response.')}
              </small>
            )}
          </Panel>
          <Panel
            title={
              <>
                <Database />
                mahasiswa
              </>
            }
            extra={<Badge>{Object.keys(s.records).length}</Badge>}
          >
            <Table
              name="mahasiswa"
              headers={['id', 'nama', 'prodi', 'angkatan']}
              rows={Object.values(s.records).map((v) => [v.id, v.nama, v.prodi ?? '—', v.angkatan ?? '—'])}
            />
          </Panel>
        </div>
      </div>
    </>
  );
}

function Pipeline({ s, send, t }: ViewProps<CicdState, CicdAction>) {
  const run = s.runs.at(-1);
  const stages = ['trigger', 'lint', 'test', 'build', 'artifact', 'approval', 'deploy'] as const;
  const names: Record<StageStatus, string> = {
    pending: t('Siaga', 'Pending'),
    passed: t('Lulus', 'Passed'),
    failed: t('Gagal', 'Failed'),
    skipped: t('Dilewati', 'Skipped'),
    waiting_approval: t('Menunggu', 'Waiting'),
    rejected: t('Ditolak', 'Rejected'),
  };
  const history = t('Riwayat pipeline', 'Run history');
  return (
    <>
      <Stats
        items={[
          [t('Versi produksi', 'Production version'), s.productionVersion, ok],
          [t('Digest artefak', 'Artifact digest'), s.productionDigest],
        ]}
      />
      <Panel
        title="CI/CD"
        extra={<Badge>{run ? '#' + run.runId : t('Belum dijalankan', 'Awaiting run')}</Badge>}
      >
        <div className="scroll" {...scrollFocus}>
          <ol style={{ display: 'flex', listStyle: 'none', margin: 0, padding: 0, minWidth: '43rem' }}>
            {stages.map((stage, i) => {
              const state = run?.stages[stage] ?? 'pending';
              const Icon = {
                pending: Circle,
                passed: CheckCircle2,
                failed: CircleX,
                skipped: SkipForward,
                waiting_approval: Clock,
                rejected: CircleX,
              }[state];
              const color =
                state === 'passed' ? ok : state === 'rejected' || state === 'failed' ? danger : muted;
              return (
                <li key={stage} style={{ flex: 1, textAlign: 'center', position: 'relative', color }}>
                  {i > 0 && (
                    <span
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        top: '1.1rem',
                        width: '50%',
                        left: '-25%',
                        height: 2,
                        background: color,
                      }}
                    />
                  )}
                  <div style={{ fontSize: '1.4rem' }}>
                    <Icon />
                  </div>
                  <b>{stage}</b>
                  <div style={{ fontSize: '.78rem' }}>{names[state]}</div>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="row compact">
          <button className="primary" onClick={() => send({ type: 'run_pipeline' })}>
            <Play />
            {t('Jalankan pipeline', 'Run pipeline')}
          </button>
          <button disabled={s.testsWillPass} onClick={() => send({ type: 'fix_tests' })}>
            {t('Perbaiki tes', 'Fix tests')}
          </button>
          <button
            aria-pressed={s.approvalGranted}
            onClick={() => send({ type: 'set_approval', granted: !s.approvalGranted })}
          >
            {t('Ubah persetujuan', 'Toggle approval')} ·{' '}
            {s.approvalGranted ? t('Ya', 'Yes') : t('Tidak', 'No')}
          </button>
          <button
            disabled={s.productionVersion === 'v1'}
            onClick={() => send({ type: 'rollback', targetVersion: 'v1' })}
          >
            {t('Kembali ke v1', 'Rollback to v1')}
          </button>
        </div>
      </Panel>
      <Panel title={history}>
        <Table
          name={history}
          headers={['#', 'Commit', 'Test', 'Digest', t('Persetujuan', 'Approval'), 'Deploy']}
          rows={s.runs
            .toReversed()
            .map((r) => [
              r.runId,
              r.commitLabel,
              names[r.stages.test],
              r.artifactDigest ?? '—',
              names[r.stages.approval],
              names[r.stages.deploy],
            ])}
        />
      </Panel>
    </>
  );
}

function Docker({ s, send, t }: ViewProps<DockerState, DockerAction>) {
  function files(list: Record<string, string>) {
    return Object.keys(list).length ? (
      Object.entries(list).map(([path, data]) => (
        <div key={path}>
          <code>{path}</code>
          <br />
          <small>{data}</small>
        </div>
      ))
    ) : (
      <small>{t('Belum ada berkas', 'No files yet')}</small>
    );
  }
  return (
    <div style={grid(20)}>
      <Panel
        title={
          <>
            <Layers />
            Dockerfile
          </>
        }
        extra={<Badge>{s.imageId}</Badge>}
      >
        <div className="stack" style={{ gap: '.25rem' }}>
          {s.layers.map((l, i) => (
            <div
              key={i}
              className="row spread"
              style={{
                background: l.cached ? tint(ok) : tint(change),
                borderLeft: '4px solid ' + (l.cached ? ok : change),
                padding: '.55rem',
              }}
            >
              <div>
                <code>{l.instruction}</code>
                <br />
                <small>
                  {l.digest} · {l.createsFsLayer ? t('Sistem berkas', 'Filesystem') : 'Metadata'}
                </small>
              </div>
              <Badge color={l.cached ? ok : danger}>
                {l.cached ? t('Tersimpan', 'Cached') : t('Dibangun ulang', 'Rebuilt')}
              </Badge>
            </div>
          ))}
        </div>
        <div className="row compact">
          {(['server.js', 'package.json'] as const).map((changedFile) => (
            <button key={changedFile} onClick={() => send({ type: 'rebuild_image', changedFile })}>
              {t('Bangun ulang', 'Rebuild')} ({changedFile})
            </button>
          ))}
        </div>
      </Panel>
      <div className="stack">
        <Panel
          title={
            <>
              <Box />
              {t('Kontainer', 'Containers')}
            </>
          }
        >
          {['c1', 'c2'].map((id) => {
            const c = s.containers[id];
            return (
              <fieldset key={id} className="stack" style={{ margin: 0 }}>
                <legend>
                  <b>{id}</b>{' '}
                  {c && (
                    <Badge color={c.running ? ok : muted}>
                      {c.running ? t('Berjalan', 'Running') : t('Berhenti', 'Stopped')}
                    </Badge>
                  )}
                </legend>
                {c ? (
                  <>
                    <small>
                      {c.imageId} · {c.volumeName ?? t('Tanpa volume', 'No volume')}
                    </small>
                    <b>{t('Lapisan tulis', 'Writable layer')}</b>
                    {files(c.writableLayerFiles)}
                    <div className="row compact">
                      <button
                        disabled={!c.running}
                        onClick={() => send({ type: 'write_files', containerId: id })}
                      >
                        {t('Tulis berkas', 'Write files')}
                      </button>
                      <button
                        onClick={() => send({ type: c.running ? 'stop_container' : 'start_container', id })}
                      >
                        {c.running ? t('Hentikan', 'Stop') : t('Mulai', 'Start')}
                      </button>
                      <button onClick={() => send({ type: 'remove_container', id })}>
                        {t('Hapus', 'Remove')}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="row compact">
                    {[true, false].map((withVolume) => (
                      <button
                        key={String(withVolume)}
                        onClick={() => send({ type: 'run_container', id, withVolume })}
                      >
                        {t('Jalankan', 'Run')} {id}{' '}
                        {withVolume ? t('dengan volume', 'with volume') : t('tanpa volume', 'without volume')}
                      </button>
                    ))}
                  </div>
                )}
              </fieldset>
            );
          })}
        </Panel>
        <Panel
          title={
            <>
              <HardDrive />
              {t('Volume bernama', 'Named volume')} · datavol
            </>
          }
        >
          {files(s.volumes.datavol ?? {})}
        </Panel>
      </div>
    </div>
  );
}

function Cloud({ s, send, t }: ViewProps<CloudState, CloudAction>) {
  const e = s.estimate;
  const nodes: [CloudNodeId, string, number, number][] = [
    ['cdn', 'CDN', 1, 2],
    ['lb', 'LB', 2, 2],
    ['app', 'App', 3, 2],
    ['cache', 'Cache', 4, 1],
    ['db', 'DB', 4, 2],
    ['storage', 'Storage', 4, 3],
  ];
  const health = {
    ok: t('Normal', 'OK'),
    degraded: t('Menurun', 'Degraded'),
    down: t('Mati', 'Down'),
    stale_cache_only: t('Hanya cache usang', 'Stale cache only'),
  };
  return (
    <Panel
      title={
        <>
          <Network />
          {t('Topologi layanan', 'Service topology')}
        </>
      }
    >
      <div className="scroll" {...scrollFocus}>
        <div
          className="paper"
          style={{
            position: 'relative',
            display: 'grid',
            gridTemplateColumns: 'repeat(4,1fr)',
            gridTemplateRows: 'repeat(3,1fr)',
            minWidth: '34rem',
            gap: '.35rem 1.5rem',
            padding: '.25rem',
          }}
        >
          <svg
            viewBox="0 0 400 300"
            preserveAspectRatio="none"
            aria-hidden="true"
            style={{ position: 'absolute', width: '100%', height: '100%' }}
          >
            <path
              d="M50 150H350 M250 150L350 50 M250 150L350 250"
              fill="none"
              stroke={accent}
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {nodes.map(([node, label, col, row]) => {
            const up = s.nodeHealth[node],
              impacted = e.impactedNodes.includes(node);
            const color = impacted ? danger : ok;
            return (
              <button
                key={node}
                aria-pressed={up}
                onClick={() => send({ type: 'toggle_node', node })}
                style={{
                  gridColumn: col,
                  gridRow: row,
                  position: 'relative',
                  display: 'grid',
                  gap: '.15rem',
                  background: impacted ? tint(change) : paper,
                  borderColor: color,
                  color,
                }}
              >
                <span>
                  {impacted ? <TriangleAlert /> : <CheckCircle2 />} {label}
                </span>
                <span style={{ fontSize: '.8rem' }}>{up ? t('Sehat', 'Healthy') : health.down}</span>
                {up && impacted && <span>{t('Terdampak', 'Impacted')}</span>}
              </button>
            );
          })}
        </div>
      </div>
      <div style={grid(12)}>
        <Percent
          label={t('Rasio hit CDN', 'CDN hit ratio')}
          value={Math.round(s.cdnHitRatio * 100)}
          update={(n) =>
            send({ type: 'set_ratios', cdnHitRatio: n / 100, appCacheHitRatio: s.appCacheHitRatio })
          }
        />
        <Percent
          label={t('Rasio hit cache aplikasi', 'App cache hit ratio')}
          value={Math.round(s.appCacheHitRatio * 100)}
          update={(n) => send({ type: 'set_ratios', cdnHitRatio: s.cdnHitRatio, appCacheHitRatio: n / 100 })}
        />
      </div>
      <div className="phase">
        {t('Estimasi dari asumsi (bukan telemetri nyata)', 'Estimated from assumptions (not live telemetry)')}
      </div>
      <Stats
        items={[
          [t('RPS masuk', 'Incoming RPS'), e.incomingRps],
          ['Origin RPS', e.originRps],
          ['DB RPS', e.dbRps],
        ]}
      />
      <div className="row">
        {(
          [
            [t('Statis', 'Static'), e.staticServing],
            [t('Baca', 'Reads'), e.readServing],
            [t('Tulis', 'Writes'), e.writeServing],
          ] as const
        ).map(([label, status]) => (
          <Badge key={label} color={status === 'ok' ? ok : danger}>
            {label} · {health[status]}
          </Badge>
        ))}
      </div>
    </Panel>
  );
}

function Balancer({ s, send, t }: ViewProps<LbState, LbAction>) {
  const active = s.servers.reduce((total, server) => total + server.active, 0);
  const done = s.completedTotal,
    queued = s.queuedCount,
    failed = s.failedTotal;
  const conserved = s.incomingTotal === done + active + queued + failed;
  return (
    <>
      <div className="row">
        <Pick
          label={t('Strategi', 'Strategy')}
          value={s.strategy}
          options={['round-robin', 'weighted-smooth', 'least-connections'] as const}
          onPick={(strategy) => send({ type: 'set_strategy', strategy })}
        />
        <Badge>Tick {s.tick}</Badge>
      </div>
      <div style={grid(12)}>
        {s.servers.map((v) => (
          <Panel
            key={v.id}
            title={
              <>
                <Server />
                {v.id}
              </>
            }
          >
            <button
              aria-pressed={v.healthy}
              style={{ color: v.healthy ? ok : danger }}
              onClick={() => send({ type: 'toggle_health', serverId: v.id })}
            >
              {v.healthy ? <CheckCircle2 /> : <CircleX />}
              {v.healthy ? t('Sehat', 'Healthy') : t('Tidak sehat', 'Unhealthy')} · {v.id}
            </button>
            <div className="row spread">
              {t('Aktif', 'Active')}{' '}
              <code>
                {v.active} / {v.capacity}
              </code>
            </div>
            <Meter value={v.active} max={v.capacity} color={v.active === v.capacity ? change : accent} />
            <small>
              {t('Bobot', 'Weight')} {v.weight} · {t('Diterima', 'Assigned')} {v.served}
            </small>
          </Panel>
        ))}
      </div>
      <Panel
        title={t('Konservasi permintaan', 'Request conservation')}
        extra={
          <Badge color={conserved ? ok : danger}>
            {conserved ? t('Seimbang', 'Balanced') : t('Tidak seimbang', 'Mismatch')}
          </Badge>
        }
      >
        <output
          style={{ background: surface, padding: '.7rem', textAlign: 'center', fontFamily: 'var(--mono)' }}
        >
          {t('Masuk = Selesai + Aktif + Antrean + Gagal', 'In = Done + Active + Queued + Failed')}
          <br />
          <strong style={{ fontSize: '1.2rem' }}>
            {s.incomingTotal} = {done} + {active} + {queued} + {failed}
          </strong>
        </output>
        <div className="row compact">
          {[1, 6, 10].map((count) => (
            <button key={count} onClick={() => send({ type: 'send_requests', count })}>
              {t('Kirim', 'Send')} +{count} {t('permintaan', 'requests')}
            </button>
          ))}
          <button className="primary" onClick={() => send({ type: 'tick_complete' })}>
            {t('Selesaikan tick', 'Tick complete')}
          </button>
        </div>
        <div>
          <small>
            {t('Antrean', 'Queue')} {queued} / {s.maxQueue}
          </small>{' '}
          <code>{s.routingLog.slice(-12).join(' → ')}</code>
        </div>
      </Panel>
    </>
  );
}

function Cache({ s, send, t }: ViewProps<CacheState, CacheAction>) {
  const [key, choose] = useState(Object.keys(s.originStore)[0] ?? 'harga');
  const [draft, edit] = useState('');
  const requests = s.hits + s.misses;
  const outcomes = {
    hit: 'HIT',
    hit_stale: 'HIT · STALE',
    miss: 'MISS',
    invalidated: t('Dihapus', 'Invalidated'),
    origin_updated: t('Asal diperbarui', 'Origin updated'),
    idle: t('Siaga', 'Idle'),
  };
  const origin = t('Penyimpanan asal', 'Origin store');
  const keys = ['harga', 'stok', 'A', 'B', 'C'];
  return (
    <>
      <Stats
        items={[
          [t('Rasio hit', 'Hit ratio'), requests ? Math.round((100 * s.hits) / requests) + '%' : '—'],
          ['Hit / Miss', s.hits + ' / ' + s.misses],
          [t('Penggusuran', 'Evictions'), s.evictions],
          [t('Waktu', 'Time'), s.nowSec + ' s'],
        ]}
      />
      <div style={grid(18)}>
        <Panel
          title={
            <>
              <Database />
              {origin}
            </>
          }
        >
          <Table
            name={origin}
            headers={[t('Kunci', 'Key'), t('Nilai', 'Value')]}
            rows={Object.entries(s.originStore).map(([k, value]) => [k, value])}
          />
          {s.originStore[key] === undefined && (
            <small>
              {t(
                'Kunci ini belum ada di asal. GET akan memakai nilai bawaan.',
                'This key is absent at the origin. GET will use the default value.',
              )}
            </small>
          )}
          <label style={field}>
            {t('Nilai baru untuk', 'New value for')} {key}
            <input
              value={draft}
              maxLength={64}
              placeholder={s.originStore[key] ?? 'val-' + key}
              onChange={(e) => edit(e.target.value)}
            />
          </label>
          <button
            disabled={!draft.trim()}
            onClick={() => {
              send({ type: 'update_origin', key, value: draft });
              edit('');
            }}
          >
            {t('Perbarui asal', 'Update origin')}
          </button>
        </Panel>
        <Panel
          title="LRU → MRU"
          extra={
            <Badge>
              {s.entries.length} / {s.capacity}
            </Badge>
          }
        >
          {s.entries.length ? (
            <Table
              name="LRU Cache"
              headers={[t('Kunci', 'Key'), t('Nilai', 'Value'), t('Usia / TTL', 'Age / TTL')]}
              rows={s.entries.map((e) => {
                const age = s.nowSec - e.storedAt;
                const stale = s.originStore[e.key] !== e.value;
                return [
                  e.key,
                  e.value,
                  <div key={e.key} className="stack">
                    {age} / {e.ttl} s<Meter value={age} max={e.ttl} color={age >= e.ttl ? change : accent} />
                    {age >= e.ttl ? (
                      <Badge color={danger}>{t('Kedaluwarsa', 'Expired')}</Badge>
                    ) : (
                      stale && <Badge color={danger}>STALE</Badge>
                    )}
                  </div>,
                ];
              })}
            />
          ) : (
            <small>
              {t('Cache kosong. Gunakan GET untuk mengisi.', 'Cache empty. Use GET to load an entry.')}
            </small>
          )}
          <div className="row">
            <label style={field}>
              {t('Kapasitas', 'Capacity')}
              <select
                value={s.capacity}
                onChange={(e) =>
                  send({ type: 'configure', capacity: Number(e.target.value), defaultTtl: s.defaultTtl })
                }
              >
                {Array.from({ length: 10 }, (_, i) => (
                  <option key={i}>{i + 1}</option>
                ))}
              </select>
            </label>
            <label style={field}>
              TTL (s)
              <input
                type="number"
                min="0"
                defaultValue={s.defaultTtl}
                key={s.defaultTtl}
                onBlur={(e) => {
                  const value = e.currentTarget.valueAsNumber;
                  if (e.currentTarget.validity.valid && Number.isFinite(value) && value !== s.defaultTtl)
                    send({ type: 'configure', capacity: s.capacity, defaultTtl: value });
                  else e.currentTarget.value = String(s.defaultTtl);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') e.currentTarget.blur();
                }}
              />
            </label>
          </div>
          <small>{t('TTL berlaku untuk entri baru.', 'TTL applies to new entries.')}</small>
        </Panel>
      </div>
      <Panel
        title={t('Kunci aktif', 'Active key') + ' · ' + key}
        extra={
          <Badge color={s.lastOutcome === 'hit_stale' ? danger : accent}>
            {outcomes[s.lastOutcome]}{' '}
            {['hit', 'hit_stale', 'miss'].includes(s.lastOutcome) ? s.lastValue : ''}
          </Badge>
        }
      >
        <div className="row compact">
          {keys.map((k) => (
            <button
              key={k}
              aria-pressed={key === k}
              onClick={() => {
                choose(k);
                edit('');
              }}
            >
              {k}
            </button>
          ))}
        </div>
        <div className="row compact">
          <button className="primary" onClick={() => send({ type: 'get', key })}>
            GET {key}
          </button>
          <button onClick={() => send({ type: 'invalidate', key })}>{t('Invalidasi', 'Invalidate')}</button>
          {[10, 60].map((seconds) => (
            <button key={seconds} onClick={() => send({ type: 'advance_time', seconds })}>
              {t('Majukan waktu', 'Advance time')} +{seconds}s
            </button>
          ))}
        </div>
      </Panel>
    </>
  );
}

function Micro({ s, send, t }: ViewProps<MicroState, MicroAction>) {
  const payment = s.spans.findLast((v) => v.service === 'Payment');
  const catalog = s.spans.findLast((v) => v.service === 'Catalog');
  const status = {
    ok: 'OK',
    timeout: t('Waktu habis', 'Timeout'),
    error_503: '503',
    fast_fail_open: t('Ditolak', 'Fast fail'),
    fallback_degraded: t('Cadangan terbatas', 'Degraded fallback'),
  };
  const breaker = s.breakerState === 'CLOSED' ? ok : danger;
  const trace = t('Jejak layanan', 'Service trace');
  return (
    <>
      <Panel title={trace} extra={<Badge color={breaker}>Circuit breaker · {s.breakerState}</Badge>}>
        <div style={grid(16)}>
          <div className="box stack" style={{ background: tint(breaker), borderColor: breaker }}>
            <div className="row">
              <b>Order</b>
              <ArrowRight />
              <b>Payment</b>
            </div>
            <div className="row">
              <Badge color={payment && payment.outcome !== 'ok' ? danger : ok}>
                {payment ? status[payment.outcome] : '—'}
              </Badge>
              <small>
                {t('Percobaan', 'Attempts')} · {payment?.attempts ?? 0}
              </small>
            </div>
            <small>
              {t('Kegagalan beruntun', 'Consecutive failures')} · {s.consecutiveFailures} /{' '}
              {s.breakerThreshold}
            </small>
            <Meter value={s.consecutiveFailures} max={s.breakerThreshold} color={breaker} />
            <button className="primary" onClick={() => send({ type: 'call_order_payment' })}>
              {t('Panggil Payment', 'Call Payment')}
            </button>
          </div>
          <div className="box stack" style={{ background: surface }}>
            <b>Catalog</b>
            <small>{t('Layanan independen', 'Independent service')}</small>
            <div>
              <Badge color={ok}>{catalog ? '200 OK' : '—'}</Badge>
            </div>
            <button onClick={() => send({ type: 'call_catalog' })}>
              {t('Panggil Catalog', 'Call Catalog')}
            </button>
          </div>
        </div>
        <div className="row">
          <Pick
            label={t('Mode pembayaran', 'Payment mode')}
            options={['healthy', 'timeout_after_charge', 'down_503'] as const}
            names={{
              healthy: t('Sehat', 'Healthy'),
              timeout_after_charge: t('Timeout setelah penagihan', 'Timeout after charge'),
              down_503: t('Tidak tersedia · 503', 'Down · 503'),
            }}
            value={s.paymentMode}
            onPick={(mode) => send({ type: 'set_payment_mode', mode })}
          />
          <label>
            <input
              type="checkbox"
              checked={s.useIdempotencyKey}
              onChange={(e) => send({ type: 'set_idempotency', enabled: e.target.checked })}
            />
            {t('Kunci idempotensi', 'Idempotency key')}
          </label>
          <button onClick={() => send({ type: 'advance_time', seconds: 30 })}>
            <Clock />
            {t('Majukan', 'Advance')} +30s
          </button>
        </div>
        <small>
          t = {s.nowSec}s · {t('Panggilan yang mencapai Payment', 'Calls reaching Payment')} ={' '}
          {s.paymentCallsReached}
        </small>
        <Stats
          items={[
            [t('Sukses normal', 'Normal success'), s.normalSuccessCount, ok],
            [t('Cadangan (terbatas)', 'Fallback (degraded)'), s.fallbackCount, danger],
            [t('Tagihan dibuat', 'Charges created'), s.chargesCreated],
          ]}
        />
      </Panel>
      {s.spans.length > 0 && (
        <Table
          name={trace}
          headers={[
            '#',
            t('Layanan', 'Service'),
            t('Hasil', 'Outcome'),
            t('Percobaan', 'Attempts'),
            t('Kunci', 'Key'),
          ]}
          rows={s.spans
            .toReversed()
            .map((v) => [
              v.id,
              v.service,
              status[v.outcome],
              v.attempts,
              v.usedIdempotencyKey ? t('Ya', 'Yes') : '—',
            ])}
        />
      )}
    </>
  );
}

export function DomainFRenderer({ state, moduleId, locale, dispatch }: DomainRendererProps) {
  const props = { send: dispatch, t: translate(locale) };
  return (
    <div className="stack" key={(state as { presetId: string }).presetId} style={{ gap: '.8rem' }}>
      {moduleId === 'F02' && <Api {...props} s={state as ApiPlayState} />}
      {moduleId === 'F03' && <Pipeline {...props} s={state as CicdState} />}
      {moduleId === 'F04' && <Docker {...props} s={state as DockerState} />}
      {moduleId === 'F05' && <Cloud {...props} s={state as CloudState} />}
      {moduleId === 'F06' && <Balancer {...props} s={state as LbState} />}
      {moduleId === 'F07' && <Cache {...props} s={state as CacheState} />}
      {moduleId === 'F08' && <Micro {...props} s={state as MicroState} />}
    </div>
  );
}
