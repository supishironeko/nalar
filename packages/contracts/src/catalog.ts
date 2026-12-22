import type { LocalizedText } from './locale.ts';
import { MODULE_IDS } from './modules.ts';
import type { DomainId, ModuleId } from './modules.ts';

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

/** One visual form per kind of idea. A renderer may serve several modules only when the picture is truly the same. */
export type RendererType =
  | 'array-bars' | 'grid-map' | 'linear-structure' | 'linked-nodes' | 'tree' | 'call-stack' | 'growth-chart'
  | 'gantt' | 'memory-map' | 'resource-graph' | 'frame-table' | 'state-machine' | 'disk-track'
  | 'request-journey' | 'layer-stack' | 'sequence-diagram' | 'resolver-chain' | 'bit-grid' | 'network-topology'
  | 'sql-workbench' | 'row-links' | 'schema-tables' | 'index-pages' | 'transaction-timeline' | 'erd-canvas'
  | 'simplex-tableau' | 'plane-region' | 'function-curve' | 'population' | 'city-tour' | 'transport-table'
  | 'matrix-plane' | 'histogram'
  | 'git-workspace' | 'http-client' | 'pipeline' | 'container-layers' | 'cloud-architecture' | 'load-balancer'
  | 'cache-table' | 'service-trace';

export type ModuleCatalogMeta = {
  id: ModuleId;
  slug: string;
  title: LocalizedText;
  domain: DomainId;
  difficulty: Difficulty;
  /** An estimate. The UI must label it as one. */
  estimatedMinutes: number;
  /** Recommended reading order only: never lock a module behind these. */
  prerequisites: ModuleId[];
  rendererType: RendererType;
  /** True when the learner can change a seed that visibly affects the scenario. */
  supportsSeed: boolean;
  supportsUndo: boolean;
  variants: string[];
  searchTags: { id: string[]; en: string[] };
};

export const DOMAIN_NAMES: Readonly<Record<DomainId, LocalizedText>> = {
  A: { id: 'Algoritma dan struktur data', en: 'Algorithms and data structures' },
  B: { id: 'Sistem operasi', en: 'Operating systems' },
  C: { id: 'Jaringan komputer', en: 'Computer networks' },
  D: { id: 'Basis data', en: 'Databases' },
  E: { id: 'Matematika dan pengoptimalan', en: 'Mathematics and optimization' },
  F: { id: 'Rekayasa perangkat lunak dan cloud', en: 'Software engineering and cloud' },
};

/**
 * Modules marked for release: all 41 are implemented and unit-tested. `test:catalog` fails, and so
 * blocks deployment, until each one is also PASS in docs/ACCEPTANCE.md. The web app does not read this list.
 */
export const RELEASED_MODULE_IDS: readonly ModuleId[] = [...MODULE_IDS];

