import {
  ArrowRight,
  Bookmark,
  BookOpenText,
  PanelRight,
  Play,
  Presentation,
  Redo2,
  Repeat,
  RotateCcw,
  Share2,
  Undo2,
} from 'lucide-react';
import type { ModuleContent } from '@pahamin/contracts';
import { useApp } from '../context/AppContext';
import { FieldHelp } from './Guide';
import { LAB_GUIDES } from './labs';

export function LabGuide({ content }: { content: ModuleContent }) {
  const { t, locale } = useApp();
  const { fields, first } = LAB_GUIDES[content.moduleId];
  const buttons = [
    [ArrowRight, t('Maju', 'Next'), t('Menjalankan langkah demo berikutnya.', 'Runs the next demo step.')],
    [Undo2, t('Urungkan', 'Undo'), t('Mundur satu langkah jika salah klik.', 'Goes back one step after a mistake.')],
    [Redo2, t('Ulangi tindakan', 'Redo'), t('Mengulang langkah yang tadi diurungkan.', 'Repeats a step you undid.')],
    [Repeat, t('Putar ulang', 'Replay'), t('Memutar semua langkah dari awal.', 'Plays every step from the start.')],
    [RotateCcw, 'Reset', t('Mengembalikan lab ke keadaan awal. Progres tersimpan tidak hilang.', 'Restores the lab’s starting state. Saved progress stays.')],
    [Play, t('Putar', 'Play'), t('Menjalankan demo otomatis. Atur lajunya di Kecepatan.', 'Runs the demo by itself. Set the pace with Speed.')],
    [Share2, t('Bagikan skenario', 'Share scenario'), t('Membuat tautan ke skenario ini.', 'Makes a link to this scenario.')],
    [Bookmark, t('Penanda', 'Bookmark'), t('Menyimpan lab ini di menu Progres.', 'Saves this lab under Progress.')],
    [Presentation, t('Mode presentasi', 'Presentation mode'), t('Memperbesar tampilan untuk proyektor.', 'Enlarges the view for a projector.')],
    [BookOpenText, t('Buka glosarium', 'Open glossary'), t('Mencari arti istilah tanpa keluar dari lab.', 'Looks up a term without leaving the lab.')],
    [PanelRight, t('Panel catatan', 'Notes panel'), t('Menyembunyikan panel ini supaya simulator lebih lebar.', 'Hides this panel to widen the simulator.')],
  ] as const;
  return (
    <>
      <h2>{t('Lab ini untuk apa?', 'What is this lab for?')}</h2>
      <p>{content.summary[locale]}</p>
      <h3>{t('Coba ini dulu', 'Try this first')}</h3>
      <p className="phase">{first[locale]}</p>
      <h3>{t('Isian dan tombol di simulator', 'Inputs and buttons in the simulator')}</h3>
      <FieldHelp fields={fields} />
      <h3>{t('Urutan belajar', 'Learning order')}</h3>
      <ol>
        <li>{t('Eksperimen: klik Maju sampai demo selesai.', 'Experiment: choose Next until the demo ends.')}</li>
        <li>{t('Materi: baca pelajarannya, lalu tandai selesai.', 'Lessons: read them, then mark them complete.')}</li>
        <li>{t('Latihan: kerjakan misi, lalu Periksa Jawaban.', 'Exercises: do the mission, then Check answer.')}</li>
        <li>{t('Kuis: raih minimal 67% supaya lab tuntas.', 'Quiz: score at least 67% to complete the lab.')}</li>
      </ol>
      <details>
        <summary>{t('Arti tombol ikon', 'What the icon buttons do')}</summary>
        <dl className="iconhelp">
          {buttons.map(([Icon, name, what]) => (
            <div key={name}>
              <dt>
                <Icon /> {name}
              </dt>
              <dd>{what}</dd>
            </div>
          ))}
        </dl>
      </details>
    </>
  );
}
