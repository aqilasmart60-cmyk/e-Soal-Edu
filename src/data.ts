export interface SubjectTemplate {
  materiList: string[];
  submateriMap: Record<string, string[]>;
  tujuanPembelajaran: string;
  alurTujuanPembelajaran: string;
  indikatorPembelajaran: string;
}

export const SUBJECTS = [
  "Matematika",
  "PJOK (Pendidikan Jasmani Olahraga & Kesehatan)",
  "Ilmu Pengetahuan Alam (IPA)",
  "Ilmu Pengetahuan Sosial (IPS)",
  "Bahasa Indonesia",
  "Bahasa Inggris",
  "Pendidikan Pancasila",
  "Seni Budaya"
];

export const FASES = ["A", "B", "C", "D", "E", "F"];

export const KELAS_BY_FASE: Record<string, string[]> = {
  "A": ["1", "2"],
  "B": ["3", "4"],
  "C": ["5", "6"],
  "D": ["7", "8", "9"],
  "E": ["10"],
  "F": ["11", "12"]
};

export const SUBJECT_TEMPLATES: Record<string, SubjectTemplate> = {
  "Matematika": {
    materiList: ["Penjumlahan & Pengurangan", "Perkalian & Pembagian", "Pecahan", "Geometri Dasar", "Pengukuran Data"],
    submateriMap: {
      "Penjumlahan & Pengurangan": ["Penjumlahan bilangan bulat hingga 100", "Pengurangan bilangan bulat hingga 100", "Soal cerita penjumlahan"],
      "Perkalian & Pembagian": ["Konsep perkalian berulang", "Tabel perkalian 1 sampai 10", "Pembagian tanpa sisa"],
      "Pecahan": ["Pecahan senilai", "Penjumlahan pecahan dengan penyebut sama", "Representasi gambar pecahan"],
      "Geometri Dasar": ["Bangun datar dan sifatnya", "Keliling bangun datar", "Sudut siku-siku, lancip, tumpul"],
      "Pengukuran Data": ["Membaca tabel frekuensi", "Membuat diagram batang", "Rata-rata sederhana"]
    },
    tujuanPembelajaran: "Peserta didik dapat memahami konsep penjumlahan dan pengurangan pecahan dengan penyebut berbeda serta menerapkannya dalam memecahkan masalah kehidupan sehari-hari.",
    alurTujuanPembelajaran: "1. Mengidentifikasi pecahan senilai. 2. Menyamakan penyebut menggunakan KPK. 3. Melakukan operasi penjumlahan pecahan. 4. Melakukan operasi pengurangan pecahan. 5. Menyelesaikan soal cerita terkait pecahan.",
    indikatorPembelajaran: "Peserta didik dapat menghitung hasil penjumlahan pecahan biasa dengan penyebut berbeda dan memberikan langkah penyelesaian yang tepat."
  },
  "PJOK (Pendidikan Jasmani Olahraga & Kesehatan)": {
    materiList: ["Pola Gerak Dasar Lokomotor", "Pola Gerak Dasar Non-Lokomotor", "Aktivitas Senam", "Kebugaran Jasmani", "Permainan Bola Besar"],
    submateriMap: {
      "Pola Gerak Dasar Lokomotor": ["Berjalan dan berlari lurus", "Melompat rintangan", "Meluncur dan berjingkat"],
      "Pola Gerak Dasar Non-Lokomotor": ["Menekuk lutut di tempat", "Memutar lengan dan pinggul", "Menyeimbangkan badan satu kaki"],
      "Aktivitas Senam": ["Guling depan dasar", "Sikap lilin", "Keseimbangan statis"],
      "Kebugaran Jasmani": ["Latihan daya tahan jantung", "Kekuatan otot lengan", "Kelenturan persendian"],
      "Permainan Bola Besar": ["Menendang bola dengan kaki bagian dalam", "Menggiring bola basket", "Passing bawah bola voli"]
    },
    tujuanPembelajaran: "Peserta didik dapat mempraktikkan dan menganalisis pola gerak dasar lokomotor (berjalan, berlari, melompat) dan non-lokomotor secara mandiri sesuai dengan instruksi keselamatan.",
    alurTujuanPembelajaran: "1. Menjelaskan perbedaan gerak lokomotor dan non-lokomotor. 2. Mendemonstrasikan variasi jalan dan lari. 3. Mempraktikkan lompat dengan tumpuan yang benar. 4. Menganalisis kesalahan umum dalam posisi mendarat.",
    indikatorPembelajaran: "Peserta didik mampu menyebutkan contoh gerak lokomotor serta menunjukkan koordinasi motorik yang baik saat berlari dan melompat."
  },
  "Ilmu Pengetahuan Alam (IPA)": {
    materiList: ["Ekosistem & Lingkungan", "Gaya & Gerak", "Wujud Zat & Perubahannya", "Sistem Tubuh Manusia", "Bumi & Alam Semesta"],
    submateriMap: {
      "Ekosistem & Lingkungan": ["Rantai makanan dan jaring-jaring makanan", "Interaksi biotik dan abiotik", "Pelestarian lingkungan hidup"],
      "Gaya & Gerak": ["Gaya magnet dan kegunaannya", "Gaya gravitasi bumi", "Gaya gesek pada permukaan benda"],
      "Wujud Zat & Perubahannya": ["Zat padat, cair, dan gas", "Perubahan wujud menguap, menyublim, membeku", "Perubahan fisika vs kimia"],
      "Sistem Tubuh Manusia": ["Sistem pencernaan makanan", "Sistem pernapasan manusia", "Sistem peredaran darah"],
      "Bumi & Alam Semesta": ["Rotasi dan revolusi bumi", "Gerhana bulan dan matahari", "Sistem tata surya"]
    },
    tujuanPembelajaran: "Peserta didik memahami hubungan timbal balik antara makhluk hidup dengan lingkungan dalam ekosistem serta pentingnya melestarikan kelestarian alam lingkungan sekitar.",
    alurTujuanPembelajaran: "1. Mengidentifikasi komponen ekosistem. 2. Membuat model rantai makanan. 3. Menganalisis dampak pencemaran lingkungan.",
    indikatorPembelajaran: "Peserta didik dapat mengklasifikasikan peran produsen, konsumen, dan dekomposer dalam suatu jaring makanan."
  },
  "Ilmu Pengetahuan Sosial (IPS)": {
    materiList: ["Keragaman Budaya Indonesia", "Kegiatan Ekonomi Masyarakat", "Sejarah Perjuangan Bangsa", "Kondisi Geografis Indonesia", "Interaksi Sosial"],
    submateriMap: {
      "Keragaman Budaya Indonesia": ["Rumah adat dan pakaian daerah", "Suku bangsa di nusantara", "Upacara adat tradisional"],
      "Kegiatan Ekonomi Masyarakat": ["Produksi, distribusi, dan konsumsi", "Jenis-jenis usaha ekonomi", "Pemanfaatan sumber daya alam"],
      "Sejarah Perjuangan Bangsa": ["Masa penjajahan Belanda & Jepang", "Tokoh proklamator Kemerdekaan", "Perjuangan mempertahankan kemerdekaan"],
      "Kondisi Geografis Indonesia": ["Peta, atlas, dan globe", "Letak astronomis & geografis Indonesia", "Kenampakan alam wilayah daratan & perairan"],
      "Interaksi Sosial": ["Hubungan timbal balik individu/kelompok", "Lembaga sosial masyarakat", "Bentuk interaksi asosiatif & disosiatif"]
    },
    tujuanPembelajaran: "Peserta didik dapat menganalisis letak geografis Indonesia serta pengaruhnya terhadap pola kehidupan budaya dan aktivitas ekonomi masyarakat nusantara.",
    alurTujuanPembelajaran: "1. Membaca peta kepulauan Indonesia. 2. Menyebutkan pengaruh iklim tropis. 3. Mengaitkan kenampakan alam dengan mata pencaharian penduduk.",
    indikatorPembelajaran: "Peserta didik dapat menentukan pengaruh koordinat astronomis dan geografis bagi keragaman iklim di Indonesia."
  },
  "Bahasa Indonesia": {
    materiList: ["Membaca Teks Deskripsi", "Menulis Puisi & Prosa", "Unsur Kebahasaan Teks", "Wawancara & Laporan", "Teks Cerita Rakyat"],
    submateriMap: {
      "Membaca Teks Deskripsi": ["Menemukan gagasan utama teks", "Menemukan arti kata sukar di kamus", "Menyimpulkan isi teks deskriptif"],
      "Menulis Puisi & Prosa": ["Menyusun puisi bait demi bait", "Penggunaan majas / gaya bahasa", "Mengubah puisi menjadi prosa / parafrasa"],
      "Unsur Kebahasaan Teks": ["Imbuhan me-, di-, ke-an", "Penggunaan tanda baca titik & koma", "Subjek, Predikat, Objek, Keterangan (SPOK)"],
      "Wawancara & Laporan": ["Menyusun daftar pertanyaan wawancara", "Melakukan simulasi wawancara tokoh", "Menulis laporan hasil wawancara singkat"],
      "Teks Cerita Rakyat": ["Mengidentifikasi tokoh dan watak cerita", "Menemukan pesan moral / amanat cerita", "Menceritakan kembali alur cerita rakyat"]
    },
    tujuanPembelajaran: "Peserta didik mampu menyimak, memahami isi, mengidentifikasi pesan moral, serta menceritakan kembali cerita rakyat secara beruntun menggunakan bahasa Indonesia yang baik.",
    alurTujuanPembelajaran: "1. Membaca teks cerita rakyat secara bergantian. 2. Menuliskan watak tokoh-tokoh cerita. 3. Merumuskan pesan moral dalam cerita.",
    indikatorPembelajaran: "Peserta didik dapat mengidentifikasi amanat utama dari teks dongeng/cerita rakyat yang dibacakan secara rinci."
  },
  "Bahasa Inggris": {
    materiList: ["Introducing Oneself", "Describing People & Objects", "Daily Routines", "Expressing Likes & Dislikes", "Giving Directions"],
    submateriMap: {
      "Introducing Oneself": ["Greetings and parting expressions", "Stating name, age, and address", "Asking other people's names and hobbies"],
      "Describing People & Objects": ["Adjectives for physical appearance", "Using 'have/has' for possession", "Identifying objects around the classroom"],
      "Daily Routines": ["Simple Present Tense for daily acts", "Telling the time / hours", "Adverbs of frequency (always, sometimes, never)"],
      "Expressing Likes & Dislikes": ["Verbs: 'like', 'love', 'hate', 'dislike'", "Talking about favorite foods and subjects", "Making simple dialogue of preferences"],
      "Giving Directions": ["Vocabulary for directions (turn left, go straight)", "Using map prepositions of place", "Asking for simple directions to a place"]
    },
    tujuanPembelajaran: "Students are able to express personal introductions, introduce others politely, and speak simple descriptions of physical objects in conversational English.",
    alurTujuanPembelajaran: "1. Practice basic greeting structures. 2. Identify and speak personal attributes. 3. Roleplay introduces in pairs.",
    indikatorPembelajaran: "Students can construct grammatically sound simple present tense sentences to introduce their names, family, and personal hobbies."
  },
  "Pendidikan Pancasila": {
    materiList: ["Penerapan Nilai-Nilai Pancasila", "Norma & Aturan Masyarakat", "Negara Kesatuan Republik Indonesia", "Keberagaman Suku & Budaya", "Gotong Royong"],
    submateriMap: {
      "Penerapan Nilai-Nilai Pancasila": ["Sila pertama dalam kehidupan beragama", "Sila kedua dalam sikap toleransi", "Sila ketiga, keempat, dan kelima dalam sekolah"],
      "Norma & Aturan Masyarakat": ["Pengertian norma kesopanan dan kesusilaan", "Aturan tertulis dan tidak tertulis di sekolah", "Sanksi terhadap pelanggaran aturan"],
      "Negara Kesatuan Republik Indonesia": ["Makna lambang burung Garuda Pancasila", "Makna NKRI bagi bangsa Indonesia", "Cara mencintai tanah air sejak dini"],
      "Keberagaman Suku & Budaya": ["Bhinneka Tunggal Ika dalam keragaman", "Sikap menghargai perbedaan fisik & pendapat", "Kerjasama dalam keberagaman di kelas"],
      "Gotong Royong": ["Makna dan nilai kebersamaan gotong royong", "Contoh gotong royong di rumah dan lingkungan", "Manfaat kerjasama bagi keharmonisan kelas"]
    },
    tujuanPembelajaran: "Peserta didik memahami pentingnya menerapkan perilaku saling menghormati dan kerjasama dalam gotong royong sebagai pengamalan sila-sila Pancasila.",
    alurTujuanPembelajaran: "1. Menguraikan sila Pancasila dalam lambang negara. 2. Mempraktikkan musyawarah kelas. 3. Mengumpulkan contoh gotong royong di sekitar sekolah.",
    indikatorPembelajaran: "Peserta didik mampu menyebutkan tiga contoh pengamalan nilai gotong royong dan toleransi beragama di lingkungan pertemanan kelas."
  },
  "Seni Budaya": {
    materiList: ["Seni Rupa Dua Dimensi", "Seni Musik Tradisional", "Seni Tari Kreasi", "Seni Teater Dasar", "Kerajinan Tangan Nusantara"],
    submateriMap: {
      "Seni Rupa Dua Dimensi": ["Unsur rupa garis, warna, dan bidang", "Menggambar pemandangan alam perspektif", "Teknik gradasi warna krayon / pensil"],
      "Seni Musik Tradisional": ["Mengenal alat musik pukul gamelan", "Menyanyikan lagu daerah bernada pentatonis", "Tempo dan dinamika lagu nasional"],
      "Seni Tari Kreasi": ["Gerak tari meniru alam (tumbuhan / hewan)", "Tari kelompok dengan formasi barisan", "Properti tari tradisional (piring / selendang)"],
      "Seni Teater Dasar": ["Ekspresi wajah sedih, marah, gembira", "Membaca naskah drama pendek dengan intonasi", "Gerakan pantomim sederhana"],
      "Kerajinan Tangan Nusantara": ["Membuat anyaman dari kertas warna-warni", "Melipat kertas origami bentuk hewan", "Membuat hiasan gantung dari bahan bekas"]
    },
    tujuanPembelajaran: "Peserta didik mampu mengidentifikasi unsur-unsur dasar seni rupa berupa garis, warna, dan bidang, serta menggunakannya untuk berkreasi menggambar pemandangan alam dua dimensi.",
    alurTujuanPembelajaran: "1. Menjelaskan pengertian seni rupa dua dimensi. 2. Melatih gradasi warna yang serasi. 3. Menggambar ekspresif mandiri.",
    indikatorPembelajaran: "Peserta didik dapat membuat karya seni dua dimensi menggunakan kombinasi harmonis antara unsur garis tebal-tipis dan gradasi warna dingin-hangat."
  }
};

// Default fallbacks for other subjects
export const DEFAULT_TEMPLATE: SubjectTemplate = {
  materiList: ["Materi Pokok 1", "Materi Pokok 2", "Materi Pokok 3"],
  submateriMap: {
    "Materi Pokok 1": ["Submateri 1A", "Submateri 1B"],
    "Materi Pokok 2": ["Submateri 2A", "Submateri 2B"],
    "Materi Pokok 3": ["Submateri 3A", "Submateri 3B"]
  },
  tujuanPembelajaran: "Peserta didik mampu mendeskripsikan materi pokok secara kritis dan kreatif serta menerapkannya dalam proyek nyata.",
  alurTujuanPembelajaran: "1. Mengidentifikasi konsep dasar. 2. Menganalisis keterkaitan antar konsep. 3. Mempresentasikan hasil kajian.",
  indikatorPembelajaran: "Peserta didik dapat menyelesaikan soal aplikasi dengan memanfaatkan konsep-konsep materi pokok."
};