export const MODULE_CATALOG_META: readonly ModuleCatalogMeta[] = [
  {
    id: 'A01', slug: 'sorting', domain: 'A', difficulty: 'beginner', estimatedMinutes: 20,
    title: { id: 'Sorting', en: 'Sorting' },
    prerequisites: [], rendererType: 'array-bars', supportsSeed: true, supportsUndo: true,
    variants: ['bubble', 'selection', 'insertion', 'merge', 'quick'],
    searchTags: {
      id: ['pengurutan', 'urut data', 'pertukaran', 'perbandingan'],
      en: ['sort', 'bubble sort', 'merge sort', 'quicksort', 'swap'],
    },
  },
  {
    id: 'A02', slug: 'pathfinding', domain: 'A', difficulty: 'intermediate', estimatedMinutes: 25,
    title: { id: 'Pencarian jalur', en: 'Pathfinding' },
    prerequisites: ['A03'], rendererType: 'grid-map', supportsSeed: true, supportsUndo: true,
    variants: ['bfs', 'dfs', 'dijkstra', 'a-star'],
    searchTags: {
      id: ['jalur terpendek', 'labirin', 'graf berbobot', 'heuristik'],
      en: ['shortest path', 'maze', 'weighted graph', 'heuristic', 'a*'],
    },
  },
  {
    id: 'A03', slug: 'stack-queue', domain: 'A', difficulty: 'beginner', estimatedMinutes: 15,
    title: { id: 'Stack dan Queue', en: 'Stacks and queues' },
    prerequisites: [], rendererType: 'linear-structure', supportsSeed: false, supportsUndo: true,
    variants: ['stack', 'queue'],
    searchTags: {
      id: ['tumpukan', 'antrean', 'masuk terakhir keluar pertama'],
      en: ['lifo', 'fifo', 'push', 'pop', 'enqueue', 'dequeue'],
    },
  },
  {
    id: 'A04', slug: 'linked-list', domain: 'A', difficulty: 'beginner', estimatedMinutes: 20,
    title: { id: 'Linked List', en: 'Linked lists' },
    prerequisites: ['A03'], rendererType: 'linked-nodes', supportsSeed: false, supportsUndo: true,
    variants: ['singly', 'doubly'],
    searchTags: {
      id: ['senarai berantai', 'penunjuk', 'simpul'],
      en: ['pointer', 'node', 'head', 'tail', 'traversal'],
    },
  },
  {
    id: 'A05', slug: 'binary-tree-bst-avl', domain: 'A', difficulty: 'intermediate', estimatedMinutes: 30,
    title: { id: 'Binary Tree, BST, dan AVL', en: 'Binary trees, BSTs and AVL trees' },
    prerequisites: ['A04', 'A06'], rendererType: 'tree', supportsSeed: false, supportsUndo: true,
    variants: ['binary-tree', 'bst', 'avl'],
    searchTags: {
      id: ['pohon biner', 'pohon pencarian', 'rotasi', 'penelusuran pohon'],
      en: ['binary search tree', 'rotation', 'inorder', 'preorder', 'balance factor'],
    },
  },
  {
    id: 'A06', slug: 'recursion', domain: 'A', difficulty: 'beginner', estimatedMinutes: 20,
    title: { id: 'Rekursi', en: 'Recursion' },
    prerequisites: ['A03'], rendererType: 'call-stack', supportsSeed: false, supportsUndo: true,
    variants: ['factorial', 'fibonacci'],
    searchTags: {
      id: ['faktorial', 'pemanggilan fungsi', 'kasus dasar', 'nilai balik'],
      en: ['factorial', 'call stack', 'base case', 'stack frame', 'call tree'],
    },
  },
  {
    id: 'A07', slug: 'big-o', domain: 'A', difficulty: 'beginner', estimatedMinutes: 20,
    title: { id: 'Big O', en: 'Big O' },
    prerequisites: ['A01'], rendererType: 'growth-chart', supportsSeed: false, supportsUndo: true,
    variants: ['constant', 'logarithmic', 'linear', 'linearithmic', 'quadratic', 'exponential'],
    searchTags: {
      id: ['kompleksitas waktu', 'asimtotik', 'hitungan langkah'],
      en: ['time complexity', 'asymptotic', 'growth rate', 'operation count'],
    },
  },
  {
    id: 'B01', slug: 'cpu-scheduling', domain: 'B', difficulty: 'intermediate', estimatedMinutes: 25,
    title: { id: 'Penjadwalan CPU', en: 'CPU scheduling' },
    prerequisites: ['B05', 'A03'], rendererType: 'gantt', supportsSeed: true, supportsUndo: true,
    variants: ['fcfs', 'sjf', 'round-robin', 'priority'],
    searchTags: {
      id: ['waktu tunggu', 'antrean proses', 'kuantum', 'prioritas'],
      en: ['round robin', 'turnaround', 'waiting time', 'gantt', 'preemption', 'quantum'],
    },
  },
  {
    id: 'B02', slug: 'memory-allocation', domain: 'B', difficulty: 'beginner', estimatedMinutes: 20,
    title: { id: 'Alokasi memori', en: 'Memory allocation' },
    prerequisites: [], rendererType: 'memory-map', supportsSeed: true, supportsUndo: true,
    variants: ['first-fit', 'best-fit', 'worst-fit'],
    searchTags: {
      id: ['fragmentasi', 'blok bebas', 'penggabungan blok'],
      en: ['fragmentation', 'free list', 'coalescing', 'first fit'],
    },
  },
  {
    id: 'B03', slug: 'deadlock', domain: 'B', difficulty: 'intermediate', estimatedMinutes: 20,
    title: { id: 'Deadlock', en: 'Deadlock' },
    prerequisites: ['B05'], rendererType: 'resource-graph', supportsSeed: false, supportsUndo: true,
    variants: ['single-instance', 'multi-instance'],
    searchTags: {
      id: ['kebuntuan', 'saling menunggu', 'sumber daya', 'graf alokasi'],
      en: ['circular wait', 'resource allocation graph', 'mutual exclusion', 'cycle'],
    },
  },
  {
    id: 'B04', slug: 'page-replacement', domain: 'B', difficulty: 'intermediate', estimatedMinutes: 20,
    title: { id: 'Penggantian halaman', en: 'Page replacement' },
    prerequisites: ['B02'], rendererType: 'frame-table', supportsSeed: true, supportsUndo: true,
    variants: ['fifo', 'lru', 'optimal'],
    searchTags: {
      id: ['memori virtual', 'halaman', 'bingkai'],
      en: ['page fault', 'virtual memory', 'frame', 'least recently used'],
    },
  },
  {
    id: 'B05', slug: 'process-lifecycle', domain: 'B', difficulty: 'beginner', estimatedMinutes: 15,
    title: { id: 'Siklus proses', en: 'Process life cycle' },
    prerequisites: [], rendererType: 'state-machine', supportsSeed: false, supportsUndo: true,
    variants: ['single-process', 'multi-process'],
    searchTags: {
      id: ['status proses', 'interupsi', 'menunggu i/o'],
      en: ['process state', 'ready', 'running', 'dispatch', 'interrupt'],
    },
  },
  {
    id: 'B06', slug: 'disk-scheduling', domain: 'B', difficulty: 'intermediate', estimatedMinutes: 20,
    title: { id: 'Penjadwalan disk', en: 'Disk scheduling' },
    prerequisites: ['B05'], rendererType: 'disk-track', supportsSeed: true, supportsUndo: true,
    variants: ['fcfs', 'sstf', 'scan', 'c-scan'],
    searchTags: {
      id: ['kepala baca', 'silinder', 'pencarian disk'],
      en: ['seek time', 'cylinder', 'elevator algorithm', 'hdd'],
    },
  },
  {
    id: 'C01', slug: 'web-request-journey', domain: 'C', difficulty: 'intermediate', estimatedMinutes: 20,
    title: { id: 'Perjalanan request web', en: 'Journey of a web request' },
    prerequisites: ['C03', 'C04'], rendererType: 'request-journey', supportsSeed: false, supportsUndo: true,
    variants: ['first-visit', 'cached-visit'],
    searchTags: {
      id: ['buka situs', 'peramban', 'permintaan http', 'tembolok'],
      en: ['http', 'https', 'tls', 'browser', 'page load'],
    },
  },
  {
    id: 'C02', slug: 'osi-model', domain: 'C', difficulty: 'beginner', estimatedMinutes: 20,
    title: { id: 'Model OSI', en: 'OSI model' },
    prerequisites: [], rendererType: 'layer-stack', supportsSeed: false, supportsUndo: true,
    variants: ['encapsulation', 'decapsulation'],
    searchTags: {
      id: ['tujuh lapisan', 'enkapsulasi', 'bingkai', 'paket'],
      en: ['seven layers', 'encapsulation', 'frame', 'packet', 'segment', 'tcp/ip'],
    },
  },
  {
    id: 'C03', slug: 'tcp-handshake', domain: 'C', difficulty: 'intermediate', estimatedMinutes: 20,
    title: { id: 'TCP handshake', en: 'TCP handshake' },
    prerequisites: ['C02'], rendererType: 'sequence-diagram', supportsSeed: true, supportsUndo: true,
    variants: ['normal', 'packet-loss', 'timeout'],
    searchTags: {
      id: ['jabat tangan', 'koneksi', 'paket hilang', 'nomor urut'],
      en: ['three-way handshake', 'syn', 'ack', 'sequence number', 'retransmission'],
    },
  },
  {
    id: 'C04', slug: 'dns-resolution', domain: 'C', difficulty: 'intermediate', estimatedMinutes: 20,
    title: { id: 'Resolusi DNS', en: 'DNS resolution' },
    prerequisites: ['C02'], rendererType: 'resolver-chain', supportsSeed: false, supportsUndo: true,
    variants: ['cache-miss', 'cache-hit', 'nxdomain', 'timeout'],
    searchTags: {
      id: ['nama domain', 'alamat ip', 'penyelesai nama'],
      en: ['domain name', 'resolver', 'root server', 'tld', 'authoritative', 'ttl'],
    },
  },
  {
    id: 'C05', slug: 'ipv4-subnetting', domain: 'C', difficulty: 'beginner', estimatedMinutes: 25,
    title: { id: 'Subnetting IPv4', en: 'IPv4 subnetting' },
    prerequisites: [], rendererType: 'bit-grid', supportsSeed: true, supportsUndo: true,
    variants: ['standard', 'point-to-point-31', 'host-32'],
    searchTags: {
      id: ['alamat jaringan', 'prefiks', 'bit host'],
      en: ['cidr', 'netmask', 'broadcast', 'network address', 'prefix'],
    },
  },
  {
    id: 'C06', slug: 'network-topology', domain: 'C', difficulty: 'intermediate', estimatedMinutes: 25,
    title: { id: 'Topologi jaringan', en: 'Network topology' },
    prerequisites: ['C05'], rendererType: 'network-topology', supportsSeed: false, supportsUndo: true,
    variants: ['single-subnet', 'routed-subnets'],
    searchTags: {
      id: ['rute', 'perangkat jaringan', 'lintasan pesan'],
      en: ['router', 'switch', 'host', 'routing table', 'default gateway'],
    },
  },
  {
    id: 'D01', slug: 'sql-lab', domain: 'D', difficulty: 'beginner', estimatedMinutes: 30,
    title: { id: 'SQL Lab', en: 'SQL lab' },
    prerequisites: [], rendererType: 'sql-workbench', supportsSeed: false, supportsUndo: true,
    variants: ['select', 'filter', 'aggregate', 'insert', 'update', 'delete'],
    searchTags: {
      id: ['kueri', 'agregasi', 'saring data', 'tabel'],
      en: ['query', 'select', 'where', 'group by', 'insert', 'update', 'delete'],
    },
  },
  {
    id: 'D02', slug: 'sql-joins', domain: 'D', difficulty: 'intermediate', estimatedMinutes: 25,
    title: { id: 'JOIN', en: 'Joins' },
    prerequisites: ['D01'], rendererType: 'row-links', supportsSeed: false, supportsUndo: true,
    variants: ['inner', 'left', 'right', 'full-outer'],
    searchTags: {
      id: ['gabung tabel', 'pasangan baris', 'kardinalitas'],
      en: ['inner join', 'left join', 'right join', 'full outer join', 'null'],
    },
  },
  {
    id: 'D03', slug: 'normalization', domain: 'D', difficulty: 'advanced', estimatedMinutes: 30,
    title: { id: 'Normalisasi', en: 'Normalization' },
    prerequisites: ['D06'], rendererType: 'schema-tables', supportsSeed: false, supportsUndo: true,
    variants: ['1nf', '2nf', '3nf'],
    searchTags: {
      id: ['bentuk normal', 'ketergantungan fungsional', 'dekomposisi'],
      en: ['normal form', 'functional dependency', 'decomposition', 'transitive dependency'],
    },
  },
  {
    id: 'D04', slug: 'database-index', domain: 'D', difficulty: 'intermediate', estimatedMinutes: 20,
    title: { id: 'Index', en: 'Indexes' },
    prerequisites: ['D01', 'A05'], rendererType: 'index-pages', supportsSeed: true, supportsUndo: true,
    variants: ['table-scan', 'index-lookup', 'index-maintenance'],
    searchTags: {
      id: ['indeks', 'pencarian cepat', 'halaman data'],
      en: ['b-tree', 'table scan', 'query plan', 'page read'],
    },
  },
  {
    id: 'D05', slug: 'transactions', domain: 'D', difficulty: 'advanced', estimatedMinutes: 25,
    title: { id: 'Transaksi', en: 'Transactions' },
    prerequisites: ['D01'], rendererType: 'transaction-timeline', supportsSeed: false, supportsUndo: true,
    variants: ['commit', 'rollback', 'two-sessions'],
    searchTags: {
      id: ['tingkat isolasi', 'batalkan perubahan', 'dua sesi'],
      en: ['acid', 'commit', 'rollback', 'isolation level', 'dirty read'],
    },
  },
  {
    id: 'D06', slug: 'erd', domain: 'D', difficulty: 'intermediate', estimatedMinutes: 25,
    title: { id: 'ERD', en: 'Entity-relationship diagrams' },
    prerequisites: ['D02'], rendererType: 'erd-canvas', supportsSeed: false, supportsUndo: true,
    variants: ['one-to-one', 'one-to-many', 'many-to-many'],
    searchTags: {
      id: ['entitas', 'relasi', 'tabel penghubung', 'kunci asing'],
      en: ['entity', 'relationship', 'primary key', 'foreign key', 'junction table'],
    },
  },
  {
    id: 'E01', slug: 'simplex', domain: 'E', difficulty: 'advanced', estimatedMinutes: 30,
    title: { id: 'Metode Simpleks', en: 'Simplex method' },
    prerequisites: ['E02', 'E07'], rendererType: 'simplex-tableau', supportsSeed: false, supportsUndo: true,
    variants: ['standard', 'degenerate', 'unbounded'],
    searchTags: {
      id: ['program linear', 'tabel simpleks', 'variabel masuk', 'uji rasio'],
      en: ['tableau', 'pivot', 'entering variable', 'leaving variable', 'ratio test'],
    },
  },
  {
    id: 'E02', slug: 'linear-programming-2d', domain: 'E', difficulty: 'intermediate', estimatedMinutes: 25,
    title: { id: 'Pemrograman linear dua variabel', en: 'Two-variable linear programming' },
    prerequisites: [], rendererType: 'plane-region', supportsSeed: false, supportsUndo: true,
    variants: ['bounded', 'infeasible', 'unbounded', 'multiple-optima'],
    searchTags: {
      id: ['daerah layak', 'kendala', 'fungsi objektif', 'metode grafik'],
      en: ['feasible region', 'constraint', 'objective function', 'graphical method'],
    },
  },
  {
    id: 'E03', slug: 'gradient-descent', domain: 'E', difficulty: 'intermediate', estimatedMinutes: 20,
    title: { id: 'Gradient descent', en: 'Gradient descent' },
    prerequisites: [], rendererType: 'function-curve', supportsSeed: false, supportsUndo: true,
    variants: ['convex', 'non-convex', 'two-variable'],
    searchTags: {
      id: ['penurunan gradien', 'laju belajar', 'turunan', 'titik minimum'],
      en: ['learning rate', 'derivative', 'minimum', 'overshoot', 'divergence'],
    },
  },
  {
    id: 'E04', slug: 'genetic-algorithm', domain: 'E', difficulty: 'advanced', estimatedMinutes: 25,
    title: { id: 'Algoritma genetika', en: 'Genetic algorithms' },
    prerequisites: ['E08'], rendererType: 'population', supportsSeed: true, supportsUndo: true,
    variants: ['tournament-selection', 'roulette-selection'],
    searchTags: {
      id: ['populasi', 'mutasi', 'kawin silang', 'seleksi'],
      en: ['population', 'fitness', 'crossover', 'mutation', 'generation'],
    },
  },
  {
    id: 'E05', slug: 'traveling-salesman', domain: 'E', difficulty: 'advanced', estimatedMinutes: 25,
    title: { id: 'Traveling Salesman', en: 'Traveling salesman' },
    prerequisites: ['A07'], rendererType: 'city-tour', supportsSeed: true, supportsUndo: true,
    variants: ['nearest-neighbor', 'two-opt', 'exact'],
    searchTags: {
      id: ['tur kota', 'rute terpendek', 'penjual keliling'],
      en: ['tsp', 'nearest neighbor', '2-opt', 'tour', 'heuristic'],
    },
  },
  {
    id: 'E06', slug: 'transportation-problem', domain: 'E', difficulty: 'intermediate', estimatedMinutes: 25,
    title: { id: 'Masalah transportasi', en: 'Transportation problem' },
    prerequisites: ['E02'], rendererType: 'transport-table', supportsSeed: false, supportsUndo: true,
    variants: ['northwest-corner', 'least-cost', 'vogel'],
    searchTags: {
      id: ['biaya pengiriman', 'penawaran dan permintaan', 'sudut barat laut'],
      en: ['northwest corner', 'least cost', 'vogel approximation', 'supply and demand'],
    },
  },
  {
    id: 'E07', slug: 'matrices', domain: 'E', difficulty: 'beginner', estimatedMinutes: 25,
    title: { id: 'Matriks', en: 'Matrices' },
    prerequisites: [], rendererType: 'matrix-plane', supportsSeed: false, supportsUndo: true,
    variants: ['multiply', 'scale', 'rotate', 'determinant'],
    searchTags: {
      id: ['perkalian matriks', 'transformasi', 'determinan', 'rotasi'],
      en: ['dot product', 'transformation', 'determinant', 'identity matrix'],
    },
  },
  {
    id: 'E08', slug: 'probability', domain: 'E', difficulty: 'beginner', estimatedMinutes: 20,
    title: { id: 'Probabilitas', en: 'Probability' },
    prerequisites: [], rendererType: 'histogram', supportsSeed: true, supportsUndo: true,
    variants: ['coin', 'dice', 'conditional'],
    searchTags: {
      id: ['peluang', 'koin', 'dadu', 'peluang bersyarat'],
      en: ['chance', 'coin', 'dice', 'conditional probability', 'frequency'],
    },
  },
  {
    id: 'F01', slug: 'git-visualizer', domain: 'F', difficulty: 'beginner', estimatedMinutes: 45,
    title: { id: 'GitVisualizer', en: 'GitVisualizer' },
    prerequisites: [], rendererType: 'git-workspace', supportsSeed: false, supportsUndo: true,
    variants: ['init', 'staging', 'commit-diff', 'branching', 'merge', 'conflict', 'remote', 'rebase'],
    searchTags: {
      id: ['kontrol versi', 'cabang', 'area staging', 'konflik'],
      en: ['version control', 'git add', 'commit', 'branch', 'merge', 'rebase', 'head'],
    },
  },
  {
    id: 'F02', slug: 'api-playground', domain: 'F', difficulty: 'beginner', estimatedMinutes: 20,
    title: { id: 'API Playground', en: 'API playground' },
    prerequisites: ['C01'], rendererType: 'http-client', supportsSeed: false, supportsUndo: true,
    variants: ['get', 'post', 'put', 'patch', 'delete'],
    searchTags: {
      id: ['kode status', 'permintaan api', 'layanan web'],
      en: ['rest', 'http method', 'status code', 'json', 'endpoint'],
    },
  },
  {
    id: 'F03', slug: 'ci-cd-pipeline', domain: 'F', difficulty: 'intermediate', estimatedMinutes: 20,
    title: { id: 'CI/CD', en: 'CI/CD' },
    prerequisites: ['F01'], rendererType: 'pipeline', supportsSeed: false, supportsUndo: true,
    variants: ['passing', 'failing-test', 'rollback'],
    searchTags: {
      id: ['rilis otomatis', 'uji otomatis', 'integrasi berkelanjutan'],
      en: ['continuous integration', 'deployment', 'build', 'artifact', 'rollback'],
    },
  },
  {
    id: 'F04', slug: 'docker-layers', domain: 'F', difficulty: 'intermediate', estimatedMinutes: 25,
    title: { id: 'Docker', en: 'Docker' },
    prerequisites: ['F03'], rendererType: 'container-layers', supportsSeed: false, supportsUndo: true,
    variants: ['image-build', 'container-run', 'volume'],
    searchTags: {
      id: ['kontainer', 'lapisan image', 'penyimpanan volume'],
      en: ['container', 'dockerfile', 'image layer', 'volume', 'port mapping'],
    },
  },
  {
    id: 'F05', slug: 'cloud-architecture', domain: 'F', difficulty: 'advanced', estimatedMinutes: 25,
    title: { id: 'Arsitektur cloud', en: 'Cloud architecture' },
    prerequisites: ['F06', 'F07'], rendererType: 'cloud-architecture', supportsSeed: false, supportsUndo: true,
    variants: ['static-site', 'three-tier', 'path-failure'],
    searchTags: {
      id: ['komputasi awan', 'komponen web', 'jalur putus'],
      en: ['cdn', 'compute', 'object storage', 'availability', 'single point of failure'],
    },
  },
  {
    id: 'F06', slug: 'load-balancer', domain: 'F', difficulty: 'intermediate', estimatedMinutes: 20,
    title: { id: 'Load balancer', en: 'Load balancers' },
    prerequisites: ['F02'], rendererType: 'load-balancer', supportsSeed: true, supportsUndo: true,
    variants: ['round-robin', 'weighted', 'least-connections'],
    searchTags: {
      id: ['penyeimbang beban', 'kapasitas server', 'pembagian request'],
      en: ['round robin', 'health check', 'least connections', 'capacity'],
    },
  },
  {
    id: 'F07', slug: 'cache', domain: 'F', difficulty: 'beginner', estimatedMinutes: 20,
    title: { id: 'Cache', en: 'Caching' },
    prerequisites: [], rendererType: 'cache-table', supportsSeed: false, supportsUndo: true,
    variants: ['ttl', 'lru-eviction', 'invalidation'],
    searchTags: {
      id: ['tembolok', 'data usang', 'rasio hit'],
      en: ['ttl', 'hit ratio', 'eviction', 'invalidation', 'stale data'],
    },
  },
  {
    id: 'F08', slug: 'microservices', domain: 'F', difficulty: 'advanced', estimatedMinutes: 25,
    title: { id: 'Microservices', en: 'Microservices' },
    prerequisites: ['F02'], rendererType: 'service-trace', supportsSeed: true, supportsUndo: true,
    variants: ['timeout', 'bounded-retry', 'circuit-breaker', 'fallback'],
    searchTags: {
      id: ['layanan mikro', 'pelacakan request', 'pemutus sirkuit'],
      en: ['circuit breaker', 'retry', 'idempotency', 'distributed trace', 'fallback'],
    },
  },
];

const META_BY_ID: ReadonlyMap<string, ModuleCatalogMeta> = new Map(
  MODULE_CATALOG_META.map((meta) => [meta.id, meta]),
);

export function getModuleMeta(id: ModuleId): ModuleCatalogMeta {
  const meta = META_BY_ID.get(id);
  if (!meta) throw new Error(`Missing catalog metadata for ${id}`);
  return meta;
}

export function findModuleBySlug(slug: string): ModuleCatalogMeta | undefined {
  return MODULE_CATALOG_META.find((meta) => meta.slug === slug);
}
