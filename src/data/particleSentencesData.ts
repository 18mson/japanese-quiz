// src/data/particleSentencesData.ts
// Bank Soal Kuis Pengisian Partikel Bahasa Jepang (N5 - Minna no Nihongo Bab 1-25)
// Mendukung variasi partikel ganda yang sah (misal [へ/に], [に/と], [を/が]).

export interface ParticleQuestionItem {
  id: string;
  chapter: number;
  sentenceBefore: string;
  sentenceAfter: string;
  correctParticles: string[]; // Semua partikel yang sah diterima sebagai BENAR
  primaryParticle: string;
  distractors: string[];      // 3 partikel pengecoh untuk pilihan ganda
  meaning: string;
  romaji: string;
  explanation: string;
}

export const PARTICLE_QUESTIONS: ParticleQuestionItem[] = [
  // --- Bab 1: は, も, の, か ---
  {
    id: 'pq_1_1',
    chapter: 1,
    sentenceBefore: 'わたし',
    sentenceAfter: 'マイク・ミラーです。',
    correctParticles: ['は'],
    primaryParticle: 'は',
    distractors: ['が', 'を', 'に'],
    meaning: 'Saya adalah Mike Miller.',
    romaji: 'Watashi [wa] Maiku Miraa desu.',
    explanation: 'Partikel は (wa) berfungsi sebagai penanda topik atau subjek utama dalam kalimat nominal.'
  },
  {
    id: 'pq_1_2',
    chapter: 1,
    sentenceBefore: 'サントスさん',
    sentenceAfter: 'かいしゃいんですか。',
    correctParticles: ['は'],
    primaryParticle: 'は',
    distractors: ['の', 'も', 'で'],
    meaning: 'Apakah Sdr. Santos seorang karyawan perusahaan?',
    romaji: 'Santosu-san [wa] kaishain desu ka.',
    explanation: 'Partikel は (wa) menandai topik yang ditanyakan.'
  },
  {
    id: 'pq_1_3',
    chapter: 1,
    sentenceBefore: 'ミラーさんは アメリカ人です。サントスさん',
    sentenceAfter: 'アメリカ人ですか。',
    correctParticles: ['も'],
    primaryParticle: 'も',
    distractors: ['は', 'の', 'が'],
    meaning: 'Miller orang Amerika. Apakah Santos juga orang Amerika?',
    romaji: 'Miraa-san wa Amerikajin desu. Santosu-san [mo] Amerikajin desu ka.',
    explanation: 'Partikel も (mo) berarti "juga/pula", menggantikan は ketika predikatnya sama.'
  },
  {
    id: 'pq_1_4',
    chapter: 1,
    sentenceBefore: 'ミラさんは IMC',
    sentenceAfter: 'しゃいんです。',
    correctParticles: ['の'],
    primaryParticle: 'の',
    distractors: ['は', 'で', 'に'],
    meaning: 'Miller adalah karyawan perusahaan IMC.',
    romaji: 'Miraa-san wa IMC [no] shain desu.',
    explanation: 'Partikel の (no) menghubungkan dua kata benda untuk menunjukkan kepemilikan atau afiliasi/instansi.'
  },

  // --- Bab 2: の, は, か ---
  {
    id: 'pq_2_1',
    chapter: 2,
    sentenceBefore: 'これ',
    sentenceAfter: 'わたしのかさです。',
    correctParticles: ['は'],
    primaryParticle: 'は',
    distractors: ['が', 'を', 'の'],
    meaning: 'Ini adalah payung saya.',
    romaji: 'Kore [wa] watashi no kasa desu.',
    explanation: 'Partikel は (wa) menandai kata tunjuk benda (これ) sebagai topik kalimat.'
  },
  {
    id: 'pq_2_2',
    chapter: 2,
    sentenceBefore: 'それ',
    sentenceAfter: 'だれのノートですか。',
    correctParticles: ['は'],
    primaryParticle: 'は',
    distractors: ['が', 'も', 'に'],
    meaning: 'Itu buku catatan milik siapa?',
    romaji: 'Sore [wa] dare no nooto desu ka.',
    explanation: 'Partikel は (wa) menandai それ sebagai topik dalam kalimat tanya kepemilikan.'
  },
  {
    id: 'pq_2_3',
    chapter: 2,
    sentenceBefore: 'この本は わたし',
    sentenceAfter: 'です。',
    correctParticles: ['の'],
    primaryParticle: 'の',
    distractors: ['は', 'に', 'も'],
    meaning: 'Buku ini adalah milik saya.',
    romaji: 'Kono hon wa watashi [no] desu.',
    explanation: 'Partikel の dapat berdiri sendiri di akhir untuk menggantikan kata benda kepemilikan (わたしの = milik saya).'
  },

  // --- Bab 3: は, の, も, に ---
  {
    id: 'pq_3_1',
    chapter: 3,
    sentenceBefore: 'トイレ',
    sentenceAfter: 'あそこです。',
    correctParticles: ['は'],
    primaryParticle: 'は',
    distractors: ['が', 'に', 'で'],
    meaning: 'Toilet ada di sebelah sana.',
    romaji: 'Toire [wa] asoko desu.',
    explanation: 'Partikel は (wa) menandai lokasi keberadaan tempat.'
  },
  {
    id: 'pq_3_2',
    chapter: 3,
    sentenceBefore: 'これは 日本',
    sentenceAfter: 'くるまです。',
    correctParticles: ['の'],
    primaryParticle: 'の',
    distractors: ['は', 'で', 'に'],
    meaning: 'Ini adalah mobil buatan Jepang.',
    romaji: 'Kore wa Nihon [no] kuruma desu.',
    explanation: 'Partikel の (no) menyatakan negara asal/produsen dari suatu benda.'
  },

  // --- Bab 4: に, から, まで, と ---
  {
    id: 'pq_4_1',
    chapter: 4,
    sentenceBefore: 'まいあさ ６時',
    sentenceAfter: 'おきます。',
    correctParticles: ['に'],
    primaryParticle: 'に',
    distractors: ['で', 'を', 'へ'],
    meaning: 'Setiap pagi bangun pada jam 6.',
    romaji: 'Maiasa 6-ji [ni] okimasu.',
    explanation: 'Partikel に (ni) menandai titik waktu spesifik yang memuat angka jam/tanggal terjadinya suatu kegiatan.'
  },
  {
    id: 'pq_4_2',
    chapter: 4,
    sentenceBefore: 'ぎんこうは ９時',
    sentenceAfter: '３時までです。',
    correctParticles: ['から'],
    primaryParticle: 'から',
    distractors: ['に', 'まで', 'で'],
    meaning: 'Bank buka dari jam 9 sampai jam 3.',
    romaji: 'Ginkou wa 9-ji [kara] 3-ji made desu.',
    explanation: 'Partikel から (kara) menandai titik awal waktu ("dari").'
  },
  {
    id: 'pq_4_3',
    chapter: 4,
    sentenceBefore: 'ひるやすみは １２時半',
    sentenceAfter: 'です。',
    correctParticles: ['から', 'まで'],
    primaryParticle: 'から',
    distractors: ['に', 'で', 'を'],
    meaning: 'Istirahat siang mulai dari jam 12:30 (atau sampai jam 12:30).',
    romaji: 'Hiruyasumi wa 12-jihan [kara / made] desu.',
    explanation: 'Bisa menggunakan から (mulai dari) atau まで (sampai) tergantung konteks batas jam istirahat.'
  },
  {
    id: 'pq_4_4',
    chapter: 4,
    sentenceBefore: 'ぎんこうの やすみは どようび',
    sentenceAfter: 'にちようびです。',
    correctParticles: ['と'],
    primaryParticle: 'と',
    distractors: ['も', 'や', 'の'],
    meaning: 'Libur bank adalah hari Sabtu dan hari Minggu.',
    romaji: 'Ginkou no yasumi wa doyoubi [to] nichiyoubi desu.',
    explanation: 'Partikel と (to) menghubungkan kata benda secara lengkap ("dan").'
  },

  // --- Bab 5: へ / に (Arah Gerak), で (Kendaraan), と (Teman) ---
  {
    id: 'pq_5_1',
    chapter: 5,
    sentenceBefore: 'あした とうきょう',
    sentenceAfter: 'いきます。',
    correctParticles: ['へ', 'に'],
    primaryParticle: 'へ',
    distractors: ['で', 'を', 'から'],
    meaning: 'Besok pergi ke Tokyo.',
    romaji: 'Ashita Toukyou [e / ni] ikimasu.',
    explanation: 'Arah tujuan pergerakan kata kerja 行きます / 来ます / 帰ります dapat menggunakan partikel へ (e) atau に (ni).'
  },
  {
    id: 'pq_5_2',
    chapter: 5,
    sentenceBefore: 'らいしゅう 日本',
    sentenceAfter: 'きます。',
    correctParticles: ['へ', 'に'],
    primaryParticle: 'へ',
    distractors: ['で', 'を', 'から'],
    meaning: 'Minggu depan datang ke Jepang.',
    romaji: 'Raishuu Nihon [e / ni] kimasu.',
    explanation: 'Partikel へ (e) maupun に (ni) sama-sama sah menandai tempat tujuan kedatangan.'
  },
  {
    id: 'pq_5_3',
    chapter: 5,
    sentenceBefore: 'わたしは 電車',
    sentenceAfter: 'うちへ かえります。',
    correctParticles: ['で'],
    primaryParticle: 'で',
    distractors: ['に', 'へ', 'を'],
    meaning: 'Saya pulang ke rumah naik kereta listrik.',
    romaji: 'Watashi wa densha [de] uchi e kaerimasu.',
    explanation: 'Partikel で (de) menandai sarana transportasi atau kendaraan yang dinaiki.'
  },
  {
    id: 'pq_5_4',
    chapter: 5,
    sentenceBefore: 'かぞく',
    sentenceAfter: '日本へ きました。',
    correctParticles: ['と'],
    primaryParticle: 'と',
    distractors: ['に', 'で', 'を'],
    meaning: 'Datang ke Jepang bersama keluarga.',
    romaji: 'Kazoku [to] Nihon e kimashita.',
    explanation: 'Partikel と (to) menandai orang atau pihak yang menyertai dalam melakukan aktivitas ("bersama").'
  },

  // --- Bab 6: を (Objek), で (Tempat Kegiatan), ませんか / ましょう ---
  {
    id: 'pq_6_1',
    chapter: 6,
    sentenceBefore: 'ごはん',
    sentenceAfter: 'たべます。',
    correctParticles: ['を'],
    primaryParticle: 'を',
    distractors: ['が', 'に', 'で'],
    meaning: 'Makan nasi.',
    romaji: 'Gohan [o] tabemasu.',
    explanation: 'Partikel を (ditulis wo, dibaca o) menandai objek langsung dari kata kerja transitif.'
  },
  {
    id: 'pq_6_2',
    chapter: 6,
    sentenceBefore: 'みず',
    sentenceAfter: 'のみます。',
    correctParticles: ['を'],
    primaryParticle: 'を',
    distractors: ['が', 'に', 'で'],
    meaning: 'Minum air.',
    romaji: 'Mizu [o] nomimasu.',
    explanation: 'Partikel を (o) menandai air sebagai objek yang diminum.'
  },
  {
    id: 'pq_6_3',
    chapter: 6,
    sentenceBefore: 'レストラン',
    sentenceAfter: 'ひるごはんを たべます。',
    correctParticles: ['で'],
    primaryParticle: 'で',
    distractors: ['に', 'へ', 'を'],
    meaning: 'Makan siang di restoran.',
    romaji: 'Resutoran [de] hirugohan o tabemasu.',
    explanation: 'Partikel で (de) menandai tempat terjadinya suatu aktivitas aktif.'
  },
  {
    id: 'pq_6_4',
    chapter: 6,
    sentenceBefore: 'いっしょに きょうとへ いき',
    sentenceAfter: 'か。',
    correctParticles: ['ません'],
    primaryParticle: 'ません',
    distractors: ['ます', 'たい', 'ましょう'],
    meaning: 'Maukah pergi ke Kyoto bersama-sama?',
    romaji: 'Issho ni Kyouto e iki[masen] ka.',
    explanation: 'Pola 〜ませんか (masen ka) digunakan untuk mengajak lawan bicara secara sopan.'
  },

  // --- Bab 7: で (Alat/Bahasa), に (Pemberian/Penerimaan) ---
  {
    id: 'pq_7_1',
    chapter: 7,
    sentenceBefore: 'はし',
    sentenceAfter: 'ごはんを たべます。',
    correctParticles: ['で'],
    primaryParticle: 'で',
    distractors: ['に', 'を', 'と'],
    meaning: 'Makan nasi menggunakan sumpit.',
    romaji: 'Hashi [de] gohan o tabemasu.',
    explanation: 'Partikel で (de) menandai alat, perkakas, atau sarana yang digunakan.'
  },
  {
    id: 'pq_7_2',
    chapter: 7,
    sentenceBefore: 'にほんご',
    sentenceAfter: 'レポートを かきます。',
    correctParticles: ['で'],
    primaryParticle: 'で',
    distractors: ['に', 'を', 'は'],
    meaning: 'Menulis laporan dalam bahasa Jepang.',
    romaji: 'Nihongo [de] repooto o kakimasu.',
    explanation: 'Partikel で (de) menandai bahasa atau media yang dipakai untuk menghasilkan sesuatu.'
  },
  {
    id: 'pq_7_3',
    chapter: 7,
    sentenceBefore: '山田さん',
    sentenceAfter: 'はなを あげます。',
    correctParticles: ['に'],
    primaryParticle: 'に',
    distractors: ['で', 'を', 'へ'],
    meaning: 'Memberikan bunga kepada Sdr. Yamada.',
    romaji: 'Yamada-san [ni] hana o agemasu.',
    explanation: 'Partikel に (ni) menandai pihak penerima dalam kata kerja memberi (あげます).'
  },
  {
    id: 'pq_7_4',
    chapter: 7,
    sentenceBefore: '先生',
    sentenceAfter: 'ほんを もらいました。',
    correctParticles: ['に', 'から'],
    primaryParticle: 'に',
    distractors: ['で', 'を', 'へ'],
    meaning: 'Menerima buku dari guru.',
    romaji: 'Sensei [ni / kara] hon o moraimashita.',
    explanation: 'Pemberi pada kata kerja もらいました dapat ditandai dengan partikel に (ni) maupun から (kara).'
  },

  // --- Bab 8: Kata Sifat (na/i) ---
  {
    id: 'pq_8_1',
    chapter: 8,
    sentenceBefore: 'ふじさんは たかい やま',
    sentenceAfter: 'です。',
    correctParticles: ['な', 'の', ''],
    primaryParticle: 'な',
    distractors: ['に', 'で', 'を'],
    meaning: 'Gunung Fuji adalah gunung yang tinggi (tidak memakai partikel antara adj-i dan kata benda).',
    romaji: 'Fujisan wa takai yama desu.',
    explanation: 'Kata sifat-i langsung menerangkan kata benda tanpa partikel perantara.'
  },
  {
    id: 'pq_8_2',
    chapter: 8,
    sentenceBefore: 'ワット先生は しんせつ',
    sentenceAfter: 'せんせいです。',
    correctParticles: ['な'],
    primaryParticle: 'な',
    distractors: ['の', 'に', 'で'],
    meaning: 'Pak Watt adalah guru yang ramah.',
    romaji: 'Watto-sensei wa shinsetsu [na] sensei desu.',
    explanation: 'Kata sifat-na memerlukan partikel な (na) ketika menerangkan kata benda di belakangnya.'
  },

  // --- Bab 9: が (Objek Kesukaan, Kemampuan, Kepemilikan), から (Alasan) ---
  {
    id: 'pq_9_1',
    chapter: 9,
    sentenceBefore: 'わたしは イタリアりょうり',
    sentenceAfter: 'すきです。',
    correctParticles: ['が'],
    primaryParticle: 'が',
    distractors: ['を', 'は', 'に'],
    meaning: 'Saya suka masakan Italia.',
    romaji: 'Watashi wa Itaria-ryouri [ga] suki desu.',
    explanation: 'Objek kesukaan (好き), kebencian (嫌い), dan kemahiran (上手/下手) wajib ditandai dengan partikel が (ga).'
  },
  {
    id: 'pq_9_2',
    chapter: 9,
    sentenceBefore: '日本語',
    sentenceAfter: 'わかりますか。',
    correctParticles: ['が'],
    primaryParticle: 'が',
    distractors: ['を', 'で', 'に'],
    meaning: 'Apakah mengerti bahasa Jepang?',
    romaji: 'Nihongo [ga] wakarimasu ka.',
    explanation: 'Kata kerja pemahaman (わかります) dan kemampuan (できます) menggunakan partikel が untuk menandai objeknya.'
  },
  {
    id: 'pq_9_3',
    chapter: 9,
    sentenceBefore: 'じかんが ありません',
    sentenceAfter: '、テレビを みません。',
    correctParticles: ['から'],
    primaryParticle: 'から',
    distractors: ['ので', 'けど', 'が'],
    meaning: 'Karena tidak ada waktu, tidak menonton TV.',
    romaji: 'Jikan ga arimasen [kara], terebi o mimasen.',
    explanation: 'Partikel から (kara) di akhir klausa menyatakan alasan atau sebab ("karena").'
  },

  // --- Bab 10: に (Lokasi Ada), が (Subjek Ada) ---
  {
    id: 'pq_10_1',
    chapter: 10,
    sentenceBefore: 'あそこに コンビニ',
    sentenceAfter: 'あります。',
    correctParticles: ['が'],
    primaryParticle: 'が',
    distractors: ['は', 'を', 'に'],
    meaning: 'Di sana ada minimarket.',
    romaji: 'Asoko ni konbini [ga] arimasu.',
    explanation: 'Benda mati yang keberadaannya dinyatakan dengan あります ditandai dengan partikel が (ga).'
  },
  {
    id: 'pq_10_2',
    chapter: 10,
    sentenceBefore: 'へや',
    sentenceAfter: 'だれが いますか。',
    correctParticles: ['に'],
    primaryParticle: 'に',
    distractors: ['で', 'へ', 'を'],
    meaning: 'Di kamar ada siapa?',
    romaji: 'Heya [ni] dare ga imasu ka.',
    explanation: 'Partikel に (ni) menandai lokasi tempat keberadaan suatu makhluk hidup (います) atau benda (あります).'
  },
  {
    id: 'pq_10_3',
    chapter: 10,
    sentenceBefore: 'つくえの うえ',
    sentenceAfter: 'しゃしんが あります。',
    correctParticles: ['に'],
    primaryParticle: 'に',
    distractors: ['で', 'へ', 'を'],
    meaning: 'Di atas meja ada foto.',
    romaji: 'Tsukue no ue [ni] shashin ga arimasu.',
    explanation: 'Posisi/posisi relatif (kata benda + の + posisi) diikuti partikel に untuk menyatakan letak keberadaan.'
  },

  // --- Bab 11: Counter / Bilangan ---
  {
    id: 'pq_11_1',
    chapter: 11,
    sentenceBefore: 'りんごを ４つ',
    sentenceAfter: 'かいました。',
    correctParticles: [''],
    primaryParticle: '',
    distractors: ['を', 'に', 'で'],
    meaning: 'Membeli apel 4 buah (kata bilangan langsung diletakkan tanpa partikel tambahan setelah kata bantu bilangan).',
    romaji: 'Ringo o 4-tsu kaimashita.',
    explanation: 'Kata bilangan/counter diletakkan langsung sebelum kata kerja tanpa partikel perantara.'
  },

  // --- Bab 12: より (Perbandingan), どちら (Pilihan) ---
  {
    id: 'pq_12_1',
    chapter: 12,
    sentenceBefore: 'ひこうきは しんかんせん',
    sentenceAfter: 'はやいです。',
    correctParticles: ['より'],
    primaryParticle: 'より',
    distractors: ['から', 'ほど', 'に'],
    meaning: 'Pesawat lebih cepat daripada shinkansen.',
    romaji: 'Hikouki wa shinkansen [yori] hayai desu.',
    explanation: 'Partikel より (yori) berarti "daripada", menandai standar pembanding.'
  },
  {
    id: 'pq_12_2',
    chapter: 12,
    sentenceBefore: 'にほんごの べんきょうは おもしろかった',
    sentenceAfter: 'です。',
    correctParticles: [''],
    primaryParticle: '',
    distractors: ['な', 'の', 'に'],
    meaning: 'Belajar bahasa Jepang dulu menyenangkan (lampau adj-i: takatta desu).',
    romaji: 'Nihongo no benkyou wa omoshirokatta desu.',
    explanation: 'Bentuk lampau kata sifat-i cukup ditambah です tanpa partikel perantara.'
  },

  // --- Bab 13: 欲しい (Ingin Benda: が), 〜たい (Ingin Melakukan: を / が), に (Tujuan Pergi) ---
  {
    id: 'pq_13_1',
    chapter: 13,
    sentenceBefore: 'わたしは 新しい くるま',
    sentenceAfter: 'ほしいです。',
    correctParticles: ['が'],
    primaryParticle: 'が',
    distractors: ['を', 'に', 'は'],
    meaning: 'Saya ingin mobil baru.',
    romaji: 'Watashi wa atarashii kuruma [ga] hoshii desu.',
    explanation: 'Objek yang diinginkan pada kata sifat 欲しい (hoshii) ditandai dengan partikel が (ga).'
  },
  {
    id: 'pq_13_2',
    chapter: 13,
    sentenceBefore: 'のどが かわきましたから、水',
    sentenceAfter: 'のみたいです。',
    correctParticles: ['を', 'が'],
    primaryParticle: 'を',
    distractors: ['に', 'で', 'へ'],
    meaning: 'Karena haus, saya ingin minum air.',
    romaji: 'Nodo ga kawakimashita kara, mizu [o / ga] nomitai desu.',
    explanation: 'Objek pada bentuk keinginan 〜たい dapat ditandai dengan partikel を (fokus aksi) maupun が (fokus objek).'
  },
  {
    id: 'pq_13_3',
    chapter: 13,
    sentenceBefore: 'こうべへ インドりょうりを たべ',
    sentenceAfter: 'いきます。',
    correctParticles: ['に'],
    primaryParticle: 'に',
    distractors: ['へ', 'で', 'を'],
    meaning: 'Pergi ke Kobe untuk makan masakan India.',
    romaji: 'Koube e Indo-ryouri o tabe [ni] ikimasu.',
    explanation: 'Akar kata kerja (masu-stem) + に 行きます / 来ます menyatakan tujuan pergerakan ("untuk / guna").'
  },

  // --- Bab 14: 〜てください (Tolong), 〜ています (Sedang) ---
  {
    id: 'pq_14_1',
    chapter: 14,
    sentenceBefore: 'すみませんが、ちょっと まっ',
    sentenceAfter: 'ください。',
    correctParticles: ['て'],
    primaryParticle: 'て',
    distractors: ['で', 'た', 'ない'],
    meaning: 'Permisi, tolong tunggu sebentar.',
    romaji: 'Sumimasen ga, chotto mat[te] kudasai.',
    explanation: 'Pola 〜てください (te kudasai) digunakan untuk meminta tolong atau memberi instruksi sopan.'
  },
  {
    id: 'pq_14_2',
    chapter: 14,
    sentenceBefore: 'ミラーさんは いま でんわを かけ',
    sentenceAfter: 'います。',
    correctParticles: ['て'],
    primaryParticle: 'て',
    distractors: ['で', 'た', 'ます'],
    meaning: 'Sdr. Miller sekarang sedang menelepon.',
    romaji: 'Miraa-san wa ima denwa o kake[te] imasu.',
    explanation: 'Bentuk 〜ています (te imasu) menyatakan aksi yang sedang berlangsung saat ini.'
  },

  // --- Bab 15: 〜てもいいです (Boleh), 〜てはいけません (Tidak Boleh) ---
  {
    id: 'pq_15_1',
    chapter: 15,
    sentenceBefore: 'ここで しゃしんを とっ',
    sentenceAfter: 'も いいですか。',
    correctParticles: ['て'],
    primaryParticle: 'て',
    distractors: ['で', 'た', 'と'],
    meaning: 'Bolehkah mengambil foto di sini?',
    romaji: 'Koko de shashin o tot[te] mo ii desu ka.',
    explanation: 'Pola 〜てもいいですか (te mo ii desu ka) digunakan untuk meminta izin.'
  },
  {
    id: 'pq_15_2',
    chapter: 15,
    sentenceBefore: 'ここで たばこを すっ',
    sentenceAfter: 'は いけません。',
    correctParticles: ['て'],
    primaryParticle: 'て',
    distractors: ['で', 'た', 'に'],
    meaning: 'Dilarang merokok di sini.',
    romaji: 'Koko de tabako o sut[te] wa ikemasen.',
    explanation: 'Pola 〜てはいけません (te wa ikemasen) menyatakan larangan tegas.'
  },

  // --- Bab 16: 〜てから (Setelah), Adj-くて/で ---
  {
    id: 'pq_16_1',
    chapter: 16,
    sentenceBefore: 'くにへ かえっ',
    sentenceAfter: 'から、父の かいしゃで はたらきます。',
    correctParticles: ['て'],
    primaryParticle: 'て',
    distractors: ['た', 'で', 'る'],
    meaning: 'Setelah pulang ke negara asal, akan bekerja di perusahaan ayah.',
    romaji: 'Kuni e kaet[te] kara, chichi no kaisha de hatarakimasu.',
    explanation: 'Pola 〜てから (te kara) menegaskan bahwa aktivitas kedua baru dilakukan setelah aktivitas pertama tuntas.'
  },
  {
    id: 'pq_16_2',
    chapter: 16,
    sentenceBefore: 'マリアさんは かみが なが',
    sentenceAfter: '、きれいです。',
    correctParticles: ['くて'],
    primaryParticle: 'くて',
    distractors: ['い', 'で', 'く'],
    meaning: 'Maria rambutnya panjang dan cantik.',
    romaji: 'Maria-san wa kami ga naga[kute], kirei desu.',
    explanation: 'Untuk menyambung dua kata sifat, kata sifat-i diubah ke bentuk 〜くて (kute).'
  },

  // --- Bab 17: 〜ないでください, 〜なければなりません ---
  {
    id: 'pq_17_1',
    chapter: 17,
    sentenceBefore: 'ここで しゃしんを とら',
    sentenceAfter: 'で ください。',
    correctParticles: ['ない'],
    primaryParticle: 'ない',
    distractors: ['なくて', 'なかっ', 'ず'],
    meaning: 'Tolong jangan mengambil foto di sini.',
    romaji: 'Koko de shashin o tora[nai] de kudasai.',
    explanation: 'Pola 〜ないでください (naide kudasai) digunakan untuk memohon agar tidak melakukan sesuatu.'
  },
  {
    id: 'pq_17_2',
    chapter: 17,
    sentenceBefore: 'くすりを のま',
    sentenceAfter: 'ければ なりません。',
    correctParticles: ['な'],
    primaryParticle: 'な',
    distractors: ['に', 'で', 'て'],
    meaning: 'Harus minum obat.',
    romaji: 'Kusuri o noma[na]kereba narimasen.',
    explanation: 'Pola 〜なければなりません (nakereba narimasen) menyatakan keharusan atau kewajiban.'
  },

  // --- Bab 18: 〜ことができます (Kemampuan), 〜前に (Sebelum) ---
  {
    id: 'pq_18_1',
    chapter: 18,
    sentenceBefore: 'ミラーさんは かんじを よむ こと',
    sentenceAfter: 'できます。',
    correctParticles: ['が'],
    primaryParticle: 'が',
    distractors: ['を', 'は', 'に'],
    meaning: 'Miller bisa membaca kanji.',
    romaji: 'Miraa-san wa kanji o yomu koto [ga] dekimasu.',
    explanation: 'Pola kemampuan: Bentuk Kamus + ことができます (koto ga dekimasu).'
  },
  {
    id: 'pq_18_2',
    chapter: 18,
    sentenceBefore: 'ねる まえ',
    sentenceAfter: '、ほんを よみます。',
    correctParticles: ['に'],
    primaryParticle: 'に',
    distractors: ['で', 'を', 'は'],
    meaning: 'Sebelum tidur, membaca buku.',
    romaji: 'Neru mae [ni], hon o yomimasu.',
    explanation: 'Pola urutan waktu: Bentuk Kamus + 前に (mae ni) menyatakan "sebelum".'
  },

  // --- Bab 19: 〜たことがあります (Pengalaman) ---
  {
    id: 'pq_19_1',
    chapter: 19,
    sentenceBefore: '日本へ いっ',
    sentenceAfter: 'ことが ありますか。',
    correctParticles: ['た'],
    primaryParticle: 'た',
    distractors: ['て', 'る', 'ない'],
    meaning: 'Pernahkah pergi ke Jepang?',
    romaji: 'Nihon e it[ta] koto ga arimasu ka.',
    explanation: 'Pola pengalaman: Bentuk -Ta + ことがあります (ta koto ga arimasu).'
  },

  // --- Bab 20: Percakapan Kasual ---
  {
    id: 'pq_20_1',
    chapter: 20,
    sentenceBefore: 'あした ひま',
    sentenceAfter: '？',
    correctParticles: [''],
    primaryParticle: '',
    distractors: ['か', 'は', 'の'],
    meaning: 'Besok senggang? (Percakapan santai menanggalkan partikel か dan cukup intonasi naik).',
    romaji: 'Ashita hima?',
    explanation: 'Dalam ragam biasa (kasual), partikel か dihilangkan dan diganti intonasi naik.'
  },

  // --- Bab 21: 〜と思います (Pendapat) ---
  {
    id: 'pq_21_1',
    chapter: 21,
    sentenceBefore: 'あしたは あめが ふる',
    sentenceAfter: 'おもいます。',
    correctParticles: ['と'],
    primaryParticle: 'と',
    distractors: ['を', 'に', 'が'],
    meaning: 'Saya pikir besok akan turun hujan.',
    romaji: 'Ashita wa ame ga furu [to] omoimasu.',
    explanation: 'Partikel と (to) mengutip isi pikiran atau pendapat sebelum kata kerja 思います (omoimasu).'
  },

  // --- Bab 23: 〜とき (Ketika) ---
  {
    id: 'pq_23_1',
    chapter: 23,
    sentenceBefore: 'みちを わたる とき',
    sentenceAfter: '、くるまに きを つけます。',
    correctParticles: ['、', 'に', ''],
    primaryParticle: '',
    distractors: ['で', 'を', 'へ'],
    meaning: 'Ketika menyeberang jalan, berhati-hati terhadap mobil.',
    romaji: 'Michi o wataru toki, kuruma ni ki o tsukemasu.',
    explanation: 'Klausa 〜とき (toki) langsung diikuti koma atau partikel に untuk menegaskan waktu kejadian.'
  },

  // --- Bab 24: 〜てくれます / 〜てもらいます ---
  {
    id: 'pq_24_1',
    chapter: 24,
    sentenceBefore: 'さとうさんは わたし',
    sentenceAfter: 'えいごを おしえて くれました。',
    correctParticles: ['に'],
    primaryParticle: 'に',
    distractors: ['を', 'で', 'へ'],
    meaning: 'Sato mengajariku bahasa Inggris (untuk kebaikanku).',
    romaji: 'Satou-san wa watashi [ni] eigo o oshiete kuremashita.',
    explanation: 'Penerima kebaikan (わたし) pada kata kerja 〜てくれます ditandai dengan partikel に (ni).'
  },

  // --- Bab 25: 〜たら (Kalau/Setelah) ---
  {
    id: 'pq_25_1',
    chapter: 25,
    sentenceBefore: 'あめが ふっ',
    sentenceAfter: '、でかけません。',
    correctParticles: ['たら'],
    primaryParticle: 'たら',
    distractors: ['て', 'ば', 'なら'],
    meaning: 'Kalau hujan turun, saya tidak akan bepergian.',
    romaji: 'Ame ga fut[tara], dekakemasen.',
    explanation: 'Bentuk 〜たら (tara) menyatakan syarat pengandaian atau urutan waktu alami ("jika / setelah").'
  },
  // --- Soal tambahan: pola dasar Minna no Nihongo Bab 1–10 ---
  {
    id: 'pq_new_01', chapter: 1, sentenceBefore: 'たなかさん', sentenceAfter: 'せんせいです。',
    correctParticles: ['は'], primaryParticle: 'は', distractors: ['が', 'を', 'に'],
    meaning: 'Tanaka adalah seorang guru.', romaji: 'Tanaka-san [wa] sensei desu.',
    explanation: 'Partikel は menandai Tanaka sebagai topik kalimat; せんせいです menyatakan profesinya.'
  },
  {
    id: 'pq_new_02', chapter: 1, sentenceBefore: 'わたしは がくせいです。やまださん', sentenceAfter: 'かいしゃいんです。',
    correctParticles: ['も'], primaryParticle: 'も', distractors: ['は', 'が', 'を'],
    meaning: 'Saya seorang pelajar. Yamada juga karyawan perusahaan.', romaji: 'Watashi wa gakusei desu. Yamada-san [mo] kaishain desu.',
    explanation: 'Partikel も berarti “juga” dan menggantikan は ketika informasi yang ditambahkan memiliki predikat yang sama atau sepadan.'
  },
  {
    id: 'pq_new_03', chapter: 1, sentenceBefore: 'あのかた', sentenceAfter: 'どなたですか。',
    correctParticles: ['は'], primaryParticle: 'は', distractors: ['が', 'を', 'で'],
    meaning: 'Orang itu siapa?', romaji: 'Ano kata [wa] donata desu ka.',
    explanation: 'Partikel は menandai あのかた sebagai topik pertanyaan.'
  },
  {
    id: 'pq_new_04', chapter: 1, sentenceBefore: 'わたしは インドネシア', sentenceAfter: 'きました。',
    correctParticles: ['から'], primaryParticle: 'から', distractors: ['まで', 'へ', 'で'],
    meaning: 'Saya datang dari Indonesia.', romaji: 'Watashi wa Indoneshia [kara] kimashita.',
    explanation: 'Partikel から menandai titik asal atau sumber pergerakan: “dari Indonesia”.'
  },
  {
    id: 'pq_new_05', chapter: 2, sentenceBefore: 'これは だれ', sentenceAfter: 'かばんですか。',
    correctParticles: ['の'], primaryParticle: 'の', distractors: ['は', 'が', 'に'],
    meaning: 'Ini tas milik siapa?', romaji: 'Kore wa dare [no] kaban desu ka.',
    explanation: 'Partikel の menghubungkan だれ dengan かばん untuk menanyakan pemilik benda.'
  },
  {
    id: 'pq_new_06', chapter: 2, sentenceBefore: 'このとけいは わたし', sentenceAfter: 'です。',
    correctParticles: ['の'], primaryParticle: 'の', distractors: ['に', 'を', 'で'],
    meaning: 'Jam ini milik saya.', romaji: 'Kono tokei wa watashi [no] desu.',
    explanation: 'の dapat menggantikan kata benda yang sudah diketahui; わたしの berarti “milik saya”.'
  },
  {
    id: 'pq_new_07', chapter: 2, sentenceBefore: 'これは にほんご', sentenceAfter: 'じしょです。',
    correctParticles: ['の'], primaryParticle: 'の', distractors: ['は', 'が', 'を'],
    meaning: 'Ini kamus bahasa Jepang.', romaji: 'Kore wa nihongo [no] jisho desu.',
    explanation: 'Partikel の menghubungkan dua kata benda; にほんごのじしょ berarti “kamus bahasa Jepang”.'
  },
  {
    id: 'pq_new_08', chapter: 2, sentenceBefore: 'あれは かいしゃ', sentenceAfter: 'コンピューターです。',
    correctParticles: ['の'], primaryParticle: 'の', distractors: ['で', 'に', 'を'],
    meaning: 'Itu komputer perusahaan.', romaji: 'Are wa kaisha [no] konpyuutaa desu.',
    explanation: 'Partikel の menyatakan hubungan atau kepemilikan antara かいしゃ dan コンピューター.'
  },
  {
    id: 'pq_new_09', chapter: 3, sentenceBefore: 'うけつけ', sentenceAfter: 'こちらです。',
    correctParticles: ['は'], primaryParticle: 'は', distractors: ['が', 'に', 'で'],
    meaning: 'Resepsionis ada di sebelah sini.', romaji: 'Uketuke [wa] kochira desu.',
    explanation: 'Partikel は menandai うけつけ sebagai topik; こちら menunjukkan lokasinya.'
  },
  {
    id: 'pq_new_10', chapter: 3, sentenceBefore: 'じむしょは ２かい', sentenceAfter: 'あります。',
    correctParticles: ['に'], primaryParticle: 'に', distractors: ['で', 'へ', 'を'],
    meaning: 'Kantor berada di lantai dua.', romaji: 'Jimusho wa nikai [ni] arimasu.',
    explanation: 'Partikel に menandai lokasi keberadaan yang dinyatakan dengan あります.'
  },
  {
    id: 'pq_new_11', chapter: 3, sentenceBefore: 'エレベーター', sentenceAfter: 'どこですか。',
    correctParticles: ['は'], primaryParticle: 'は', distractors: ['が', 'を', 'の'],
    meaning: 'Lift ada di mana?', romaji: 'Ereb eetaa [wa] doko desu ka.',
    explanation: 'Partikel は menetapkan エレベーター sebagai topik yang ditanyakan lokasinya.'
  },
  {
    id: 'pq_new_12', chapter: 3, sentenceBefore: 'ここ', sentenceAfter: 'きょうしつです。',
    correctParticles: ['は'], primaryParticle: 'は', distractors: ['に', 'で', 'が'],
    meaning: 'Di sini adalah ruang kelas.', romaji: 'Koko [wa] kyoushitsu desu.',
    explanation: 'Partikel は menandai ここ sebagai topik, lalu きょうしつ menjelaskan tempat tersebut.'
  },
  {
    id: 'pq_new_13', chapter: 4, sentenceBefore: 'まいばん １１時', sentenceAfter: 'ねます。',
    correctParticles: ['に'], primaryParticle: 'に', distractors: ['で', 'を', 'へ'],
    meaning: 'Setiap malam tidur pukul sebelas.', romaji: 'Maiban juuichi-ji [ni] nemasu.',
    explanation: 'に menandai waktu spesifik berupa jam terjadinya kegiatan.'
  },
  {
    id: 'pq_new_14', chapter: 4, sentenceBefore: 'わたしは ９時', sentenceAfter: '５時まで はたらきます。',
    correctParticles: ['から'], primaryParticle: 'から', distractors: ['に', 'まで', 'で'],
    meaning: 'Saya bekerja dari pukul sembilan sampai pukul lima.', romaji: 'Watashi wa ku-ji [kara] go-ji made hatarakimasu.',
    explanation: 'から menandai awal rentang waktu dan dipasangkan dengan まで sebagai batas akhirnya.'
  },
  {
    id: 'pq_new_15', chapter: 4, sentenceBefore: 'としょかんは 月曜日', sentenceAfter: '金曜日までです。',
    correctParticles: ['から'], primaryParticle: 'から', distractors: ['に', 'まで', 'で'],
    meaning: 'Perpustakaan buka dari hari Senin sampai Jumat.', romaji: 'Toshokan wa getsuyoubi [kara] kinyoubi made desu.',
    explanation: 'から menandai awal rentang hari; まで menandai hari terakhir.'
  },
  {
    id: 'pq_new_16', chapter: 4, sentenceBefore: '土曜日', sentenceAfter: '日曜日、休みます。',
    correctParticles: ['と'], primaryParticle: 'と', distractors: ['も', 'の', 'へ'],
    meaning: 'Hari Sabtu dan Minggu saya libur.', romaji: 'Doyoubi [to] nichiyoubi, yasumimasu.',
    explanation: 'と menghubungkan dua kata benda sebagai daftar lengkap: Sabtu dan Minggu.'
  },
  {
    id: 'pq_new_17', chapter: 5, sentenceBefore: 'らいげつ おおさか', sentenceAfter: 'いきます。',
    correctParticles: ['へ', 'に'], primaryParticle: 'へ', distractors: ['で', 'を', 'から'],
    meaning: 'Bulan depan pergi ke Osaka.', romaji: 'Raigetsu Oosaka [e / ni] ikimasu.',
    explanation: 'へ atau に dapat menandai tujuan dengan kata kerja pergerakan 行きます.'
  },
  {
    id: 'pq_new_18', chapter: 5, sentenceBefore: 'きのう うち', sentenceAfter: 'かえりました。',
    correctParticles: ['へ', 'に'], primaryParticle: 'へ', distractors: ['で', 'を', 'から'],
    meaning: 'Kemarin pulang ke rumah.', romaji: 'Kinou uchi [e / ni] kaerimashita.',
    explanation: 'へ dan に sama-sama dapat menandai tujuan pada kata kerja 帰ります.'
  },
  {
    id: 'pq_new_19', chapter: 5, sentenceBefore: 'バス', sentenceAfter: 'がっこうへ いきます。',
    correctParticles: ['で'], primaryParticle: 'で', distractors: ['に', 'を', 'へ'],
    meaning: 'Pergi ke sekolah naik bus.', romaji: 'Basu [de] gakkou e ikimasu.',
    explanation: 'で menandai sarana transportasi yang digunakan untuk bepergian.'
  },
  {
    id: 'pq_new_20', chapter: 5, sentenceBefore: 'ともだち', sentenceAfter: 'えきへ いきます。',
    correctParticles: ['と'], primaryParticle: 'と', distractors: ['に', 'で', 'を'],
    meaning: 'Pergi ke stasiun bersama teman.', romaji: 'Tomodachi [to] eki e ikimasu.',
    explanation: 'と menandai orang yang menemani pelaku melakukan kegiatan.'
  },
  {
    id: 'pq_new_21', chapter: 6, sentenceBefore: 'まいあさ パン', sentenceAfter: 'たべます。',
    correctParticles: ['を'], primaryParticle: 'を', distractors: ['が', 'に', 'で'],
    meaning: 'Setiap pagi makan roti.', romaji: 'Maiasa pan [o] tabemasu.',
    explanation: 'を menandai objek langsung dari kata kerja transitif 食べます.'
  },
  {
    id: 'pq_new_22', chapter: 6, sentenceBefore: 'こうえん', sentenceAfter: 'サッカーを します。',
    correctParticles: ['で'], primaryParticle: 'で', distractors: ['に', 'へ', 'を'],
    meaning: 'Bermain sepak bola di taman.', romaji: 'Kouen [de] sakkaa o shimasu.',
    explanation: 'で menandai tempat berlangsungnya aktivitas サッカーをします.'
  },
  {
    id: 'pq_new_23', chapter: 6, sentenceBefore: 'きょう、なに', sentenceAfter: 'しますか。',
    correctParticles: ['を'], primaryParticle: 'を', distractors: ['が', 'に', 'で'],
    meaning: 'Hari ini melakukan apa?', romaji: 'Kyou, nani [o] shimasu ka.',
    explanation: 'を menandai なに sebagai objek dari kata kerja します.'
  },
  {
    id: 'pq_new_24', chapter: 6, sentenceBefore: 'いっしょに コーヒーを のみ', sentenceAfter: 'か。',
    correctParticles: ['ません'], primaryParticle: 'ません', distractors: ['ます', 'ました', 'ましょう'],
    meaning: 'Maukah minum kopi bersama?', romaji: 'Issho ni koohii o nomi[masen] ka.',
    explanation: 'Pola 〜ませんか digunakan sebagai ajakan sopan; bentuk negatif di sini tidak bermakna penolakan.'
  },
  {
    id: 'pq_new_25', chapter: 7, sentenceBefore: 'はさみ', sentenceAfter: 'かみを きります。',
    correctParticles: ['で'], primaryParticle: 'で', distractors: ['に', 'を', 'と'],
    meaning: 'Memotong kertas dengan gunting.', romaji: 'Hasami [de] kami o kirimasu.',
    explanation: 'で menandai alat yang digunakan untuk melakukan tindakan.'
  },
  {
    id: 'pq_new_26', chapter: 7, sentenceBefore: 'にほんご', sentenceAfter: 'なまえを かきます。',
    correctParticles: ['で'], primaryParticle: 'で', distractors: ['に', 'を', 'と'],
    meaning: 'Menulis nama dalam bahasa Jepang.', romaji: 'Nihongo [de] namae o kakimasu.',
    explanation: 'で menandai bahasa atau media yang digunakan untuk menulis.'
  },
  {
    id: 'pq_new_27', chapter: 7, sentenceBefore: 'はは', sentenceAfter: 'はなを あげました。',
    correctParticles: ['に'], primaryParticle: 'に', distractors: ['で', 'を', 'へ'],
    meaning: 'Memberikan bunga kepada ibu.', romaji: 'Haha [ni] hana o agemashita.',
    explanation: 'に menandai penerima pada kata kerja memberi あげます.'
  },
  {
    id: 'pq_new_28', chapter: 7, sentenceBefore: 'ともだち', sentenceAfter: 'プレゼントを もらいました。',
    correctParticles: ['に', 'から'], primaryParticle: 'に', distractors: ['で', 'を', 'へ'],
    meaning: 'Saya menerima hadiah dari teman.', romaji: 'Tomodachi [ni / kara] purezento o moraimashita.',
    explanation: 'Pemberi pada もらいます dapat ditandai に atau から.'
  },
  {
    id: 'pq_new_29', chapter: 8, sentenceBefore: 'このまちは しずか', sentenceAfter: 'ところです。',
    correctParticles: ['な'], primaryParticle: 'な', distractors: ['の', 'に', 'で'],
    meaning: 'Kota ini adalah tempat yang tenang.', romaji: 'Kono machi wa shizuka [na] tokoro desu.',
    explanation: 'Kata sifat-na 静か memerlukan な saat menerangkan kata benda 所.'
  },
  {
    id: 'pq_new_30', chapter: 8, sentenceBefore: 'きょうは あつい', sentenceAfter: 'ひです。',
    correctParticles: [''], primaryParticle: '', distractors: ['な', 'の', 'に'],
    meaning: 'Hari ini hari yang panas.', romaji: 'Kyou wa atsui hi desu.',
    explanation: 'Kata sifat-i 暑い langsung menerangkan kata benda 日 tanpa partikel tambahan.'
  },
  {
    id: 'pq_new_31', chapter: 8, sentenceBefore: 'きのうは さむ', sentenceAfter: 'です。',
    correctParticles: ['かった'], primaryParticle: 'かった', distractors: ['くて', 'い', 'な'],
    meaning: 'Kemarin dingin.', romaji: 'Kinou wa samu[katta] desu.',
    explanation: 'Bentuk lampau kata sifat-i 寒い dibentuk dengan mengganti い menjadi かった.'
  },
  {
    id: 'pq_new_32', chapter: 9, sentenceBefore: 'わたしは おんがく', sentenceAfter: 'すきです。',
    correctParticles: ['が'], primaryParticle: 'が', distractors: ['を', 'に', 'で'],
    meaning: 'Saya suka musik.', romaji: 'Watashi wa ongaku [ga] suki desu.',
    explanation: 'が menandai hal yang disukai pada pola 好きです.'
  },
  {
    id: 'pq_new_33', chapter: 9, sentenceBefore: 'あには えいご', sentenceAfter: 'わかります。',
    correctParticles: ['が'], primaryParticle: 'が', distractors: ['を', 'で', 'へ'],
    meaning: 'Kakak laki-laki saya mengerti bahasa Inggris.', romaji: 'Ani wa eigo [ga] wakarimasu.',
    explanation: 'が menandai hal yang dipahami pada konstruksi わかります.'
  },
  {
    id: 'pq_new_34', chapter: 9, sentenceBefore: 'わたしは くるま', sentenceAfter: 'あります。',
    correctParticles: ['が'], primaryParticle: 'が', distractors: ['を', 'で', 'へ'],
    meaning: 'Saya punya mobil.', romaji: 'Watashi wa kuruma [ga] arimasu.',
    explanation: 'が menandai benda yang dimiliki pada pola kepemilikan ～があります.'
  },
  {
    id: 'pq_new_35', chapter: 9, sentenceBefore: 'あしたは やすみです', sentenceAfter: '、うみへ いきます。',
    correctParticles: ['から'], primaryParticle: 'から', distractors: ['まで', 'のに', 'で'],
    meaning: 'Karena besok libur, saya pergi ke pantai.', romaji: 'Ashita wa yasumi desu [kara], umi e ikimasu.',
    explanation: 'から setelah klausa menyatakan alasan: libur adalah alasan pergi ke pantai.'
  },
  {
    id: 'pq_new_36', chapter: 10, sentenceBefore: 'へやに ねこ', sentenceAfter: 'います。',
    correctParticles: ['が'], primaryParticle: 'が', distractors: ['は', 'を', 'に'],
    meaning: 'Ada kucing di kamar.', romaji: 'Heya ni neko [ga] imasu.',
    explanation: 'が menandai makhluk yang keberadaannya dinyatakan dengan います.'
  },
  {
    id: 'pq_new_37', chapter: 10, sentenceBefore: 'つくえの した', sentenceAfter: 'いぬが います。',
    correctParticles: ['に'], primaryParticle: 'に', distractors: ['で', 'へ', 'を'],
    meaning: 'Di bawah meja ada anjing.', romaji: 'Tsukue no shita [ni] inu ga imasu.',
    explanation: 'に menandai lokasi keberadaan makhluk hidup.'
  },
  {
    id: 'pq_new_38', chapter: 10, sentenceBefore: 'こうえんに こども', sentenceAfter: 'います。',
    correctParticles: ['が'], primaryParticle: 'が', distractors: ['は', 'を', 'で'],
    meaning: 'Ada anak-anak di taman.', romaji: 'Kouen ni kodomo [ga] imasu.',
    explanation: 'が menandai subjek yang keberadaannya dinyatakan; います digunakan untuk makhluk hidup.'
  },
  {
    id: 'pq_new_39', chapter: 10, sentenceBefore: 'れいぞうこの なか', sentenceAfter: 'たまごが あります。',
    correctParticles: ['に'], primaryParticle: 'に', distractors: ['で', 'へ', 'を'],
    meaning: 'Di dalam kulkas ada telur.', romaji: 'Reizouko no naka [ni] tamago ga arimasu.',
    explanation: 'に menandai lokasi keberadaan benda mati yang dinyatakan dengan あります.'
  },
  {
    id: 'pq_new_40', chapter: 10, sentenceBefore: 'わたしの まちに こうえん', sentenceAfter: 'あります。',
    correctParticles: ['が'], primaryParticle: 'が', distractors: ['は', 'を', 'に'],
    meaning: 'Ada taman di kota saya.', romaji: 'Watashi no machi ni kouen [ga] arimasu.',
    explanation: 'が menandai benda yang ada; に menandai lokasi keberadaannya.'
  },
  {
    id: 'pq_new_41', chapter: 11, sentenceBefore: 'りんごを ３つ', sentenceAfter: 'ください。',
    correctParticles: [''], primaryParticle: '', distractors: ['に', 'で', 'を'],
    meaning: 'Tolong beri saya tiga buah apel.', romaji: 'Ringo o mittsu kudasai.',
    explanation: 'Counter つ langsung diikuti ください; tidak ada partikel tambahan setelah jumlah.'
  },
  {
    id: 'pq_new_42', chapter: 11, sentenceBefore: 'きょう ６時間', sentenceAfter: 'べんきょうしました。',
    correctParticles: [''], primaryParticle: '', distractors: ['に', 'で', 'を'],
    meaning: 'Hari ini belajar selama enam jam.', romaji: 'Kyou roku-jikan benkyou shimashita.',
    explanation: 'Durasi yang dinyatakan dengan 〜時間 tidak memerlukan に untuk menyatakan lamanya kegiatan.'
  },
  {
    id: 'pq_new_43', chapter: 12, sentenceBefore: 'バスは でんしゃ', sentenceAfter: 'おそいです。',
    correctParticles: ['より'], primaryParticle: 'より', distractors: ['から', 'まで', 'に'],
    meaning: 'Bus lebih lambat daripada kereta.', romaji: 'Basu wa densha [yori] osoi desu.',
    explanation: 'より menandai standar pembanding dalam pola A は B より…です.'
  },
  {
    id: 'pq_new_44', chapter: 12, sentenceBefore: '日本料理と インド料理と、どちら', sentenceAfter: 'おいしいですか。',
    correctParticles: ['のほうが'], primaryParticle: 'のほうが', distractors: ['より', 'まで', 'から'],
    meaning: 'Di antara masakan Jepang dan India, yang mana lebih enak?', romaji: 'Nihon-ryouri to Indo-ryouri to, dochira [no hou ga] oishii desu ka.',
    explanation: 'どちらのほうが menandai pilihan yang dianggap lebih; bentuk ini digunakan untuk membandingkan dua hal.'
  },
  {
    id: 'pq_new_45', chapter: 13, sentenceBefore: 'わたしは あたらしい パソコン', sentenceAfter: 'ほしいです。',
    correctParticles: ['が'], primaryParticle: 'が', distractors: ['を', 'に', 'で'],
    meaning: 'Saya ingin komputer baru.', romaji: 'Watashi wa atarashii pasokon [ga] hoshii desu.',
    explanation: 'が menandai benda yang diinginkan pada pola 欲しいです.'
  },
  {
    id: 'pq_new_46', chapter: 13, sentenceBefore: 'にちようびに ともだちと えいがを み', sentenceAfter: 'いきます。',
    correctParticles: ['に'], primaryParticle: 'に', distractors: ['で', 'へ', 'を'],
    meaning: 'Hari Minggu pergi untuk menonton film bersama teman.', romaji: 'Nichiyoubi ni tomodachi to eiga o mi [ni] ikimasu.',
    explanation: 'Bentuk masu tanpa ます + に行きます menyatakan tujuan kegiatan: pergi untuk menonton.'
  },
  {
    id: 'pq_new_47', chapter: 14, sentenceBefore: 'ここに なまえを かい', sentenceAfter: 'ください。',
    correctParticles: ['て'], primaryParticle: 'て', distractors: ['で', 'た', 'ない'],
    meaning: 'Tolong tulis nama di sini.', romaji: 'Koko ni namae o kai[te] kudasai.',
    explanation: 'Bentuk て + ください digunakan untuk meminta seseorang melakukan sesuatu dengan sopan.'
  },
  {
    id: 'pq_new_48', chapter: 15, sentenceBefore: 'このへやで たべ', sentenceAfter: 'も いいです。',
    correctParticles: ['て'], primaryParticle: 'て', distractors: ['で', 'た', 'ない'],
    meaning: 'Boleh makan di ruangan ini.', romaji: 'Kono heya de tabe[te] mo ii desu.',
    explanation: 'Pola 〜てもいいです menyatakan izin; kata kerja diubah ke bentuk て.'
  },
  {
    id: 'pq_new_49', chapter: 18, sentenceBefore: 'わたしは ひらがなを かく こと', sentenceAfter: 'できます。',
    correctParticles: ['が'], primaryParticle: 'が', distractors: ['を', 'に', 'で'],
    meaning: 'Saya bisa menulis hiragana.', romaji: 'Watashi wa hiragana o kaku koto [ga] dekimasu.',
    explanation: 'Pola kemampuan menggunakan bentuk kamus + ことができます.'
  },
  {
    id: 'pq_new_50', chapter: 19, sentenceBefore: 'すしを たべ', sentenceAfter: 'ことがあります。',
    correctParticles: ['た'], primaryParticle: 'た', distractors: ['て', 'る', 'ない'],
    meaning: 'Saya pernah makan sushi.', romaji: 'Sushi o tabe[ta] koto ga arimasu.',
    explanation: 'Pola pengalaman menggunakan bentuk lampau biasa kata kerja + ことがあります.'
  }
];

/**
 * Filter soal partikel berdasarkan bab
 */
export function getParticleQuestionsByBatch(batch: 'all' | 'batch1' | 'batch2'): ParticleQuestionItem[] {
  if (batch === 'batch1') {
    return PARTICLE_QUESTIONS.filter(q => q.chapter <= 10);
  }
  if (batch === 'batch2') {
    return PARTICLE_QUESTIONS.filter(q => q.chapter > 10);
  }
  return [...PARTICLE_QUESTIONS];
}

