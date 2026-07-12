export type QuestionType = 'PG' | 'PGK' | 'B/S' | 'MJD' | 'Isian' | 'Uraian';

export interface Question {
  id: number;
  type: QuestionType;
  materi: string;
  submateri: string;
  indikator: string;
  level: string; // e.g., 'C1', 'C2', 'C3', 'C4', 'C5', 'C6'
  kesulitan: 'mudah' | 'sedang' | 'sulit';
  questionText: string;
  options?: string[]; // Used for PG, PGK, and B/S
  correctAnswer: string | string[]; // Answer key
  explanation: string; // Explanations & Pembahasan
  pairs?: { key: string; val: string }[]; // Used for Menjodohkan
}

export interface KisiKisiItem {
  nomor: number;
  materi: string;
  level: string;
  jenisSoal: string;
  indikator: string;
  kesulitan: string;
}

export interface QuestionValidation {
  questionId: number;
  questionText: string;
  soalMatchesIndikator: boolean;
  isNotAmbiguous: boolean;
  correctAnswerVerified: boolean;
  distractorsFunctioning: boolean;
  cognitiveLevelCorrect: boolean;
  notes: string;
}

export interface ValidationReport {
  summary: string;
  items: QuestionValidation[];
}

export interface FormState {
  namaPenyusun: string;
  nip: string;
  namaKepalaSekolah: string;
  nipKepalaSekolah: string;
  mataPelajaran: string;
  fase: string;
  kelas: string;
  semester: 'ganjil' | 'genap';
  capaianPembelajaranDoc: 'BSKAP_046_2025' | 'PJOK_2025';
  tujuanPembelajaran: string;
  alurTujuanPembelajaran: string;
  indikatorPembelajaran: string;
  materi: string;
  submateri: string;
  jumlahSoal: number;
  bentukSoal: {
    PG: boolean;
    PGK: boolean;
    BS: boolean;
    MJD: boolean;
    Isian: boolean;
    Uraian: boolean;
  };
  jumlahSoalDetail: {
    PG: number;
    PGK: number;
    BS: number;
    MJD: number;
    Isian: number;
    Uraian: number;
  };
  levelKognitif: 'L1' | 'L2' | 'L3';
  tingkatKesulitan: 'mudah' | 'sedang' | 'sulit';
}

export interface ProjectData {
  form: FormState;
  questions: Question[];
  kisiKisi: KisiKisiItem[];
  validationReport?: ValidationReport;
}
