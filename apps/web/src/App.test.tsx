import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { F01_CONTENT } from '@pahamin/content';
import * as storage from '@pahamin/storage';
import { App } from './App';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.history.replaceState({}, '', '/');
});
function mount(route = '/') {
  window.history.replaceState({}, '', '/#' + route);
  return render(<App />);
}
const click = async (name: string) => fireEvent.click(await screen.findByRole('button', { name }));
const link = async (name: string) => fireEvent.click(await screen.findByRole('link', { name }));
const versions = () => Array.from(document.querySelectorAll('.sheet b'), (node) => node.textContent).join('');

it('plays the A/B/C snapshots on Home without creating a progress record', async () => {
  mount();
  await screen.findByRole('heading', { name: /Apa yang berubah/ });
  expect(versions()).toBe('AAA');
  for (const after of ['BAA', 'BBA', 'CBA', 'CBB']) {
    await click('Coba satu langkah');
    expect(versions()).toBe(after);
    expect(document.querySelectorAll('.sheet.changed')).toHaveLength(1);
  }
  expect(document.querySelector('.annotation')).toHaveTextContent('Commit merekam B');
  await click('Coba lagi');
  expect(versions()).toBe('AAA');
  expect(screen.queryByText(/Lanjutkan belajar/)).toBeNull();
});
it('searches synonyms, shares URL filters and switches navigation languages', async () => {
  mount();
  const search = await screen.findByRole('searchbox');
  fireEvent.change(search, { target: { value: 'kontrol versi' } });
  await click('Cari');
  await screen.findByRole('heading', { name: 'GitVisualizer' });
  expect(location.hash).toContain('q=kontrol%20versi');
  fireEvent.change(screen.getByLabelText('Bidang'), { target: { value: 'F' } });
  await waitFor(() => expect(location.hash).toContain('domain=F'));
  await click('ID/EN — English');
  expect(document.documentElement.lang).toBe('en');
  await click('Reset filters');
  expect(await screen.findByText('Sorting')).toBeVisible();
  await link('Settings');
  expect(await screen.findByText('Service not configured')).toBeVisible();
  expect(document.querySelector('script[src*="accounts.google"]')).toBeNull();
  await click('ID/EN — Bahasa Indonesia');
  expect(await screen.findByText('Layanan belum dikonfigurasi')).toBeVisible();
  await link('Lanjutkan sebagai tamu');
  expect(await screen.findByText('Coba satu langkah')).toBeVisible();
});
it('pauses before commit, explains the result and persists demo and bookmark across remounts', async () => {
  const backend = storage.createMemoryBackend();
  vi.spyOn(storage, 'createStorageBackend').mockResolvedValue(backend);
  const store = storage.createProgressStore(backend);
  const app = mount('/lab/F01');
  for (let i = 0; i < 4; i++) await click('Maju');
  const dialog = await screen.findByRole('dialog');
  expect(dialog).toHaveTextContent('versi mana');
  expect(document.querySelector('.snapshots')!.querySelectorAll('b')[2]).toHaveTextContent('A');
  fireEvent.click(within(dialog).getByRole('button', { name: 'B' }));
  expect(await screen.findByText(/Commit menyimpan B/)).toBeVisible();
  await click('Urungkan');
  expect(document.querySelector('.snapshots')!.querySelectorAll('b')[2]).toHaveTextContent('A');
  await click('Penanda');
  await waitFor(async () => {
    const { bundle } = await store.loadBundle('guest');
    expect(bundle.modules.F01?.bookmark).toBe(true);
    expect(bundle.modules.F01?.completedLessonIds).toEqual(['demo']);
  });
  app.unmount();
  mount('/progress');
  expect(await screen.findByRole('link', { name: 'GitVisualizer' })).toBeVisible();
  expect(screen.getByText(/Pelajaran selesai/)).toBeVisible();
  await click('Reset progres lokal');
  await click('Batal');
  expect(screen.getByText(/Pelajaran selesai/)).toBeVisible();
  await click('Reset progres lokal');
  await click('Ya, hapus');
  expect(await screen.findByText('Belum ada aktivitas.')).toBeVisible();
});
it('grades a real staged commit, saves one pass and keeps the working copy in the lab', async () => {
  mount('/lab/F01?tab=challenges&challenge=f01-ch-staging');
  await click('Periksa Jawaban');
  expect(await screen.findByText(F01_CONTENT.messages['f01.grade.failStaging']!.id)).toBeVisible();
  await click('Petunjuk 1');
  await click('git add index.html');
  await click('git commit -m "Perbarui judul"');
  await click('Periksa Jawaban');
  expect(await screen.findByText(F01_CONTENT.messages['f01.grade.passStaging']!.id)).toBeVisible();
  await click('Periksa Jawaban');
  await click('Buka glosarium');
  const drawer = screen.getByRole('dialog');
  fireEvent.change(within(drawer).getByRole('searchbox'), { target: { value: 'algoritma' } });
  expect(within(drawer).getByText('Algoritma')).toBeVisible();
  await click('Tutup');
  expect(screen.getByRole('log')).toHaveTextContent('Perbarui judul');
  await link('Progres');
  expect(await screen.findByText(/1 latihan lulus/)).toBeVisible();
  expect(screen.getAllByText(/f01-ch-staging/)).toHaveLength(1);
});
it('gives immediate quiz feedback and keeps the best attempt after a lower score', async () => {
  mount('/lab/F01?tab=quiz');
  await screen.findByRole('button', { name: 'Kirim kuis' });
  for (const correct of [true, false]) {
    for (const q of F01_CONTENT.quiz) {
      const option = q.options.find((o) => (o.id === q.correctOptionId) === correct)!;
      fireEvent.click(screen.getByRole('radio', { name: option.text.id }));
      expect(screen.getByText(option.feedback.id)).toBeVisible();
    }
    await click('Kirim kuis');
    expect(await screen.findByText(correct ? 'Skor · 100%' : 'Skor · 0%')).toBeVisible();
    expect(await screen.findByText(/Terbaik 100%/)).toBeVisible();
    if (correct) await click('Ulangi kuis');
  }
  await link('Progres');
  expect(await screen.findByText(/Kuis terbaik 100%/)).toBeVisible();
}, 15000);
it('completes the module only after the remaining feature branch is integrated', async () => {
  const backend = storage.createMemoryBackend();
  vi.spyOn(storage, 'createStorageBackend').mockResolvedValue(backend);
  const store = storage.createProgressStore(backend);
  await store.recordLessonCompleted('guest', 'F01', 'demo', 1);
  await store.recordQuizScore('guest', 'F01', 80, 1);
  await store.recordChallengePassed('guest', 'F01', 'f01-ch-staging', 1);
  await store.recordChallengePassed('guest', 'F01', 'f01-ch-conflict', 1);
  mount('/lab/F01?tab=challenges&challenge=f01-ch-feature-integrate');
  const command = await screen.findByLabelText('Perintah Git');
  expect(document.querySelector('.labtitle')).toHaveTextContent('Sedang dipelajari');
  function run(raw: string) {
    fireEvent.change(command, { target: { value: raw } });
    fireEvent.submit(command.closest('form')!);
  }
  run('git switch -c fitur');
  fireEvent.change(screen.getByLabelText('Editor · index.html'), {
    target: { value: '<h1>Versi terbaru</h1>' },
  });
  await click('Simpan perubahan');
  run('git add index.html');
  run('git commit -m "fitur"');
  run('git switch main');
  run('git merge fitur');
  await click('Periksa Jawaban');
  await waitFor(() => expect(document.querySelector('.labtitle')).toHaveTextContent('Tuntas'));
  expect(document.querySelector('.snapshots')).toHaveTextContent('Catatan lokal');
}, 10000);

it('reports malformed imports and memory-only storage', async () => {
  mount('/progress');
  expect(await screen.findByRole('alert')).toHaveTextContent('Penyimpanan terbatas');
  fireEvent.change(await screen.findByLabelText('Atau tempel JSON'), { target: { value: '{' } });
  await click('Impor JSON');
  expect(await screen.findByText(/Impor gagal/)).toBeVisible();
});
