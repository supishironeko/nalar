import type { LocalizedMessages } from './locale.ts';
import type { DomainId, ModuleId } from './modules.ts';

export type LearningPath = {
  id: DomainId;
  /** Keys resolve in `PATH_MESSAGES`. */
  titleKey: string;
  goalKey: string;
  /** Paths worth finishing first. Advice only: learners may start anywhere. */
  prerequisites: DomainId[];
  moduleIds: ModuleId[];
};

export const LEARNING_PATHS: readonly LearningPath[] = [
  {
    id: 'A', titleKey: 'path.A.title', goalKey: 'path.A.goal', prerequisites: [],
    moduleIds: ['A03', 'A01', 'A07', 'A04', 'A06', 'A05', 'A02'],
  },
  {
    id: 'B', titleKey: 'path.B.title', goalKey: 'path.B.goal', prerequisites: ['A'],
    moduleIds: ['B05', 'B01', 'B02', 'B04', 'B03', 'B06'],
  },
  {
    id: 'C', titleKey: 'path.C.title', goalKey: 'path.C.goal', prerequisites: [],
    moduleIds: ['C02', 'C05', 'C06', 'C03', 'C04', 'C01'],
  },
  {
    id: 'D', titleKey: 'path.D.title', goalKey: 'path.D.goal', prerequisites: ['A'],
    moduleIds: ['D01', 'D02', 'D06', 'D03', 'D05', 'D04'],
  },
  {
    id: 'E', titleKey: 'path.E.title', goalKey: 'path.E.goal', prerequisites: ['A'],
    moduleIds: ['E07', 'E02', 'E01', 'E06', 'E03', 'E08', 'E04', 'E05'],
  },
  {
    id: 'F', titleKey: 'path.F.title', goalKey: 'path.F.goal', prerequisites: ['C'],
    moduleIds: ['F01', 'F03', 'F04', 'F02', 'F07', 'F06', 'F05', 'F08'],
  },
];

export const PATH_MESSAGES: LocalizedMessages = {
  'path.A.title': { id: 'Dari tumpukan data ke jalur terpendek', en: 'From stacks to shortest paths' },
  'path.A.goal': {
    id: 'Menelusuri langkah algoritma dan memilih struktur data yang sesuai.',
    en: 'Trace an algorithm step by step and choose a data structure that fits.',
  },
  'path.B.title': { id: 'Cara sistem operasi berbagi mesin', en: 'How an operating system shares a machine' },
  'path.B.goal': {
    id: 'Menjelaskan cara proses, memori, dan disk dibagi, beserta akibat setiap kebijakan.',
    en: 'Explain how processes, memory and disk are shared, and what each policy costs.',
  },
  'path.C.title': { id: 'Dari bit alamat sampai halaman web', en: 'From address bits to a web page' },
  'path.C.goal': {
    id: 'Mengikuti pesan melewati lapisan, alamat, rute, dan protokol sampai halaman tampil.',
    en: 'Follow a message through layers, addresses, routes and protocols until a page appears.',
  },
  'path.D.title': { id: 'Dari kueri pertama ke rancangan tabel', en: 'From a first query to a table design' },
  'path.D.goal': {
    id: 'Menulis kueri, merancang tabel, dan memperkirakan akibat index serta transaksi.',
    en: 'Write queries, design tables, and predict the effect of indexes and transactions.',
  },
  'path.E.title': { id: 'Mencari hasil terbaik dengan hitungan', en: 'Finding the best result with math' },
  'path.E.goal': {
    id: 'Menghitung solusi secara bertahap dan membedakan optimum terbukti dari perkiraan.',
    en: 'Work out solutions in steps and tell a proven optimum from an approximation.',
  },
  'path.F.title': { id: 'Dari commit pertama ke layanan di cloud', en: 'From a first commit to a cloud service' },
  'path.F.goal': {
    id: 'Mengelola versi kode, merilisnya, dan menjaga layanan tetap berjalan saat ada yang gagal.',
    en: 'Manage code versions, release them, and keep a service running when parts fail.',
  },
};
