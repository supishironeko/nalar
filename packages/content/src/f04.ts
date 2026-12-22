import type { LocalizedText, ModuleContent } from '@pahamin/contracts';

const t = (id: string, en: string): LocalizedText => ({ id, en });

const ACCESSED_ON = '2026-12-22';

/** Every key the F04 simulator may emit. The content test checks both locales for each. */
export const F04_MESSAGE_KEYS = [
  'f04.preset.volume.title', 'f04.preset.volume.desc',
  'f04.preset.cache.title', 'f04.preset.cache.desc',
  'f04.act.rebuild', 'f04.act.run', 'f04.act.write', 'f04.act.stop', 'f04.act.start', 'f04.act.remove',
  'f04.exp.rebuilt', 'f04.exp.containerStarted', 'f04.exp.wroteFiles',
  'f04.exp.stopped', 'f04.exp.started', 'f04.exp.removed',
  'f04.pred.afterRemove',
  'f04.err.containerNotFound', 'f04.err.limitReason',
  'f04.grade.pass', 'f04.grade.fail',
] as const;

export type F04MessageKey = (typeof F04_MESSAGE_KEYS)[number];

/** Placeholders each key expects. Keys not listed take no parameters. */
export const F04_MESSAGE_PARAMS: Partial<Record<F04MessageKey, readonly string[]>> = {
  'f04.exp.rebuilt': ['file', 'cachedCount'],
  'f04.exp.containerStarted': ['id', 'volume'],
  'f04.exp.wroteFiles': ['id'],
  'f04.exp.stopped': ['id'],
  'f04.exp.started': ['id'],
  'f04.exp.removed': ['id'],
};

const messages: Record<F04MessageKey, LocalizedText> = {
  'f04.preset.volume.title': t('Data yang selamat lewat volume', 'Data that survives through a volume'),
  'f04.preset.volume.desc': t(
    'Jalankan container c1 dengan volume datavol di /data dan -p 8080:3000. Tulis /data/db.txt dan /app/tmp/log.txt, hapus c1, lalu jalankan c2 dengan volume yang sama. File mana yang masih ada?',
    'Run container c1 with the volume datavol at /data and -p 8080:3000. Write /data/db.txt and /app/tmp/log.txt, remove c1, then run c2 with the same volume. Which files are still there?',
  ),
  'f04.preset.cache.title': t('Cache layer saat build ulang', 'Layer cache on rebuild'),
  'f04.preset.cache.desc': t(
    'Dockerfile: FROM node:22-alpine, WORKDIR /app, COPY package.json ., RUN npm ci, COPY . ., CMD ["node","server.js"]. Build ulang setelah mengubah server.js atau package.json, lalu lihat layer mana yang memakai cache.',
    'Dockerfile: FROM node:22-alpine, WORKDIR /app, COPY package.json ., RUN npm ci, COPY . ., CMD ["node","server.js"]. Rebuild after changing server.js or package.json, then see which layers use the cache.',
  ),
  'f04.act.rebuild': t('Build ulang image', 'Rebuild the image'),
  'f04.act.run': t('Jalankan container baru', 'Run a new container'),
  'f04.act.write': t('Tulis file di container', 'Write files in the container'),
  'f04.act.stop': t('Hentikan container', 'Stop the container'),
  'f04.act.start': t('Jalankan lagi container', 'Start the container again'),
  'f04.act.remove': t('Hapus container', 'Remove the container'),
  'f04.exp.rebuilt': t(
    'Image di-build ulang setelah {file} berubah. {cachedCount} instruksi memakai cache. Begitu satu instruksi berubah, instruksi itu dan semua sesudahnya dijalankan ulang, karena setiap layer bergantung pada layer di bawahnya.',
    'The image was rebuilt after {file} changed. {cachedCount} instructions used the cache. Once one instruction changes, it and every instruction after it run again, because each layer depends on the layers below it.',
  ),
  'f04.exp.containerStarted': t(
    'Container {id} berjalan dari image saat ini dengan volume: {volume}. Container mendapat writable layer kosong miliknya sendiri di atas layer image yang read-only.',
    'Container {id} is running from the current image with volume: {volume}. The container gets its own empty writable layer on top of the read-only image layers.',
  ),
  'f04.exp.wroteFiles': t(
    'Container {id} menulis /app/tmp/log.txt ke writable layer-nya. /data/db.txt masuk ke volume bila ada volume di /data; bila tidak, ia juga masuk ke writable layer. Image tidak berubah.',
    'Container {id} wrote /app/tmp/log.txt into its writable layer. /data/db.txt goes into the volume if one is mounted at /data; otherwise it also goes into the writable layer. The image does not change.',
  ),
  'f04.exp.stopped': t(
    'Container {id} dihentikan. Proses berhenti, tetapi writable layer-nya masih disimpan, jadi file yang ditulis tetap ada.',
    'Container {id} is stopped. Its process ends, but its writable layer is kept, so written files are still there.',
  ),
  'f04.exp.started': t(
    'Container {id} berjalan lagi dengan writable layer yang sama. File yang ditulis sebelum stop masih ada.',
    'Container {id} is running again with the same writable layer. Files written before the stop are still there.',
  ),
  'f04.exp.removed': t(
    'Container {id} dihapus beserta writable layer-nya, jadi file di layer itu hilang. Volume bernama hidup terpisah dari container dan tetap ada.',
    'Container {id} was removed along with its writable layer, so files in that layer are gone. A named volume lives separately from the container and is still there.',
  ),
  'f04.pred.afterRemove': t(
    'Sebelum menghapus container: setelah docker rm, file mana yang masih ada, /data/db.txt atau /app/tmp/log.txt? Apakah jawabannya berubah bila container tidak memakai volume?',
    'Before removing the container: after docker rm, which file is still there, /data/db.txt or /app/tmp/log.txt? Does the answer change if the container has no volume?',
  ),
  'f04.err.containerNotFound': t(
    'Container dengan ID itu tidak ada. Mungkin belum dijalankan atau sudah dihapus. Jalankan container baru dulu.',
    'There is no container with that ID. It may not have been run yet or may already be removed. Run a new container first.',
  ),
  'f04.err.limitReason': t(
    'Simulator membatasi jumlah container dan panjang ID agar diagram layer dan volume tetap terbaca.',
    'The simulator limits the number of containers and the length of IDs so the layer and volume diagram stays readable.',
  ),
  'f04.grade.pass': t(
    'Berhasil. Keadaan container, volume, dan layer sesuai dengan yang diminta misi.',
    'Well done. The containers, volumes and layers match what the mission asks for.',
  ),
  'f04.grade.fail': t(
    'Belum sesuai misi. Periksa container yang ada, volume yang terpasang, dan layer mana yang memakai cache.',
    'Not what the mission asks yet. Check which containers exist, which volume is attached, and which layers use the cache.',
  ),
};

export const F04_CONTENT: ModuleContent = {
  moduleId: 'F04',
  contentVersion: 1,
  summary: t(
    'Image Docker tersusun dari layer read-only yang dibuat oleh instruksi Dockerfile, dan setiap container menambahkan writable layer miliknya sendiri. Modul ini menunjukkan cara kerja cache layer saat build ulang, apa yang terjadi pada file saat container dihentikan atau dihapus, dan mengapa data penting harus disimpan di volume.',
    'A Docker image is built from read-only layers created by Dockerfile instructions, and each container adds its own writable layer. This module shows how the layer cache works on a rebuild, what happens to files when a container is stopped or removed, and why important data must live in a volume.',
  ),
  objectives: [
    t(
      'Menjelaskan hubungan image, layer, container, dan writable layer, serta mengapa menulis file di container tidak mengubah image.',
      'Explain how images, layers, containers and the writable layer relate, and why writing files in a container does not change the image.',
    ),
    t(
      'Memprediksi layer mana yang memakai cache saat build ulang, dan menyusun Dockerfile agar perubahan kode tidak menjalankan ulang npm ci.',
      'Predict which layers use the cache on a rebuild, and order a Dockerfile so a code change does not re-run npm ci.',
    ),
    t(
      'Membedakan docker stop dan docker rm, serta memakai volume dan -p host:container dengan benar.',
      'Tell docker stop apart from docker rm, and use volumes and -p host:container correctly.',
    ),
  ],
  analogy: {
    text: t(
      'Image seperti buku cetak di perpustakaan: semua orang membaca isi yang sama dan tidak ada yang boleh mencoretnya. Container seperti satu salinan buku itu yang diberi lembar plastik transparan di atasnya; Anda boleh mencoret plastiknya. Bila salinan itu dikembalikan dan dibuang, coretan ikut hilang. Volume seperti buku catatan pribadi Anda sendiri: tetap Anda bawa walau salinan bukunya dibuang, dan bisa dipakai lagi dengan salinan yang baru.',
      'An image is like a printed library book: everyone reads the same content and nobody may write in it. A container is like one copy of that book with a clear plastic sheet laid over it; you may scribble on the plastic. When that copy is returned and thrown away, the scribbles go with it. A volume is like your own personal notebook: you keep it even when the copy is discarded, and you can use it again with a new copy.',
    ),
    limits: t(
      'Analogi ini tidak sempurna. Layer image tidak benar-benar ditumpuk seperti halaman buku: ia digabung oleh storage driver (misalnya overlay2) sehingga file di layer atas menutupi file yang sama di layer bawah. Analogi buku juga tidak menjelaskan cache build: di Docker, mengubah satu instruksi membuat instruksi itu dan semua sesudahnya dibangun ulang. Dan menghentikan container (stop) tidak sama dengan mengembalikan buku; coretan di plastik tetap ada sampai container dihapus (rm).',
      'This analogy is not perfect. Image layers are not literally stacked like book pages: a storage driver (for example overlay2) merges them, so a file in an upper layer hides the same file in a lower layer. The book analogy also does not explain the build cache: in Docker, changing one instruction makes that instruction and everything after it rebuild. And stopping a container is not the same as returning the book; the scribbles on the plastic stay until the container is removed (rm).',
    ),
  },
  example: t(
    'Dockerfile: FROM node:22-alpine / WORKDIR /app / COPY package.json . / RUN npm ci / COPY . . / CMD ["node","server.js"]. Mengubah server.js saja: instruksi sampai RUN npm ci memakai cache (4 instruksi), COPY . . dan sesudahnya dibangun ulang. Mengubah package.json: hanya FROM dan WORKDIR memakai cache (2), jadi npm ci ikut dijalankan ulang. Container c1 dengan volume datavol menulis /data/db.txt dan /app/tmp/log.txt. Setelah docker stop lalu docker start, keduanya masih ada. Setelah docker rm c1, log.txt hilang, tetapi db.txt tetap di datavol dan terlihat oleh container baru c2 yang memakai datavol.',
    'Dockerfile: FROM node:22-alpine / WORKDIR /app / COPY package.json . / RUN npm ci / COPY . . / CMD ["node","server.js"]. Changing only server.js: instructions up to RUN npm ci use the cache (4 instructions), COPY . . and later are rebuilt. Changing package.json: only FROM and WORKDIR use the cache (2), so npm ci runs again too. Container c1 with the volume datavol writes /data/db.txt and /app/tmp/log.txt. After docker stop and docker start, both are still there. After docker rm c1, log.txt is gone, but db.txt stays in datavol and is visible to a new container c2 that uses datavol.',
  ),
  modelLimits: [
    t(
      'Tidak ada Docker sungguhan yang dijalankan. Container, layer, dan volume adalah model di memori; digest layer seperti L3-v1 adalah label buatan, bukan hash SHA-256 nyata.',
      'No real Docker runs. Containers, layers and volumes are an in-memory model; layer digests such as L3-v1 are made-up labels, not real SHA-256 hashes.',
    ),
    t(
      'Cache dihitung per instruksi, termasuk WORKDIR dan CMD yang hanya mengubah metadata. Docker nyata juga memeriksa checksum file yang disalin dan argumen build, dan bisa memakai cache dari registry.',
      'The cache is counted per instruction, including WORKDIR and CMD, which only change metadata. Real Docker also checks the checksums of copied files and build arguments, and can use a cache from a registry.',
    ),
    t(
      'Hanya ada satu volume bernama (datavol) yang selalu dipasang di /data. Bind mount, tmpfs, izin file, dan driver volume tidak dimodelkan.',
      'There is only one named volume (datavol), always mounted at /data. Bind mounts, tmpfs, file permissions and volume drivers are not modelled.',
    ),
    t(
      'Publish port (-p 8080:3000) hanya dicatat sebagai label; tidak ada lalu lintas jaringan. Ingat juga bahwa EXPOSE 3000 di Dockerfile hanya dokumentasi dan tidak mempublikasikan port.',
      'Port publishing (-p 8080:3000) is only recorded as a label; there is no network traffic. Remember too that EXPOSE 3000 in a Dockerfile is only documentation and does not publish the port.',
    ),
  ],
  lessons: [
    {
      id: 'demo',
      presetId: 'volume-persistence',
      title: t('Demo terpandu: hapus container, data tetap ada', 'Guided demo: remove the container, keep the data'),
      body: t(
        'Preset menjalankan empat langkah.\n\n1. docker run c1 dengan volume datavol di /data dan -p 8080:3000. Port 8080 di host diteruskan ke port 3000 di container.\n2. c1 menulis /data/db.txt (ke volume) dan /app/tmp/log.txt (ke writable layer). Sebelum langkah berikutnya, tebak file mana yang akan selamat.\n3. docker rm c1. Writable layer ikut terhapus, jadi log.txt hilang. Volume datavol tidak tersentuh.\n4. docker run c2 dengan datavol. c2 langsung melihat /data/db.txt yang ditulis c1.\n\nPelajarannya: anggap container sebagai sesuatu yang bisa dibuang kapan saja. Apa pun yang perlu bertahan, seperti isi database atau unggahan pengguna, harus disimpan di volume.',
        'The preset runs four steps.\n\n1. docker run c1 with the volume datavol at /data and -p 8080:3000. Port 8080 on the host is forwarded to port 3000 in the container.\n2. c1 writes /data/db.txt (into the volume) and /app/tmp/log.txt (into the writable layer). Before the next step, guess which file will survive.\n3. docker rm c1. The writable layer is deleted with it, so log.txt is gone. The volume datavol is untouched.\n4. docker run c2 with datavol. c2 immediately sees the /data/db.txt that c1 wrote.\n\nThe lesson: treat a container as something you can throw away at any time. Anything that must last, such as database contents or user uploads, belongs in a volume.',
      ),
    },
    {
      id: 'stop-vs-remove',
      presetId: 'volume-persistence',
      title: t('docker stop berbeda dengan docker rm', 'docker stop is not docker rm'),
      body: t(
        'Jalankan c1 tanpa volume, tulis file, lalu bandingkan dua jalur:\n\n- docker stop c1 lalu docker start c1: prosesnya berhenti dan berjalan lagi, tetapi writable layer tetap sama. Semua file, termasuk /data/db.txt, masih ada.\n- docker rm c1: container dan writable layer-nya dihapus. Tanpa volume, /data/db.txt ikut hilang.\n\nBanyak orang mengira stop menghapus data, atau sebaliknya mengira data di container aman selamanya. Keduanya keliru. Data di writable layer bertahan selama container masih ada, dan hilang saat container dihapus, misalnya saat Anda memperbarui image dan membuat container baru.',
        'Run c1 without a volume, write files, then compare two paths:\n\n- docker stop c1 then docker start c1: the process stops and runs again, but the writable layer stays the same. Every file, including /data/db.txt, is still there.\n- docker rm c1: the container and its writable layer are deleted. Without a volume, /data/db.txt is gone too.\n\nMany people think stop deletes data, or the reverse, that data in a container is safe forever. Both are wrong. Data in the writable layer lasts as long as the container exists, and disappears when the container is removed, for example when you update the image and create a new container.',
      ),
    },
    {
      id: 'layer-cache-order',
      presetId: 'layer-cache',
      title: t('Urutan Dockerfile menentukan cache', 'Dockerfile order decides the cache'),
      body: t(
        'Docker membangun image instruksi demi instruksi. Bila sebuah instruksi dan masukannya sama dengan build sebelumnya, hasilnya diambil dari cache. Begitu satu instruksi berubah, instruksi itu dan semua sesudahnya dibangun ulang.\n\nItulah alasan Dockerfile contoh menyalin package.json lebih dulu, menjalankan npm ci, baru menyalin sisa kode:\n\n- Ubah server.js: cache dipakai sampai RUN npm ci. Hanya COPY . . dan sesudahnya dibangun ulang. Build cepat.\n- Ubah package.json: COPY package.json berubah, jadi npm ci ikut dijalankan ulang. Build lambat, tetapi memang perlu karena dependensinya berubah.\n\nBila urutannya COPY . . lalu RUN npm ci, setiap perubahan satu baris kode akan memicu instalasi ulang semua dependensi.',
        'Docker builds an image one instruction at a time. If an instruction and its inputs match the previous build, the result is taken from the cache. Once one instruction changes, it and every instruction after it are rebuilt.\n\nThat is why the example Dockerfile copies package.json first, runs npm ci, and only then copies the rest of the code:\n\n- Change server.js: the cache is used up to RUN npm ci. Only COPY . . and later are rebuilt. The build is fast.\n- Change package.json: COPY package.json changes, so npm ci runs again. The build is slow, but it has to be, because the dependencies changed.\n\nIf the order were COPY . . then RUN npm ci, every one-line code change would trigger a reinstall of all dependencies.',
      ),
    },
    {
      id: 'ports-expose-publish',
      presetId: 'volume-persistence',
      title: t('EXPOSE tidak sama dengan publish', 'EXPOSE is not the same as publish'),
      body: t(
        'Aplikasi di container mendengarkan di port 3000. Agar bisa dibuka dari browser di host, port itu harus dipublikasikan saat docker run:\n\ndocker run -p 8080:3000 ...\n\nFormatnya host:container. Permintaan ke localhost:8080 di host diteruskan ke port 3000 di container.\n\nInstruksi EXPOSE 3000 di Dockerfile hanya dokumentasi: memberi tahu pembaca dan alat lain bahwa aplikasi memakai port 3000. EXPOSE saja tidak membuka port ke host. Kesalahan umum adalah menulis EXPOSE lalu bingung mengapa localhost:3000 tidak bisa dibuka.',
        'The app inside the container listens on port 3000. To open it from a browser on the host, that port must be published at docker run:\n\ndocker run -p 8080:3000 ...\n\nThe format is host:container. Requests to localhost:8080 on the host are forwarded to port 3000 in the container.\n\nThe EXPOSE 3000 instruction in a Dockerfile is only documentation: it tells readers and other tools that the app uses port 3000. EXPOSE on its own does not open the port to the host. A common mistake is writing EXPOSE and then wondering why localhost:3000 will not open.',
      ),
    },
  ],
  commonMistakes: [
    {
      id: 'data-in-writable-layer',
      mistake: t(
        'Menyimpan file database di dalam container tanpa volume.',
        'Storing database files inside a container without a volume.',
      ),
      why: t(
        'Selama container hanya di-stop dan di-start, datanya terlihat aman.',
        'As long as the container is only stopped and started, the data looks safe.',
      ),
      fix: t(
        'Pasang volume bernama di folder data. Saat container diganti (rm lalu run dengan image baru), datanya tetap ada di volume.',
        'Mount a named volume on the data folder. When the container is replaced (rm, then run with a new image), the data stays in the volume.',
      ),
    },
    {
      id: 'copy-all-before-install',
      mistake: t(
        'Menulis COPY . . sebelum RUN npm ci.',
        'Writing COPY . . before RUN npm ci.',
      ),
      why: t(
        'Menyalin semua sekaligus terasa lebih sederhana.',
        'Copying everything at once feels simpler.',
      ),
      fix: t(
        'Salin package.json (dan lockfile) dulu, jalankan npm ci, lalu salin sisa kode. Perubahan kode tidak lagi membatalkan cache instalasi dependensi.',
        'Copy package.json (and the lockfile) first, run npm ci, then copy the rest of the code. Code changes no longer invalidate the dependency install cache.',
      ),
    },
    {
      id: 'expose-publishes',
      mistake: t(
        'Mengira EXPOSE 3000 sudah membuat aplikasi bisa dibuka dari host.',
        'Thinking EXPOSE 3000 already makes the app reachable from the host.',
      ),
      why: t(
        'Kata "expose" terdengar seperti "membuka ke luar".',
        'The word "expose" sounds like "open to the outside".',
      ),
      fix: t(
        'Publikasikan port saat menjalankan container: docker run -p 8080:3000. EXPOSE hanya dokumentasi.',
        'Publish the port when running the container: docker run -p 8080:3000. EXPOSE is only documentation.',
      ),
    },
  ],
  challenges: [
    {
      id: 'f04-ch-volume-survives',
      kind: 'concept',
      difficulty: 'beginner',
      presetId: 'volume-persistence',
      title: t('Data selamat setelah container dihapus', 'Data survives the container’s removal'),
      scenario: t(
        'Aplikasi absensi kampus berjalan di container. Anda perlu memperbarui image, yang berarti container lama dihapus dan container baru dibuat. Data absensi tidak boleh hilang.',
        'The campus attendance app runs in a container. You need to update the image, which means the old container is removed and a new one is created. The attendance data must not be lost.',
      ),
      prediction: t(
        'Bila c1 menulis /data/db.txt ke volume datavol lalu dihapus, apakah container baru c2 dengan datavol bisa melihat file itu? Bagaimana dengan /app/tmp/log.txt?',
        'If c1 writes /data/db.txt to the volume datavol and is then removed, can a new container c2 with datavol see that file? What about /app/tmp/log.txt?',
      ),
      mission: t(
        'Pastikan c1 sudah dihapus, c2 berjalan dengan volume datavol, dan /data/db.txt masih ada di volume.',
        'Make sure c1 has been removed, c2 runs with the volume datavol, and /data/db.txt is still in the volume.',
      ),
      hints: [
        t(
          'c1 harus dijalankan dengan volume, kalau tidak db.txt hanya ditulis ke writable layer-nya.',
          'c1 must run with the volume, otherwise db.txt is only written to its writable layer.',
        ),
        t(
          'Volume tidak ikut terhapus saat container dihapus.',
          'A volume is not deleted when a container is removed.',
        ),
        t(
          'Jalankan langkah terpandu: run c1 (dengan volume) → tulis file → rm c1 → run c2 (dengan volume).',
          'Run the guided steps: run c1 (with volume) → write files → rm c1 → run c2 (with volume).',
        ),
      ],
      acceptance: t(
        'c1 tidak ada lagi, c2 memakai datavol, dan /data/db.txt ada di datavol.',
        'c1 no longer exists, c2 uses datavol, and /data/db.txt is in datavol.',
      ),
      discussion: t(
        'Jawaban prediksi: c2 melihat db.txt karena file itu ada di volume, tetapi log.txt hilang bersama writable layer c1. Pola ini dipakai setiap kali image diperbarui: container dianggap sekali pakai, data disimpan di volume. Volume bukan cadangan: bila volume dihapus atau disk rusak, data tetap hilang, jadi backup tetap perlu.',
        'Prediction answer: c2 sees db.txt because that file is in the volume, but log.txt is gone with c1’s writable layer. This pattern is used every time an image is updated: containers are disposable, data lives in volumes. A volume is not a backup: if the volume is deleted or the disk fails, the data is still lost, so backups are still needed.',
      ),
    },
    {
      id: 'f04-ch-layer-cache',
      kind: 'application',
      difficulty: 'intermediate',
      presetId: 'layer-cache',
      title: t('Build ulang tanpa mengulang npm ci', 'Rebuild without re-running npm ci'),
      scenario: t(
        'Anda memperbaiki satu baris di server.js. Teman Anda mengeluh setiap build ulang memakan waktu lama karena npm ci selalu berjalan lagi.',
        'You fixed one line in server.js. Your friend complains that every rebuild takes a long time because npm ci always runs again.',
      ),
      mission: t(
        'Build ulang image sehingga RUN npm ci memakai cache, sementara COPY . . dibangun ulang.',
        'Rebuild the image so that RUN npm ci uses the cache while COPY . . is rebuilt.',
      ),
      hints: [
        t(
          'Perubahan pada satu instruksi membatalkan cache instruksi itu dan semua sesudahnya.',
          'A change to one instruction invalidates the cache for it and everything after it.',
        ),
        t(
          'File mana yang hanya disalin oleh COPY . . tetapi tidak oleh COPY package.json .?',
          'Which file is copied only by COPY . . and not by COPY package.json .?',
        ),
        t(
          'Build ulang dengan server.js sebagai file yang berubah. Hasilnya 4 instruksi memakai cache, termasuk RUN npm ci.',
          'Rebuild with server.js as the changed file. The result is 4 instructions from the cache, including RUN npm ci.',
        ),
      ],
      acceptance: t(
        'Pada build terakhir, layer RUN npm ci berasal dari cache dan layer COPY . . tidak.',
        'In the latest build, the RUN npm ci layer comes from the cache and the COPY . . layer does not.',
      ),
      discussion: t(
        'Mengubah server.js hanya memengaruhi COPY . ., jadi npm ci tetap dari cache dan build cepat. Bila package.json yang berubah, cache hanya sampai WORKDIR dan npm ci harus berjalan lagi, yang memang benar karena dependensinya berubah. Keluhan teman Anda biasanya muncul karena Dockerfile-nya menyalin semua kode sebelum menginstal dependensi; menukar urutannya menyelesaikan masalah itu.',
        'Changing server.js only affects COPY . ., so npm ci stays cached and the build is fast. If package.json changed instead, the cache only reaches WORKDIR and npm ci must run again, which is correct because the dependencies changed. Your friend’s complaint usually comes from a Dockerfile that copies all the code before installing dependencies; swapping the order fixes it.',
      ),
    },
  ],
  quiz: [
    {
      id: 'f04-q1-rm-volume',
      prompt: t(
        'Container c1 menulis /data/db.txt (di volume datavol) dan /app/tmp/log.txt. Setelah docker rm c1, file mana yang masih ada?',
        'Container c1 wrote /data/db.txt (in the volume datavol) and /app/tmp/log.txt. After docker rm c1, which file still exists?',
      ),
      options: [
        {
          id: 'a',
          text: t('Keduanya', 'Both'),
          feedback: t(
            'log.txt ada di writable layer, yang ikut terhapus bersama container.',
            'log.txt lives in the writable layer, which is deleted with the container.',
          ),
        },
        {
          id: 'b',
          text: t('Hanya /app/tmp/log.txt', 'Only /app/tmp/log.txt'),
          feedback: t(
            'Kebalikannya. Volume yang bertahan, writable layer yang hilang.',
            'It is the other way round. The volume survives, the writable layer is gone.',
          ),
        },
        {
          id: 'c',
          text: t('Hanya /data/db.txt di volume datavol', 'Only /data/db.txt in the volume datavol'),
          feedback: t(
            'Benar. Volume hidup terpisah dari container.',
            'Correct. A volume lives separately from the container.',
          ),
        },
        {
          id: 'd',
          text: t('Tidak ada, semuanya terhapus', 'Neither, everything is deleted'),
          feedback: t(
            'docker rm tidak menghapus volume bernama.',
            'docker rm does not delete named volumes.',
          ),
        },
      ],
      correctOptionId: 'c',
      explanation: t(
        'docker rm menghapus container dan writable layer-nya. Volume bernama seperti datavol tidak ikut terhapus, sehingga /data/db.txt bisa dipakai container baru yang memasang volume yang sama.',
        'docker rm deletes the container and its writable layer. A named volume such as datavol is not deleted, so /data/db.txt can be used by a new container that mounts the same volume.',
      ),
    },
    {
      id: 'f04-q2-cache-package-json',
      prompt: t(
        'Pada Dockerfile contoh, Anda mengubah package.json lalu build ulang. Instruksi mana yang memakai cache?',
        'In the example Dockerfile, you change package.json and rebuild. Which instructions use the cache?',
      ),
      options: [
        {
          id: 'a',
          text: t('Semua instruksi', 'Every instruction'),
          feedback: t(
            'COPY package.json . berubah, jadi cache berhenti di situ.',
            'COPY package.json . has changed, so the cache stops there.',
          ),
        },
        {
          id: 'b',
          text: t('FROM sampai RUN npm ci', 'FROM through RUN npm ci'),
          feedback: t(
            'Itu yang terjadi bila hanya server.js yang berubah.',
            'That is what happens when only server.js changes.',
          ),
        },
        {
          id: 'c',
          text: t('Hanya COPY . .', 'Only COPY . .'),
          feedback: t(
            'Cache bekerja dari atas ke bawah. Instruksi sesudah perubahan tidak bisa memakai cache.',
            'The cache works top-down. Instructions after a change cannot use the cache.',
          ),
        },
        {
          id: 'd',
          text: t('Hanya FROM dan WORKDIR', 'Only FROM and WORKDIR'),
          feedback: t(
            'Benar. COPY package.json berubah, jadi npm ci dan sesudahnya dibangun ulang.',
            'Correct. COPY package.json changed, so npm ci and later are rebuilt.',
          ),
        },
      ],
      correctOptionId: 'd',
      explanation: t(
        'Cache dipakai berurutan dari atas sampai instruksi pertama yang berubah. Mengubah package.json membuat COPY package.json . berbeda, sehingga RUN npm ci, COPY . ., dan CMD juga dibangun ulang. Itu wajar, karena dependensi memang perlu diinstal ulang.',
        'The cache is used in order from the top until the first changed instruction. Changing package.json makes COPY package.json . different, so RUN npm ci, COPY . . and CMD are rebuilt too. That is expected, because the dependencies really need reinstalling.',
      ),
    },
    {
      id: 'f04-q3-expose',
      prompt: t(
        'Dockerfile berisi EXPOSE 3000 dan container dijalankan dengan docker run tanpa -p. Bisakah browser di host membuka localhost:3000?',
        'A Dockerfile contains EXPOSE 3000 and the container is run with docker run without -p. Can a browser on the host open localhost:3000?',
      ),
      options: [
        {
          id: 'a',
          text: t('Bisa, karena EXPOSE membuka port', 'Yes, because EXPOSE opens the port'),
          feedback: t(
            'EXPOSE hanya dokumentasi; ia tidak mempublikasikan port.',
            'EXPOSE is only documentation; it does not publish the port.',
          ),
        },
        {
          id: 'b',
          text: t('Tidak bisa; port harus dipublikasikan, misalnya -p 3000:3000', 'No; the port must be published, for example -p 3000:3000'),
          feedback: t(
            'Benar. Publish dilakukan saat docker run.',
            'Correct. Publishing happens at docker run.',
          ),
        },
        {
          id: 'c',
          text: t('Bisa, tetapi hanya di port 8080', 'Yes, but only on port 8080'),
          feedback: t(
            '8080 hanya contoh port host di -p 8080:3000. Tanpa -p, tidak ada port host.',
            '8080 is just an example host port in -p 8080:3000. Without -p there is no host port.',
          ),
        },
        {
          id: 'd',
          text: t('Bisa, asalkan container memakai volume', 'Yes, as long as the container uses a volume'),
          feedback: t(
            'Volume mengurus data, bukan jaringan.',
            'Volumes handle data, not networking.',
          ),
        },
      ],
      correctOptionId: 'b',
      explanation: t(
        'EXPOSE mencatat port yang dipakai aplikasi. Untuk menerima permintaan dari host, jalankan docker run -p host:container, misalnya -p 8080:3000 agar localhost:8080 diteruskan ke port 3000 di container.',
        'EXPOSE records the port the app uses. To accept requests from the host, run docker run -p host:container, for example -p 8080:3000 so localhost:8080 is forwarded to port 3000 in the container.',
      ),
    },
    {
      id: 'f04-q4-stop-start',
      prompt: t(
        'Container tanpa volume menulis file, lalu dijalankan docker stop dan docker start. Apa yang terjadi pada file itu?',
        'A container without a volume writes a file, then docker stop and docker start are run. What happens to that file?',
      ),
      options: [
        {
          id: 'a',
          text: t('Masih ada, karena writable layer tetap disimpan', 'It is still there, because the writable layer is kept'),
          feedback: t(
            'Benar. Writable layer baru hilang saat container dihapus.',
            'Correct. The writable layer is only lost when the container is removed.',
          ),
        },
        {
          id: 'b',
          text: t('Hilang, karena stop menghapus semua perubahan', 'It is gone, because stop discards all changes'),
          feedback: t(
            'stop hanya menghentikan proses. Penghapusan terjadi saat docker rm.',
            'stop only ends the process. Deletion happens at docker rm.',
          ),
        },
        {
          id: 'c',
          text: t('Pindah ke image, sehingga container baru juga melihatnya', 'It moves into the image, so new containers see it too'),
          feedback: t(
            'Image tidak pernah berubah karena container menulis file.',
            'An image never changes because a container wrote a file.',
          ),
        },
        {
          id: 'd',
          text: t('Pindah ke volume otomatis', 'It moves into a volume automatically'),
          feedback: t(
            'Docker tidak memindahkan file ke volume sendiri. Volume harus dipasang sejak docker run.',
            'Docker does not move files into a volume by itself. The volume must be mounted at docker run.',
          ),
        },
      ],
      correctOptionId: 'a',
      explanation: t(
        'stop dan start memakai container yang sama, jadi writable layer-nya utuh. Data baru hilang saat container dihapus dengan docker rm. Karena container sering diganti saat memperbarui image, data penting tetap harus di volume.',
        'stop and start reuse the same container, so its writable layer stays intact. Data is only lost when the container is deleted with docker rm. Because containers are often replaced when updating an image, important data still belongs in a volume.',
      ),
    },
  ],
  glossary: [
    {
      id: 'image',
      term: t('Image', 'Image'),
      definition: t(
        'Paket read-only berisi layer filesystem dan metadata, dipakai sebagai cetakan container.',
        'A read-only package of filesystem layers and metadata, used as the template for containers.',
      ),
    },
    {
      id: 'writable-layer',
      term: t('Writable layer', 'Writable layer'),
      definition: t(
        'Layer tulis milik satu container; bertahan saat stop, hilang saat container dihapus.',
        'A container’s own write layer; it survives a stop and is lost when the container is removed.',
      ),
    },
    {
      id: 'named-volume',
      term: t('Volume bernama', 'Named volume'),
      definition: t(
        'Penyimpanan yang dikelola Docker secara terpisah dari container, sehingga datanya bertahan setelah container dihapus.',
        'Storage managed by Docker separately from containers, so its data survives a container’s removal.',
      ),
    },
    {
      id: 'build-cache',
      term: t('Cache build', 'Build cache'),
      definition: t(
        'Hasil instruksi Dockerfile yang dipakai ulang bila instruksi dan masukannya tidak berubah.',
        'Dockerfile instruction results reused when the instruction and its inputs are unchanged.',
      ),
    },
    {
      id: 'port-publishing',
      term: t('Publish port', 'Port publishing'),
      definition: t(
        'Meneruskan port host ke port container dengan -p host:container saat docker run.',
        'Forwarding a host port to a container port with -p host:container at docker run.',
      ),
    },
  ],
  sources: [
    {
      id: 'docker-image-layers', title: 'Docker Docs: Understanding the image layers',
      url: 'https://docs.docker.com/get-started/docker-concepts/building-images/understanding-image-layers/', version: 'living document', accessedOn: ACCESSED_ON,
    },
    {
      id: 'docker-volumes', title: 'Docker Docs: Volumes',
      url: 'https://docs.docker.com/engine/storage/volumes/', version: 'living document', accessedOn: ACCESSED_ON,
    },
    {
      id: 'docker-build-cache', title: 'Docker Docs: Docker build cache',
      url: 'https://docs.docker.com/build/cache/', version: 'living document', accessedOn: ACCESSED_ON,
    },
  ],
  pseudocode: [
    'rebuild(changed): firstChanged = (changed == "server.js") ? COPY . . : COPY package.json .',
    '  every instruction before firstChanged -> from cache; firstChanged and after -> rebuilt',
    'run(id, withVolume): container = { writableLayer: {}, volume: withVolume ? "datavol" : none }',
    'write(id): /app/tmp/log.txt -> writableLayer; /data/db.txt -> volume if mounted, else writableLayer',
    'stop/start: writableLayer kept',
    'rm(id): container and writableLayer deleted; volumes untouched',
  ],
  messages,
};
