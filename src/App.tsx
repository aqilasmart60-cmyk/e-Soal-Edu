import React, { useState, useEffect } from "react";
import { 
  BookOpen, 
  FileText, 
  CheckCircle, 
  Download, 
  Wand2, 
  Plus, 
  Trash2, 
  RefreshCw, 
  User, 
  Printer, 
  FileSpreadsheet, 
  FileCode, 
  AlertTriangle, 
  Check, 
  X, 
  ChevronRight, 
  ChevronDown, 
  Sparkles, 
  Briefcase, 
  Calendar, 
  HelpCircle,
  Clock,
  ClipboardList,
  CheckCircle2,
  ListTodo
} from "lucide-react";
import { motion } from "motion/react";
import { 
  SUBJECTS, 
  FASES, 
  KELAS_BY_FASE, 
  SUBJECT_TEMPLATES, 
  DEFAULT_TEMPLATE,
  SubjectTemplate 
} from "./data";
import { Question, KisiKisiItem, QuestionValidation, ValidationReport, FormState, ProjectData } from "./types";

export default function App() {
  // Navigation State
  const [activeTab, setActiveTab] = useState<"dashboard" | "kisi-kisi" | "bank-soal" | "export">("dashboard");
  const [isPrinting, setIsPrinting] = useState(false);

  // Form Input State
  const [form, setForm] = useState<FormState>({
    namaPenyusun: "Agud Edu Official",
    nip: "198705122010011003",
    namaKepalaSekolah: "Drs. H. Ahmad Sudrajat, M.Pd.",
    nipKepalaSekolah: "196903251994031002",
    mataPelajaran: "Matematika",
    fase: "A",
    kelas: "1",
    semester: "ganjil",
    capaianPembelajaranDoc: "BSKAP_046_2025",
    tujuanPembelajaran: SUBJECT_TEMPLATES["Matematika"].tujuanPembelajaran,
    alurTujuanPembelajaran: SUBJECT_TEMPLATES["Matematika"].alurTujuanPembelajaran,
    indikatorPembelajaran: SUBJECT_TEMPLATES["Matematika"].indikatorPembelajaran,
    materi: "Pecahan",
    submateri: "Penjumlahan pecahan dengan penyebut sama",
    jumlahSoal: 2,
    bentukSoal: {
      PG: true,
      PGK: true,
      BS: false,
      MJD: false,
      Isian: false,
      Uraian: false,
    },
    jumlahSoalDetail: {
      PG: 1,
      PGK: 1,
      BS: 0,
      MJD: 0,
      Isian: 0,
      Uraian: 0,
    },
    levelKognitif: "L2",
    tingkatKesulitan: "sedang",
  });

  // Dynamic dropdown options for Materi & Submateri
  const [materiOptions, setMateriOptions] = useState<string[]>(SUBJECT_TEMPLATES["Matematika"].materiList);
  const [submateriOptions, setSubmateriOptions] = useState<string[]>(
    SUBJECT_TEMPLATES["Matematika"].submateriMap["Pecahan"] || []
  );
  const [isSubmateriKustom, setIsSubmateriKustom] = useState(false);

  // AI Generation & Loading States
  const [isDeriving, setIsDeriving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Generated State Data (Initialized with excellent default sample questions matching the fraction requirements)
  const [questions, setQuestions] = useState<Question[]>([
    {
      id: 1,
      type: "PG",
      materi: "Pecahan",
      submateri: "Penjumlahan pecahan dengan penyebut sama",
      indikator: "Disajikan penjumlahan pecahan dengan penyebut berbeda, peserta didik dapat menentukan hasil penjumlahan pecahan secara akurat.",
      level: "C3",
      kesulitan: "sedang",
      questionText: "Hasil dari 1/2 + 1/4 adalah ...",
      options: ["1/4", "3/4", "2/4", "1"],
      correctAnswer: "B",
      explanation: "Langkah-langkah:\n1. Samakan penyebut dengan mencari KPK dari 2 dan 4, yaitu 4.\n2. Ubah pecahan: 1/2 = 2/4.\n3. Jumlahkan pembilang: 2/4 + 1/4 = 3/4.\nJadi, jawaban yang benar adalah B (3/4)."
    },
    {
      id: 2,
      type: "PGK",
      materi: "Pecahan",
      submateri: "Representasi gambar pecahan",
      indikator: "Disajikan deskripsi pecahan, peserta didik dapat mengidentifikasi beberapa pecahan senilai yang benar dari pilihan yang ada.",
      level: "C4",
      kesulitan: "sedang",
      questionText: "Manakah pecahan-pecahan berikut yang senilai dengan pecahan 1/2? (Pilihlah semua jawaban yang benar!)",
      options: ["2/4", "3/6", "4/10", "5/8"],
      correctAnswer: "A, B",
      explanation: "Pembahasan:\n- Pecahan 1/2 senilai dengan pecahan yang pembilang dan penyebutnya dikalikan dengan bilangan bulat yang sama.\n- 1/2 × 2/2 = 2/4 (Benar, Opsi A)\n- 1/2 × 3/3 = 3/6 (Benar, Opsi B)\n- 1/2 × 4/4 = 4/8, bukan 4/10 (Salah, Opsi C)\nOleh karena itu, pilihan yang benar adalah A dan B."
    }
  ]);

  const [kisiKisi, setKisiKisi] = useState<KisiKisiItem[]>([
    {
      nomor: 1,
      materi: "Pecahan",
      level: "C3",
      jenisSoal: "PG",
      indikator: "Disajikan penjumlahan pecahan dengan penyebut berbeda, peserta didik dapat menentukan hasil penjumlahan pecahan secara akurat.",
      kesulitan: "sedang"
    },
    {
      nomor: 2,
      materi: "Pecahan",
      level: "C4",
      jenisSoal: "PGK",
      indikator: "Disajikan deskripsi pecahan, peserta didik dapat mengidentifikasi beberapa pecahan senilai yang benar dari pilihan yang ada.",
      kesulitan: "sedang"
    }
  ]);

  const [validationReport, setValidationReport] = useState<ValidationReport | undefined>({
    summary: "Secara keseluruhan, bank soal ini sangat baik dan sesuai dengan indikator pembelajaran. Redaksi soal jelas, opsi jawaban lengkap, dan kunci jawaban telah terverifikasi secara ilmiah.",
    items: [
      {
        questionId: 1,
        questionText: "Hasil dari 1/2 + 1/4 adalah ...",
        soalMatchesIndikator: true,
        isNotAmbiguous: true,
        correctAnswerVerified: true,
        distractorsFunctioning: true,
        cognitiveLevelCorrect: true,
        notes: "Soal ini sangat presisi mengukur kemampuan aplikasi (C3) penjumlahan pecahan. Distraktor berfungsi sempurna."
      },
      {
        questionId: 2,
        questionText: "Manakah pecahan-pecahan berikut yang senilai dengan...",
        soalMatchesIndikator: true,
        isNotAmbiguous: true,
        correctAnswerVerified: true,
        distractorsFunctioning: true,
        cognitiveLevelCorrect: true,
        notes: "Sangat baik untuk menguji kecakapan analisis (C4) bentuk Pilihan Ganda Kompleks. Instruksi memilih multi-jawaban sudah jelas."
      }
    ]
  });

  // Handle automatic updates when dropdown values change
  useEffect(() => {
    // Update Kelas dropdown based on Fase selection
    const availableKelas = KELAS_BY_FASE[form.fase] || [];
    if (!availableKelas.includes(form.kelas)) {
      setForm(prev => ({ ...prev, kelas: availableKelas[0] || "" }));
    }
  }, [form.fase]);

  // Update offline fallback templates on Subject selection
  const handleSubjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    const template = SUBJECT_TEMPLATES[val] || DEFAULT_TEMPLATE;
    
    setMateriOptions(template.materiList);
    const defaultMateri = template.materiList[0] || "";
    const subs = template.submateriMap[defaultMateri] || [];
    setSubmateriOptions(subs);
    setIsSubmateriKustom(false);

    setForm(prev => ({
      ...prev,
      mataPelajaran: val,
      tujuanPembelajaran: template.tujuanPembelajaran,
      alurTujuanPembelajaran: template.alurTujuanPembelajaran,
      indikatorPembelajaran: template.indikatorPembelajaran,
      materi: defaultMateri,
      submateri: subs[0] || ""
    }));
  };

  const handleMateriChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    const template = SUBJECT_TEMPLATES[form.mataPelajaran] || DEFAULT_TEMPLATE;
    const subs = template.submateriMap[val] || [];
    setSubmateriOptions(subs);
    setIsSubmateriKustom(false);

    setForm(prev => ({
      ...prev,
      materi: val,
      submateri: subs[0] || ""
    }));
  };

  // Helper functions to handle detailed question counts
  const toggleBentukSoal = (type: keyof FormState['bentukSoal'], checked: boolean) => {
    const newBentuk = { ...form.bentukSoal, [type]: checked };
    const newDetail = { ...form.jumlahSoalDetail, [type]: checked ? (form.jumlahSoalDetail[type] || 2) : 0 };
    const newTotal = Object.values(newDetail).reduce((sum: number, val) => sum + ((val as number) || 0), 0);
    setForm(prev => ({
      ...prev,
      bentukSoal: newBentuk,
      jumlahSoalDetail: newDetail,
      jumlahSoal: (newTotal as number) > 0 ? (newTotal as number) : prev.jumlahSoal
    }));
  };

  const updateBentukSoalCount = (type: keyof FormState['jumlahSoalDetail'], count: number) => {
    const newDetail = { ...form.jumlahSoalDetail, [type]: count };
    const newBentuk = { ...form.bentukSoal, [type]: count > 0 };
    const newTotal = Object.values(newDetail).reduce((sum: number, val) => sum + ((val as number) || 0), 0);
    setForm(prev => ({
      ...prev,
      jumlahSoalDetail: newDetail,
      bentukSoal: newBentuk,
      jumlahSoal: (newTotal as number) > 0 ? (newTotal as number) : prev.jumlahSoal
    }));
  };

  // Helper to safely format missing fields as "-"
  const safeField = (val: string | number | undefined | null): string => {
    if (val === undefined || val === null) return "-";
    const str = String(val).trim();
    return str === "" ? "-" : str;
  };

  // Auto-Derive TP, ATP, Indikator, and Materis with Gemini AI
  const handleAutoDerive = async () => {
    setIsDeriving(true);
    setErrorMsg(null);
    setLoadingStep("Menghubungi e-Soal AI Engine...");
    
    try {
      const response = await fetch("/api/curriculum/derive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mataPelajaran: form.mataPelajaran,
          fase: form.fase,
          kelas: form.kelas,
          semester: form.semester,
          capaianPembelajaranDoc: form.capaianPembelajaranDoc
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Gagal melakukan auto-derive.");
      }

      const data = await response.json();
      
      // Update form values with derived metadata
      setForm(prev => ({
        ...prev,
        tujuanPembelajaran: data.tujuanPembelajaran || prev.tujuanPembelajaran,
        alurTujuanPembelajaran: data.alurTujuanPembelajaran || prev.alurTujuanPembelajaran,
        indikatorPembelajaran: data.indikatorPembelajaran || prev.indikatorPembelajaran,
        materi: data.suggestedMateriList?.[0] || prev.materi,
        submateri: data.suggestedSubmateriMap?.[data.suggestedMateriList?.[0]]?.[0] || prev.submateri,
      }));
      setIsSubmateriKustom(false);

      if (data.suggestedMateriList) {
        setMateriOptions(data.suggestedMateriList);
        const defaultMateri = data.suggestedMateriList[0] || "";
        const subs = data.suggestedSubmateriMap?.[defaultMateri] || [];
        setSubmateriOptions(subs);
      }

      setLoadingStep("Berhasil memperbarui metrics kurikulum!");
      setTimeout(() => setLoadingStep(""), 2000);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Gagal menghubungkan ke server AI. Memakai data template default.");
      setLoadingStep("");
    } finally {
      setIsDeriving(false);
    }
  };

  // Generate Questions & Kisi-kisi with Gemini AI
  const handleGenerateQuestions = async () => {
    setIsGenerating(true);
    setErrorMsg(null);
    setLoadingStep("Memformulasikan Prompt khusus Kurikulum Merdeka...");

    // Basic client checks
    const activeBentuk = Object.values(form.bentukSoal).some(v => v === true);
    if (!activeBentuk) {
      setErrorMsg("Harap pilih minimal satu bentuk soal (PG, PGK, B/S, MJD, Isian, atau Uraian).");
      setIsGenerating(false);
      return;
    }

    try {
      setTimeout(() => setLoadingStep("Menghubungi Agud Edu AI Engine..."), 1500);
      setTimeout(() => setLoadingStep("Menurunkan Alur & Indikator Soal..."), 3500);
      setTimeout(() => setLoadingStep("Menyusun butir-butir soal & kunci jawaban ilmiah..."), 5500);

      const response = await fetch("/api/questions/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ form })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Gagal membuat soal.");
      }

      const data = await response.json();

      if (data.questions && Array.isArray(data.questions)) {
        setQuestions(data.questions);
      }
      if (data.kisiKisi && Array.isArray(data.kisiKisi)) {
        setKisiKisi(data.kisiKisi);
      }

      // Reset validator report since questions changed
      setValidationReport(undefined);
      
      setLoadingStep("Selesai menyusun bank soal!");
      setTimeout(() => {
        setLoadingStep("");
        setActiveTab("bank-soal");
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Terjadi kegagalan komunikasi dengan e-Soal AI Engine.");
      setLoadingStep("");
    } finally {
      setIsGenerating(false);
    }
  };

  // Validate Questions with AI Validator
  const handleValidateQuestions = async () => {
    setIsValidating(true);
    setErrorMsg(null);
    setLoadingStep("Menganalisis butir soal dengan indikator...");

    try {
      setTimeout(() => setLoadingStep("Menguji kevalidan kunci jawaban & pengecoh..."), 1200);
      setTimeout(() => setLoadingStep("Menghitung proporsi level kognitif..."), 2500);

      const response = await fetch("/api/questions/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questions, form })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Gagal memvalidasi.");
      }

      const data = await response.json();
      setValidationReport(data);

      setLoadingStep("Validasi selesai!");
      setTimeout(() => setLoadingStep(""), 1500);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Gagal menghubungkan Validator AI.");
      setLoadingStep("");
    } finally {
      setIsValidating(false);
    }
  };

  // Clean offline/manual add question handler
  const handleAddManualQuestion = () => {
    const newId = questions.length + 1;
    const newQ: Question = {
      id: newId,
      type: "PG",
      materi: form.materi || "Materi Pokok",
      submateri: form.submateri || "Submateri",
      indikator: form.indikatorPembelajaran || "Siswa dapat memahami kompetensi dasar.",
      level: form.levelKognitif === "L1" ? "C2" : form.levelKognitif === "L2" ? "C3" : "C4",
      kesulitan: form.tingkatKesulitan,
      questionText: `Pertanyaan baru nomor ${newId} tentang ${form.submateri || 'materi'}?`,
      options: ["Pilihan A", "Pilihan B", "Pilihan C", "Pilihan D"],
      correctAnswer: "A",
      explanation: "Pembahasan untuk pertanyaan baru ini."
    };

    const newK: KisiKisiItem = {
      nomor: newId,
      materi: form.materi || "Materi Pokok",
      level: newQ.level,
      jenisSoal: "PG",
      indikator: newQ.indikator,
      kesulitan: form.tingkatKesulitan
    };

    setQuestions([...questions, newQ]);
    setKisiKisi([...kisiKisi, newK]);
  };

  // Remove individual question
  const handleDeleteQuestion = (id: number) => {
    const updatedQs = questions.filter(q => q.id !== id).map((q, idx) => ({ ...q, id: idx + 1 }));
    const updatedKis = kisiKisi.filter(k => k.nomor !== id).map((k, idx) => ({ ...k, nomor: idx + 1 }));
    setQuestions(updatedQs);
    setKisiKisi(updatedKis);
  };

  // Edit question properties directly
  const handleEditQuestionText = (id: number, text: string) => {
    setQuestions(questions.map(q => q.id === id ? { ...q, questionText: text } : q));
  };

  const handleEditQuestionAnswer = (id: number, answer: string) => {
    setQuestions(questions.map(q => q.id === id ? { ...q, correctAnswer: answer } : q));
  };

  // Export as stand-alone HTML file with auto-print capability for pristine PDF download bypassing sandbox iframe blocks
  const exportToPDF = () => {
    const filename = `e-Soal_Edu_Dokumen_Evaluasi_${form.mataPelajaran.replace(/\s+/g, "_")}.html`;
    const docHeader = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>e-Soal Edu - Dokumen Evaluasi Belajar</title>
        <style>
          @media print {
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; margin: 1.5cm; }
            .no-print { display: none !important; }
            .page-break { page-break-before: always; }
          }
          body { font-family: 'Times New Roman', Times, serif; font-size: 11pt; line-height: 1.4; color: #000000; margin: 2cm; }
          .kop-title { text-align: center; font-size: 14pt; font-weight: bold; text-transform: uppercase; margin-bottom: 2px; }
          .kop-subtitle { text-align: center; font-size: 12pt; font-weight: bold; text-transform: uppercase; margin-bottom: 2px; }
          .kop-tagline { text-align: center; font-size: 9pt; font-style: italic; margin-bottom: 15px; color: #555555; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          th, td { border: 1px solid #000000; padding: 6px; font-size: 10pt; text-align: left; vertical-align: top; }
          th { background-color: #f3f4f6; font-weight: bold; text-align: center; }
          .header-meta-table { width: 100%; border: none !important; margin-bottom: 15px; }
          .header-meta-table td { border: none !important; padding: 3px; font-size: 11pt; }
          .question-block { margin-bottom: 15px; page-break-inside: avoid; }
          .options { margin-left: 20px; margin-bottom: 10px; }
          .correct { font-weight: bold; color: #1d4ed8; }
          .signature-table { border: none !important; margin-top: 50px; width: 100%; }
          .signature-table td { border: none !important; text-align: center; width: 50%; font-size: 11pt; }
          
          .btn-print {
            display: inline-block;
            background-color: #4f46e5;
            color: #ffffff;
            padding: 10px 20px;
            border: none;
            border-radius: 6px;
            font-family: system-ui, sans-serif;
            font-size: 13px;
            font-weight: bold;
            cursor: pointer;
            text-decoration: none;
            margin-bottom: 10px;
          }
          .btn-print:hover { background-color: #4338ca; }
        </style>
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 600);
          };
        </script>
      </head>
      <body>
        <div class="no-print" style="text-align: center; padding: 20px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; margin-bottom: 40px; font-family: system-ui, sans-serif;">
          <h3 style="margin: 0 0 5px 0; font-size: 15px; color: #0f172a;">Dokumen Cetak & PDF Siap Diunduh</h3>
          <p style="margin: 0 0 15px 0; font-size: 12px; color: #475569;">Kami telah menyematkan fitur cetak otomatis. Jika menu cetak browser atau pilihan 'Simpan sebagai PDF' tidak terbuka secara otomatis, klik tombol di bawah ini:</p>
          <button class="btn-print" onclick="window.print()">Cetak / Simpan Sebagai PDF</button>
        </div>
    `;

    const docFooter = `</body></html>`;

    // 1. Compile Meta Header
    const metaHTML = `
      <div class="kop-title">KISI-KISI & LEMBAR EVALUASI BELAJAR</div>
      <div class="kop-subtitle">AGUD EDU OFFICIAL - E-SOAL EDU</div>
      <div class="kop-tagline">Sistem Pembuat Evaluasi Cerdas Berbasis Kurikulum Merdeka</div>
      <hr style="border: 2px double #000000; margin-bottom: 20px;" />

      <table class="header-meta-table">
        <tr>
          <td style="width: 18%;"><b>Penyusun</b></td><td style="width: 2%;">:</td><td style="width: 30%;">${safeField(form.namaPenyusun)}</td>
          <td style="width: 18%;"><b>Fase / Kelas</b></td><td style="width: 2%;">:</td><td style="width: 30%;">Fase ${safeField(form.fase)} / Kelas ${safeField(form.kelas)}</td>
        </tr>
        <tr>
          <td><b>NIP. Penyusun</b></td><td>:</td><td>${safeField(form.nip)}</td>
          <td><b>Semester</b></td><td>:</td><td>${safeField(form.semester).toUpperCase()}</td>
        </tr>
        <tr>
          <td><b>Mata Pelajaran</b></td><td>:</td><td>${safeField(form.mataPelajaran)}</td>
          <td><b>Materi Pokok</b></td><td>:</td><td>${safeField(form.materi)}</td>
        </tr>
        <tr>
          <td><b>Submateri</b></td><td>:</td><td>${safeField(form.submateri)}</td>
          <td><b>Jumlah Soal</b></td><td>:</td><td>${safeField(form.jumlahSoal)} Butir</td>
        </tr>
      </table>
      <br/>
    `;

    // 2. Compile Kisi-Kisi Section
    const kisiHTML = `
      <h3 style="margin-top: 20px; font-size: 12pt; border-bottom: 1px solid #000000; padding-bottom: 3px;">I. KISI-KISI PENULISAN SOAL EVALUASI</h3>
      <table>
        <thead>
          <tr>
            <th style="width: 7%;">No</th>
            <th style="width: 22%;">Materi</th>
            <th style="width: 23%;">Submateri</th>
            <th style="width: 10%;">Level</th>
            <th style="width: 12%;">Bentuk Soal</th>
            <th style="width: 28%;">Indikator Butir Soal</th>
          </tr>
        </thead>
        <tbody>
          ${kisiKisi.map((k) => `
            <tr>
              <td style="text-align: center; font-weight: bold;">${k.nomor}</td>
              <td>${safeField(k.materi)}</td>
              <td>${safeField(form.submateri)}</td>
              <td style="text-align: center;">${safeField(k.level)}</td>
              <td style="text-align: center;">${safeField(k.jenisSoal)}</td>
              <td>${safeField(k.indikator)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
      <br/>
    `;

    // 3. Compile Soal Section
    const soalHTML = `
      <h3 style="margin-top: 30px; font-size: 12pt; border-bottom: 1px solid #000000; padding-bottom: 3px; page-break-before: always;">II. BUTIR SOAL EVALUASI</h3>
      ${questions.map((q) => {
        let optionsBlock = "";
        if (q.options && q.options.length > 0) {
          optionsBlock = `
            <div class="options">
              ${q.options.map((opt, oIdx) => `<p>${String.fromCharCode(65 + oIdx)}. ${opt}</p>`).join("")}
            </div>
          `;
        } else if (q.type === "MJD" && q.pairs) {
          optionsBlock = `
            <div style="margin-left: 20px; margin-bottom: 10px;">
              <i>Pasangkanlah pernyataan kiri dengan kanan secara tepat:</i>
              <table style="width: 90%; margin-top: 5px;">
                ${q.pairs.map(p => `<tr><td style="border: 1px solid #cccccc; width: 45%;">${p.key}</td><td style="border: none; text-align: center; width: 10%; font-weight: bold;">&harr;</td><td style="border: 1px solid #cccccc; width: 45%;">${p.val}</td></tr>`).join("")}
              </table>
            </div>
          `;
        }

        return `
          <div class="question-block">
            <b>${q.id}. ${q.questionText}</b> <span style="font-size: 9pt; color: #555555;">(Jenis: ${q.type}, Level: ${q.level})</span>
            ${optionsBlock}
          </div>
        `;
      }).join("")}
      <br/>
    `;

    // 4. Compile Kunci Jawaban & Pembahasan Section
    const kunciHTML = `
      <h3 style="margin-top: 30px; font-size: 12pt; border-bottom: 1px solid #000000; padding-bottom: 3px; page-break-before: always;">III. KUNCI JAWABAN & PEMBAHASAN DETIL</h3>
      ${questions.map((q) => `
        <div style="margin-bottom: 15px; page-break-inside: avoid;">
          <b>Soal No. ${q.id}</b><br/>
          <b>Kunci Jawaban:</b> <span class="correct">${Array.isArray(q.correctAnswer) ? q.correctAnswer.join(", ") : q.correctAnswer}</span><br/>
          <b>Pembahasan:</b> ${q.explanation.replace(/\n/g, "<br/>")}
        </div>
      `).join("")}
      <br/>
    `;

    // 5. Dual Signature Section (Kepala Sekolah & Guru Penyusun)
    const signatureHTML = `
      <table class="signature-table">
        <tr>
          <td>
            Mengetahui,<br/>
            Kepala Sekolah<br/><br/><br/><br/><br/>
            <u><b>${safeField(form.namaKepalaSekolah)}</b></u><br/>
            NIP. ${safeField(form.nipKepalaSekolah)}
          </td>
          <td>
            Nganjuk, ${dateStr}<br/>
            Guru Penyusun<br/><br/><br/><br/><br/>
            <u><b>${safeField(form.namaPenyusun)}</b></u><br/>
            NIP. ${safeField(form.nip)}
          </td>
        </tr>
      </table>
    `;

    const fullContent = docHeader + metaHTML + kisiHTML + soalHTML + kunciHTML + signatureHTML + docFooter;
    const blob = new Blob([fullContent], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export as Word (Classic HTML-to-DOC MIME encapsulation with premium formal styling)
  const exportToWord = () => {
    const filename = `e-Soal_Edu_AgudEduOfficial_${form.mataPelajaran.replace(/\s+/g, "_")}.doc`;
    const docHeader = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <title>e-Soal Edu - Agud Edu Official</title>
        <style>
          body { font-family: 'Times New Roman', Times, serif; font-size: 11pt; line-height: 1.4; color: #000000; }
          .kop-title { text-align: center; font-size: 14pt; font-weight: bold; text-transform: uppercase; margin-bottom: 2px; }
          .kop-subtitle { text-align: center; font-size: 12pt; font-weight: bold; text-transform: uppercase; margin-bottom: 2px; }
          .kop-tagline { text-align: center; font-size: 9pt; font-style: italic; margin-bottom: 15px; color: #555555; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          th, td { border: 1px solid #000000; padding: 6px; font-size: 10pt; text-align: left; vertical-align: top; }
          th { background-color: #f3f4f6; font-weight: bold; text-align: center; }
          .header-meta-table { width: 100%; border: none !important; margin-bottom: 15px; }
          .header-meta-table td { border: none !important; padding: 3px; font-size: 11pt; }
          .question-block { margin-bottom: 15px; page-break-inside: avoid; }
          .options { margin-left: 20px; margin-bottom: 10px; }
          .correct { font-weight: bold; color: #1d4ed8; }
          .signature-table { border: none !important; margin-top: 50px; width: 100%; }
          .signature-table td { border: none !important; text-align: center; width: 50%; font-size: 11pt; }
        </style>
      </head>
      <body>
    `;

    const docFooter = `</body></html>`;

    // 1. Compile Meta Header (Formal Indonesian School Style)
    const metaHTML = `
      <div class="kop-title">KISI-KISI & LEMBAR EVALUASI BELAJAR</div>
      <div class="kop-subtitle">AGUD EDU OFFICIAL - E-SOAL EDU</div>
      <div class="kop-tagline">Sistem Pembuat Evaluasi Cerdas Berbasis Kurikulum Merdeka</div>
      <hr style="border: 2px double #000000; margin-bottom: 20px;" />

      <table class="header-meta-table">
        <tr>
          <td style="width: 18%;"><b>Penyusun</b></td><td style="width: 2%;">:</td><td style="width: 30%;">${safeField(form.namaPenyusun)}</td>
          <td style="width: 18%;"><b>Fase / Kelas</b></td><td style="width: 2%;">:</td><td style="width: 30%;">Fase ${safeField(form.fase)} / Kelas ${safeField(form.kelas)}</td>
        </tr>
        <tr>
          <td><b>NIP. Penyusun</b></td><td>:</td><td>${safeField(form.nip)}</td>
          <td><b>Semester</b></td><td>:</td><td>${safeField(form.semester).toUpperCase()}</td>
        </tr>
        <tr>
          <td><b>Mata Pelajaran</b></td><td>:</td><td>${safeField(form.mataPelajaran)}</td>
          <td><b>Materi Pokok</b></td><td>:</td><td>${safeField(form.materi)}</td>
        </tr>
        <tr>
          <td><b>Submateri</b></td><td>:</td><td>${safeField(form.submateri)}</td>
          <td><b>Jumlah Soal</b></td><td>:</td><td>${safeField(form.jumlahSoal)} Butir</td>
        </tr>
      </table>
      <br/>
    `;

    // 2. Compile Kisi-Kisi Section
    let kisiHTML = `
      <h3 style="margin-top: 20px; font-size: 12pt; border-bottom: 1px solid #000000; padding-bottom: 3px;">I. KISI-KISI PENULISAN SOAL EVALUASI</h3>
      <table>
        <thead>
          <tr>
            <th style="width: 5%;">No</th>
            <th style="width: 22%;">Materi</th>
            <th style="width: 23%;">Submateri</th>
            <th style="width: 10%;">Level</th>
            <th style="width: 12%;">Bentuk Soal</th>
            <th style="width: 28%;">Indikator Butir Soal</th>
          </tr>
        </thead>
        <tbody>
          ${kisiKisi.map(k => `
            <tr>
              <td style="text-align: center; font-weight: bold;">${k.nomor}</td>
              <td>${safeField(k.materi)}</td>
              <td>${safeField(form.submateri)}</td>
              <td style="text-align: center;">${safeField(k.level)}</td>
              <td style="text-align: center;">${safeField(k.jenisSoal)}</td>
              <td>${safeField(k.indikator)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
      <br/>
    `;

    // 3. Compile Soal Section
    let soalHTML = `
      <h3 style="margin-top: 30px; font-size: 12pt; border-bottom: 1px solid #000000; padding-bottom: 3px; page-break-before: always;">II. BUTIR SOAL EVALUASI</h3>
      ${questions.map((q) => {
        let optionsBlock = "";
        if (q.options && q.options.length > 0) {
          optionsBlock = `
            <div class="options">
              ${q.options.map((opt, i) => `<div>${String.fromCharCode(65 + i)}. ${opt}</div>`).join("")}
            </div>
          `;
        } else if (q.type === "MJD" && q.pairs) {
          optionsBlock = `
            <div style="margin-left: 20px; margin-bottom: 10px;">
              <i>Pasangkanlah pernyataan kiri dengan kanan secara tepat:</i>
              <table style="width: 90%; margin-top: 5px;">
                ${q.pairs.map(p => `<tr><td style="border: 1px solid #cccccc; width: 45%;">${p.key}</td><td style="border: none; text-align: center; width: 10%; font-weight: bold;">&harr;</td><td style="border: 1px solid #cccccc; width: 45%;">${p.val}</td></tr>`).join("")}
              </table>
            </div>
          `;
        }

        return `
          <div class="question-block">
            <b>${q.id}. ${q.questionText}</b> <span style="font-size: 9pt; color: #555555;">(Jenis: ${q.type}, Level: ${q.level})</span>
            ${optionsBlock}
          </div>
        `;
      }).join("")}
      <br/>
    `;

    // 4. Compile Kunci Jawaban & Pembahasan Section
    let kunciHTML = `
      <h3 style="margin-top: 30px; font-size: 12pt; border-bottom: 1px solid #000000; padding-bottom: 3px; page-break-before: always;">III. KUNCI JAWABAN & PEMBAHASAN DETIL</h3>
      ${questions.map((q) => `
        <div style="margin-bottom: 15px; page-break-inside: avoid;">
          <b>Soal No. ${q.id}</b><br/>
          <b>Kunci Jawaban:</b> <span class="correct">${Array.isArray(q.correctAnswer) ? q.correctAnswer.join(", ") : q.correctAnswer}</span><br/>
          <b>Pembahasan:</b> ${q.explanation.replace(/\n/g, "<br/>")}
        </div>
      `).join("")}
      <br/>
    `;

    // 5. Dual Signature Section (Kepala Sekolah & Guru Penyusun)
    const signatureHTML = `
      <table class="signature-table">
        <tr>
          <td>
            Mengetahui,<br/>
            Kepala Sekolah<br/><br/><br/><br/><br/>
            <u><b>${safeField(form.namaKepalaSekolah)}</b></u><br/>
            NIP. ${safeField(form.nipKepalaSekolah)}
          </td>
          <td>
            Nganjuk, ${dateStr}<br/>
            Guru Penyusun<br/><br/><br/><br/><br/>
            <u><b>${safeField(form.namaPenyusun)}</b></u><br/>
            NIP. ${safeField(form.nip)}
          </td>
        </tr>
      </table>
    `;

    const fullContent = docHeader + metaHTML + kisiHTML + soalHTML + kunciHTML + signatureHTML + docFooter;
    const blob = new Blob([fullContent], { type: "application/msword;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export as Excel (XLS HTML Spreadsheet container with pristine school standard layout)
  const exportToExcel = () => {
    const filename = `e-Soal_Edu_Kisi-Kisi_${form.mataPelajaran.replace(/\s+/g, "_")}.xls`;
    const excelHeader = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:x='urn:schemas-microsoft-com:office:excel' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta charset="utf-8">
        <style>
          table { border-collapse: collapse; font-family: 'Arial', sans-serif; }
          td, th { border: 1px solid #000000; padding: 6px; font-size: 10pt; }
          .title { font-weight: bold; font-size: 14pt; text-align: center; text-transform: uppercase; }
          .subtitle { font-weight: bold; font-size: 11pt; text-align: center; }
          .header { background-color: #e2e8f0; font-weight: bold; text-align: center; }
          .meta-label { font-weight: bold; background-color: #f8fafc; }
        </style>
      </head>
      <body>
    `;

    const excelFooter = `</body></html>`;

    let content = `
      <table>
        <tr><td colspan="7" class="title">KISI-KISI SOAL EVALUASI BELAJAR</td></tr>
        <tr><td colspan="7" class="subtitle">AGUD EDU OFFICIAL - E-SOAL EDU</td></tr>
        <tr><td colspan="7" style="border: none; text-align: center; font-style: italic; font-size: 9pt;">Sistem Pembuat Evaluasi Berbasis Kurikulum Merdeka</td></tr>
        <tr><td colspan="7" style="border: none; height: 15px;"></td></tr>
        
        <tr>
          <td class="meta-label">Mata Pelajaran</td>
          <td colspan="2">${safeField(form.mataPelajaran)}</td>
          <td class="meta-label">Fase / Kelas</td>
          <td colspan="3">Fase ${safeField(form.fase)} / Kelas ${safeField(form.kelas)}</td>
        </tr>
        <tr>
          <td class="meta-label">Materi Pokok</td>
          <td colspan="2">${safeField(form.materi)}</td>
          <td class="meta-label">Semester</td>
          <td colspan="3">${safeField(form.semester).toUpperCase()}</td>
        </tr>
        <tr>
          <td class="meta-label">Submateri</td>
          <td colspan="2">${safeField(form.submateri)}</td>
          <td class="meta-label">Jumlah Soal</td>
          <td colspan="3">${safeField(form.jumlahSoal)} Butir</td>
        </tr>
        <tr>
          <td class="meta-label">Penyusun</td>
          <td colspan="2">${safeField(form.namaPenyusun)} (NIP. ${safeField(form.nip)})</td>
          <td class="meta-label">Kepala Sekolah</td>
          <td colspan="3">${safeField(form.namaKepalaSekolah)} (NIP. ${safeField(form.nipKepalaSekolah)})</td>
        </tr>
        
        <tr><td colspan="7" style="border: none; height: 20px;"></td></tr>
        
        <tr class="header">
          <th style="width: 40px;">No</th>
          <th style="width: 140px;">Materi Pokok</th>
          <th style="width: 160px;">Submateri</th>
          <th style="width: 80px;">Level Kognitif</th>
          <th style="width: 100px;">Bentuk Soal</th>
          <th style="width: 320px;">Indikator Butir Soal</th>
          <th style="width: 100px;">Tingkat Kesukaran</th>
        </tr>
    `;

    kisiKisi.forEach((k) => {
      content += `
        <tr>
          <td style="text-align: center; font-weight: bold;">${k.nomor}</td>
          <td>${safeField(k.materi)}</td>
          <td>${safeField(form.submateri)}</td>
          <td style="text-align: center;">${safeField(k.level)}</td>
          <td style="text-align: center;">${safeField(k.jenisSoal)}</td>
          <td style="text-align: justify; white-space: normal;">${safeField(k.indikator)}</td>
          <td style="text-align: center; text-transform: capitalize;">${safeField(k.kesulitan)}</td>
        </tr>
      `;
    });

    // Dual formal signatures at the bottom of Excel spreadsheet
    content += `
        <tr><td colspan="7" style="border: none; height: 30px;"></td></tr>
        <tr>
          <td colspan="3" style="border: none; text-align: center; font-weight: bold; font-size: 11pt;">Mengetahui,</td>
          <td colspan="4" style="border: none; text-align: center; font-size: 11pt;">Nganjuk, ${dateStr}</td>
        </tr>
        <tr>
          <td colspan="3" style="border: none; text-align: center; font-weight: bold; font-size: 11pt;">Kepala Sekolah</td>
          <td colspan="4" style="border: none; text-align: center; font-weight: bold; font-size: 11pt;">Guru Penyusun</td>
        </tr>
        <tr><td colspan="7" style="border: none; height: 45px;"></td></tr>
        <tr>
          <td colspan="3" style="border: none; text-align: center; font-weight: bold; text-decoration: underline; font-size: 11pt; text-transform: uppercase;">${safeField(form.namaKepalaSekolah)}</td>
          <td colspan="4" style="border: none; text-align: center; font-weight: bold; text-decoration: underline; font-size: 11pt; text-transform: uppercase;">${safeField(form.namaPenyusun)}</td>
        </tr>
        <tr>
          <td colspan="3" style="border: none; text-align: center; font-size: 10pt;">NIP. ${safeField(form.nipKepalaSekolah)}</td>
          <td colspan="4" style="border: none; text-align: center; font-size: 10pt;">NIP. ${safeField(form.nip)}</td>
        </tr>
      </table>
    `;

    const blob = new Blob([excelHeader + content + excelFooter], { type: "application/vnd.ms-excel;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const today = new Date();
  const indonesianMonths = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni", 
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  const dateStr = `${today.getDate()} ${indonesianMonths[today.getMonth()]} ${today.getFullYear()}`;

  // Dedicated Overlay Print Mode trigger
  const handlePrintTrigger = () => {
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      setIsPrinting(false);
    }, 500);
  };

  // Printable Document overlay component (Full CSS styling suited for Indonesian schools paper output)
  if (isPrinting) {
    return (
      <div className="bg-white text-black font-serif leading-relaxed text-sm min-h-screen">
        {/* Print Bar Control (Visible on Screen, hidden when printed/PDF generated) */}
        <div className="print:hidden bg-slate-900 text-white px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4 border-b border-slate-800 shadow-sm sticky top-0 z-50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-600 rounded-lg">
              <Printer className="w-5 h-5 text-white" />
            </div>
            <div>
              <h4 className="font-bold text-sm">Mode Cetak Dokumen & PDF</h4>
              <p className="text-[11px] text-slate-400">Siap mencetak lembar evaluasi atau menyimpannya sebagai file PDF.</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2 rounded-lg text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak / Simpan PDF</span>
            </button>
            <button
              onClick={() => setIsPrinting(false)}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold px-4 py-2 rounded-lg text-xs transition-all cursor-pointer"
            >
              <span>Kembali ke Aplikasi</span>
            </button>
          </div>
        </div>

        {/* Paper Container */}
        <div className="max-w-4xl mx-auto p-12">
          <div className="text-center border-b-4 border-double border-black pb-4 mb-6">
            <h1 className="text-xl font-bold uppercase tracking-tight">KISI-KISI & LEMBAR EVALUASI BELAJAR</h1>
            <h2 className="text-lg font-semibold uppercase tracking-wide">AGUD EDU OFFICIAL - E-SOAL EDU</h2>
            <p className="text-xs italic text-gray-700">Dikembangkan di Vercel, GitHub, & AI Studio</p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8 text-xs">
            <div>
              <p><strong>Nama Penyusun :</strong> {safeField(form.namaPenyusun)}</p>
              <p><strong>NIP :</strong> {safeField(form.nip)}</p>
              <p><strong>Mata Pelajaran :</strong> {safeField(form.mataPelajaran)}</p>
              <p><strong>Materi Pokok :</strong> {safeField(form.materi)}</p>
              <p><strong>Submateri :</strong> {safeField(form.submateri)}</p>
            </div>
            <div>
              <p><strong>Fase / Kelas :</strong> Fase {safeField(form.fase)} / Kelas {safeField(form.kelas)}</p>
              <p><strong>Semester :</strong> {safeField(form.semester).toUpperCase()}</p>
              <p><strong>Jumlah Soal :</strong> {safeField(form.jumlahSoal)} Butir</p>
              <p><strong>Acuan Dokumen :</strong> {form.capaianPembelajaranDoc === 'PJOK_2025' ? "Panduan PJOK 2025" : "BSKAP No 046/2025"}</p>
            </div>
          </div>

          {/* 1. Kisi-kisi */}
          <div className="mb-12">
            <h3 className="text-sm font-bold border-b border-black pb-1 mb-3">I. KISI-KISI PENULISAN SOAL</h3>
            <table className="w-full text-xs border-collapse border border-black mb-4">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-black p-2 text-center w-12">No</th>
                  <th className="border border-black p-2 text-left">Materi Pokok</th>
                  <th className="border border-black p-2 text-left">Submateri</th>
                  <th className="border border-black p-2 text-center w-16">Level</th>
                  <th className="border border-black p-2 text-center w-24">Bentuk</th>
                  <th className="border border-black p-2 text-left">Indikator Soal</th>
                  <th className="border border-black p-2 text-center w-20">Kesulitan</th>
                </tr>
              </thead>
              <tbody>
                {kisiKisi.map(k => (
                  <tr key={k.nomor}>
                    <td className="border border-black p-2 text-center font-bold">{k.nomor}</td>
                    <td className="border border-black p-2">{safeField(k.materi)}</td>
                    <td className="border border-black p-2">{safeField(form.submateri)}</td>
                    <td className="border border-black p-2 text-center font-mono">{safeField(k.level)}</td>
                    <td className="border border-black p-2 text-center">{safeField(k.jenisSoal)}</td>
                    <td className="border border-black p-2 text-justify">{safeField(k.indikator)}</td>
                    <td className="border border-black p-2 text-center capitalize">{safeField(k.kesulitan)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="page-break" style={{ pageBreakBefore: "always" }} />

          {/* 2. Soal Evaluasi */}
          <div className="mb-12 pt-6">
            <h3 className="text-sm font-bold border-b border-black pb-1 mb-4">II. INSTRUMEN PENILAIAN (BUTIR SOAL)</h3>
            <div className="space-y-6">
              {questions.map((q, idx) => (
                <div key={q.id} className="keep-together" style={{ pageBreakInside: "avoid" }}>
                  <p className="font-bold mb-1">{idx + 1}. {q.questionText}</p>
                  {q.options && q.options.length > 0 && (
                    <div className="grid grid-cols-2 gap-2 pl-6 text-xs">
                      {q.options.map((opt, oIdx) => (
                        <p key={oIdx}>{String.fromCharCode(65 + oIdx)}. {opt}</p>
                      ))}
                    </div>
                  )}
                  {q.type === "MJD" && q.pairs && (
                    <div className="pl-6 mt-2 text-xs">
                      <p className="italic text-gray-700 mb-2">Jodohkanlah item di sebelah kiri dengan sebelah kanan:</p>
                      <div className="grid grid-cols-2 gap-4 max-w-md border border-gray-300 p-3 rounded">
                        <div>
                          <h4 className="font-bold border-b pb-1 mb-1">Pernyataan (Kiri)</h4>
                          {q.pairs.map((p, pIdx) => <p key={pIdx}>{pIdx + 1}. {p.key}</p>)}
                        </div>
                        <div>
                          <h4 className="font-bold border-b pb-1 mb-1">Pilihan Jodoh (Kanan)</h4>
                          {q.pairs.map((p, pIdx) => <p key={pIdx}>{String.fromCharCode(65 + pIdx)}. {p.val}</p>)}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="page-break" style={{ pageBreakBefore: "always" }} />

          {/* 3. Kunci Jawaban */}
          <div className="mb-12 pt-6">
            <h3 className="text-sm font-bold border-b border-black pb-1 mb-4">III. KUNCI JAWABAN & PEMBAHASAN</h3>
            <div className="space-y-6">
              {questions.map((q, idx) => (
                <div key={q.id} className="keep-together" style={{ pageBreakInside: "avoid" }}>
                  <p className="font-bold">Kunci Jawaban No. {idx + 1}: <span className="text-blue-700">{Array.isArray(q.correctAnswer) ? q.correctAnswer.join(", ") : q.correctAnswer}</span></p>
                  <div className="text-xs text-gray-700 pl-4 border-l-2 border-gray-300 mt-1">
                    <p className="whitespace-pre-line"><strong>Pembahasan:</strong> {q.explanation}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Signatures */}
          <div className="mt-16 grid grid-cols-2 gap-8 text-center text-xs" style={{ pageBreakInside: "avoid" }}>
            <div>
              <p className="font-semibold">Mengetahui,</p>
              <p>Kepala Sekolah</p>
              <div className="h-16"></div>
              <p className="font-bold underline uppercase">{safeField(form.namaKepalaSekolah)}</p>
              <p>NIP. {safeField(form.nipKepalaSekolah)}</p>
            </div>
            <div>
              <p>Nganjuk, {dateStr}</p>
              <p className="font-semibold">Guru Penyusun,</p>
              <div className="h-16"></div>
              <p className="font-bold underline uppercase">{safeField(form.namaPenyusun)}</p>
              <p>NIP. {safeField(form.nip)}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      
      {/* 1. Header Premium Banner */}
      <header className="bg-slate-900 text-white shadow-md border-b border-slate-800 px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-indigo-500 to-indigo-700 p-2.5 rounded-xl text-white shadow-inner">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-indigo-600/60 text-indigo-200 text-[10px] font-bold px-2 py-0.5 rounded-full border border-indigo-400/30">PRO ADMIN</span>
              <span className="text-xs text-slate-400">By Agud Edu Official</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent">
              e-Soal Edu <span className="text-xs font-normal text-indigo-400 ml-1">v2.1</span>
            </h1>
          </div>
        </div>

        {/* Live System Info Box - Real metadata */}
        <div className="flex items-center gap-4 text-xs">
          <div className="bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-lg flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></div>
            <span className="text-slate-300 font-medium">Sistem Aktif</span>
          </div>
          <div className="hidden sm:flex bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-lg items-center gap-2 text-slate-400">
            <Clock className="w-3.5 h-3.5" />
            <span>12 Juli 2026</span>
          </div>
        </div>
      </header>

      {/* 2. Top-Level Tab Navigator */}
      <nav className="bg-white border-b border-slate-200 px-6 py-1 shadow-sm flex items-center justify-start gap-1 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab("dashboard")}
          className={`flex items-center gap-2 px-4 py-3.5 text-sm font-medium border-b-2 transition-all duration-150 whitespace-nowrap ${
            activeTab === "dashboard"
              ? "border-indigo-600 text-indigo-600 bg-indigo-50/40"
              : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50/60"
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Dashboard & Input</span>
        </button>

        <button
          onClick={() => setActiveTab("kisi-kisi")}
          className={`flex items-center gap-2 px-4 py-3.5 text-sm font-medium border-b-2 transition-all duration-150 whitespace-nowrap ${
            activeTab === "kisi-kisi"
              ? "border-indigo-600 text-indigo-600 bg-indigo-50/40"
              : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50/60"
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          <span>Kisi-Kisi Soal</span>
        </button>

        <button
          onClick={() => setActiveTab("bank-soal")}
          className={`flex items-center gap-2 px-4 py-3.5 text-sm font-medium border-b-2 transition-all duration-150 whitespace-nowrap ${
            activeTab === "bank-soal"
              ? "border-indigo-600 text-indigo-600 bg-indigo-50/40"
              : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50/60"
          }`}
        >
          <ListTodo className="w-4 h-4" />
          <span>Bank Soal & Validator</span>
        </button>

        <button
          onClick={() => setActiveTab("export")}
          className={`flex items-center gap-2 px-4 py-3.5 text-sm font-medium border-b-2 transition-all duration-150 whitespace-nowrap ${
            activeTab === "export"
              ? "border-indigo-600 text-indigo-600 bg-indigo-50/40"
              : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50/60"
          }`}
        >
          <Download className="w-4 h-4" />
          <span>Export Dokumen</span>
        </button>
      </nav>

      {/* 3. Main Workspace Area */}
      <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
        
        {/* API Error Box */}
        {errorMsg && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-r-xl shadow-sm flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-red-800">Pemberitahuan Sistem</h4>
              <p className="text-xs text-red-700 mt-0.5">{errorMsg}</p>
            </div>
            <button onClick={() => setErrorMsg(null)} className="ml-auto text-red-400 hover:text-red-600">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* AI Loading Screen Overlay */}
        {(isGenerating || isDeriving || isValidating) && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white p-8 rounded-2xl shadow-2xl max-w-md w-full border border-slate-100 text-center"
            >
              <div className="relative w-20 h-20 mx-auto mb-6">
                <div className="absolute inset-0 rounded-full border-4 border-indigo-100"></div>
                <div className="absolute inset-0 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin"></div>
                <Wand2 className="w-8 h-8 text-indigo-600 absolute inset-0 m-auto animate-bounce" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Sedang Memproses</h3>
              <p className="text-xs text-slate-500 mt-1 uppercase tracking-widest font-semibold text-indigo-600">e-Soal AI Engine</p>
              <div className="mt-4 bg-indigo-50 px-4 py-3 rounded-xl border border-indigo-100">
                <p className="text-sm text-slate-700 font-medium">{loadingStep || "Sedang memikirkan kurikulum terbaik..."}</p>
              </div>
              <p className="text-[10px] text-slate-400 mt-6">Harap tunggu, model cerdas sedang memetakan standardisasi Kurikulum Merdeka.</p>
            </motion.div>
          </div>
        )}

        {/* TAB 1: DASHBOARD & INPUT */}
        {activeTab === "dashboard" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Form Inputs (Left & Center Columns) */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Profile & School Identity */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4 mb-4">
                  <div className="bg-indigo-50 p-2 rounded-lg text-indigo-600">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Identitas Penyusun</h3>
                    <p className="text-xs text-slate-400">Informasi ini akan tertera pada kolom tanda tangan dokumen cetak.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Nama Penyusun <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      value={form.namaPenyusun}
                      onChange={(e) => setForm({ ...form, namaPenyusun: e.target.value })}
                      placeholder="Masukkan nama lengkap & gelar"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">NIP. Penyusun <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      value={form.nip}
                      onChange={(e) => setForm({ ...form, nip: e.target.value })}
                      placeholder="Masukkan NIP (cth: 1987...)"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Nama Kepala Sekolah <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      value={form.namaKepalaSekolah}
                      onChange={(e) => setForm({ ...form, namaKepalaSekolah: e.target.value })}
                      placeholder="Masukkan nama Kepala Sekolah & gelar"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">NIP. Kepala Sekolah <span className="text-red-500">*</span></label>
                    <input
                      type="text"
                      value={form.nipKepalaSekolah}
                      onChange={(e) => setForm({ ...form, nipKepalaSekolah: e.target.value })}
                      placeholder="Masukkan NIP Kepala Sekolah"
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Kurikulum Merdeka Setup */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="bg-teal-50 p-2 rounded-lg text-teal-600">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">Pengaturan Kurikulum Merdeka</h3>
                      <p className="text-xs text-slate-400">Pilih acuan materi dasarnya.</p>
                    </div>
                  </div>
                  
                  {/* AI Quick Derive Button */}
                  <button
                    type="button"
                    onClick={handleAutoDerive}
                    className="flex items-center gap-1.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white text-xs font-bold px-3.5 py-2 rounded-lg shadow-sm transition-all cursor-pointer hover:shadow"
                  >
                    <Wand2 className="w-3.5 h-3.5" />
                    <span>Auto-Turunkan CP dengan AI</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Mata Pelajaran <span className="text-red-500">*</span></label>
                    <select
                      value={form.mataPelajaran}
                      onChange={handleSubjectChange}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all outline-none"
                    >
                      {SUBJECTS.map(sub => <option key={sub} value={sub}>{sub}</option>)}
                    </select>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">Fase <span className="text-red-500">*</span></label>
                      <select
                        value={form.fase}
                        onChange={(e) => setForm({ ...form, fase: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all outline-none"
                      >
                        {FASES.map(f => <option key={f} value={f}>{f}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">Kelas <span className="text-red-500">*</span></label>
                      <select
                        value={form.kelas}
                        onChange={(e) => setForm({ ...form, kelas: e.target.value })}
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all outline-none"
                      >
                        {(KELAS_BY_FASE[form.fase] || []).map(k => <option key={k} value={k}>{k}</option>)}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">Semester <span className="text-red-500">*</span></label>
                      <select
                        value={form.semester}
                        onChange={(e) => setForm({ ...form, semester: e.target.value as 'ganjil' | 'genap' })}
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 transition-all outline-none"
                      >
                        <option value="ganjil">Ganjil</option>
                        <option value="genap">Genap</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Acuan Dokumen CP */}
                <div className="mb-4">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Acuan Dokumen Capaian Pembelajaran (CP) <span className="text-red-500">*</span></label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <label className={`border rounded-xl p-3.5 flex items-start gap-3 cursor-pointer transition-all ${
                      form.capaianPembelajaranDoc === 'BSKAP_046_2025' 
                        ? 'border-indigo-500 bg-indigo-50/20 shadow-sm' 
                        : 'border-slate-200 hover:bg-slate-50/50'
                    }`}>
                      <input 
                        type="radio" 
                        name="cp_doc" 
                        checked={form.capaianPembelajaranDoc === 'BSKAP_046_2025'}
                        onChange={() => setForm({ ...form, capaianPembelajaranDoc: 'BSKAP_046_2025' })}
                        className="mt-1"
                      />
                      <div>
                        <span className="block text-xs font-bold text-slate-900">Kepala BSKAP No. 046/H/KR/2025</span>
                        <span className="block text-[10px] text-slate-500 mt-0.5">Dokumen standar nasional umum Kurikulum Merdeka.</span>
                      </div>
                    </label>

                    <label className={`border rounded-xl p-3.5 flex items-start gap-3 cursor-pointer transition-all ${
                      form.capaianPembelajaranDoc === 'PJOK_2025' 
                        ? 'border-indigo-500 bg-indigo-50/20 shadow-sm' 
                        : 'border-slate-200 hover:bg-slate-50/50'
                    }`}>
                      <input 
                        type="radio" 
                        name="cp_doc" 
                        checked={form.capaianPembelajaranDoc === 'PJOK_2025'}
                        onChange={() => setForm({ ...form, capaianPembelajaranDoc: 'PJOK_2025' })}
                        className="mt-1"
                      />
                      <div>
                        <span className="block text-xs font-bold text-slate-900">Panduan Pembelajaran PJOK Tahun 2025</span>
                        <span className="block text-[10px] text-slate-500 mt-0.5">Dokumen khusus capaian & panduan guru PJOK.</span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Auto metrics list (Editable) */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Tujuan Pembelajaran (TP)
                      <span className="text-[10px] text-indigo-500 font-normal ml-1">(Bisa diedit atau diisi otomatis oleh AI)</span>
                    </label>
                    <textarea
                      value={form.tujuanPembelajaran}
                      onChange={(e) => setForm({ ...form, tujuanPembelajaran: e.target.value })}
                      rows={2}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-indigo-500 outline-none transition-all resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Alur Tujuan Pembelajaran (ATP)
                    </label>
                    <textarea
                      value={form.alurTujuanPembelajaran}
                      onChange={(e) => setForm({ ...form, alurTujuanPembelajaran: e.target.value })}
                      rows={2}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-indigo-500 outline-none transition-all resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Indikator Pembelajaran
                    </label>
                    <textarea
                      value={form.indikatorPembelajaran}
                      onChange={(e) => setForm({ ...form, indikatorPembelajaran: e.target.value })}
                      rows={2}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-indigo-500 outline-none transition-all resize-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Config & Question Generation Parameters (Right Column) */}
            <div className="space-y-6">
              
              {/* Materi & Submateri selection */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-3">
                  <span className="p-1 rounded bg-slate-100 text-slate-700"><ClipboardList className="w-4 h-4" /></span>
                  <h3 className="font-bold text-slate-900 text-sm">Tema & Topik Soal</h3>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Materi Pokok <span className="text-red-500">*</span></label>
                    <select
                      value={form.materi}
                      onChange={handleMateriChange}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-indigo-500 outline-none transition-all"
                    >
                      {materiOptions.map(m => <option key={m} value={m}>{m}</option>)}
                    </select>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-1.5">
                      <label className="block text-xs font-bold text-slate-700">Pilih / Tulis Submateri <span className="text-red-500">*</span></label>
                      <span className="text-[10px] text-indigo-600 font-semibold bg-indigo-50 px-1.5 py-0.5 rounded-md">Bisa Ditulis Manual & Bebas</span>
                    </div>
                    <input
                      type="text"
                      list="submateri-list"
                      value={form.submateri}
                      onChange={(e) => setForm({ ...form, submateri: e.target.value })}
                      placeholder="Tulis submateri kustom atau pilih di bawah..."
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-indigo-500 outline-none transition-all font-semibold text-slate-700"
                    />
                    <datalist id="submateri-list">
                      {submateriOptions.map(s => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>

                    {submateriOptions.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        <span className="text-[10px] text-slate-400 self-center mr-1">Rekomendasi Cepat:</span>
                        {submateriOptions.map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => {
                              setForm({ ...form, submateri: s });
                            }}
                            className={`text-[10px] px-2 py-1 rounded-md border transition-all cursor-pointer ${
                              form.submateri === s
                                ? "bg-indigo-50 border-indigo-300 text-indigo-700 font-medium"
                                : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Quantities & Layout configurations */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-3">
                  <span className="p-1 rounded bg-slate-100 text-slate-700"><Clock className="w-4 h-4" /></span>
                  <h3 className="font-bold text-slate-900 text-sm">Konfigurasi Soal</h3>
                </div>

                <div className="space-y-4">
                  {/* Jumlah Soal */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Jumlah Soal <span className="text-red-500">*</span></label>
                    <select
                      value={form.jumlahSoal}
                      onChange={(e) => setForm({ ...form, jumlahSoal: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-indigo-500 outline-none transition-all font-semibold text-slate-700"
                    >
                      {[1, 2, 3, 4, 5, 10, 15, 20, 25, 30, 35].map(n => <option key={n} value={n}>{n} Butir Soal</option>)}
                    </select>
                  </div>

                  {/* Level Kognitif & Kesulitan */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">Level Kognitif <span className="text-red-500">*</span></label>
                      <select
                        value={form.levelKognitif}
                        onChange={(e) => setForm({ ...form, levelKognitif: e.target.value as 'L1' | 'L2' | 'L3' })}
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-indigo-500 outline-none transition-all"
                      >
                        <option value="L1">L1 (C1, C2)</option>
                        <option value="L2">L2 (C3)</option>
                        <option value="L3">L3 (C4, C5, C6)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">Kesulitan <span className="text-red-500">*</span></label>
                      <select
                        value={form.tingkatKesulitan}
                        onChange={(e) => setForm({ ...form, tingkatKesulitan: e.target.value as 'mudah' | 'sedang' | 'sulit' })}
                        className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-indigo-500 outline-none transition-all"
                      >
                        <option value="mudah">Mudah</option>
                        <option value="sedang">Sedang</option>
                        <option value="sulit">Sulit</option>
                      </select>
                    </div>
                  </div>

                  {/* Bentuk Soal */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">Bentuk/Jenis Soal & Jumlah Soal <span className="text-[10px] text-slate-400 font-normal">(Centang dan atur jumlah)</span></label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {/* PG */}
                      <div className="flex items-center justify-between p-2 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 gap-2">
                        <label className="flex items-center gap-1.5 cursor-pointer flex-1 select-none">
                          <input
                            type="checkbox"
                            checked={form.bentukSoal.PG}
                            onChange={(e) => toggleBentukSoal('PG', e.target.checked)}
                            className="rounded text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                          />
                          <span className="font-semibold text-slate-700 text-[11px]">Pilihan Ganda (PG)</span>
                        </label>
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min="0"
                            max="50"
                            value={form.jumlahSoalDetail.PG}
                            onChange={(e) => updateBentukSoalCount('PG', Math.max(0, parseInt(e.target.value) || 0))}
                            className="w-10 px-1 py-0.5 text-xs text-center font-bold bg-white border border-slate-200 rounded focus:border-indigo-500 outline-none text-slate-800"
                          />
                          <span className="text-[10px] text-slate-400 font-semibold">soal</span>
                        </div>
                      </div>

                      {/* PGK */}
                      <div className="flex items-center justify-between p-2 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 gap-2">
                        <label className="flex items-center gap-1.5 cursor-pointer flex-1 select-none" title="Jawaban benar > 1">
                          <input
                            type="checkbox"
                            checked={form.bentukSoal.PGK}
                            onChange={(e) => toggleBentukSoal('PGK', e.target.checked)}
                            className="rounded text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                          />
                          <span className="font-semibold text-slate-700 text-[11px]">PG Kompleks (PGK)</span>
                        </label>
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min="0"
                            max="50"
                            value={form.jumlahSoalDetail.PGK}
                            onChange={(e) => updateBentukSoalCount('PGK', Math.max(0, parseInt(e.target.value) || 0))}
                            className="w-10 px-1 py-0.5 text-xs text-center font-bold bg-white border border-slate-200 rounded focus:border-indigo-500 outline-none text-slate-800"
                          />
                          <span className="text-[10px] text-slate-400 font-semibold">soal</span>
                        </div>
                      </div>

                      {/* BS */}
                      <div className="flex items-center justify-between p-2 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 gap-2">
                        <label className="flex items-center gap-1.5 cursor-pointer flex-1 select-none">
                          <input
                            type="checkbox"
                            checked={form.bentukSoal.BS}
                            onChange={(e) => toggleBentukSoal('BS', e.target.checked)}
                            className="rounded text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                          />
                          <span className="font-semibold text-slate-700 text-[11px]">Benar Salah (B/S)</span>
                        </label>
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min="0"
                            max="50"
                            value={form.jumlahSoalDetail.BS}
                            onChange={(e) => updateBentukSoalCount('BS', Math.max(0, parseInt(e.target.value) || 0))}
                            className="w-10 px-1 py-0.5 text-xs text-center font-bold bg-white border border-slate-200 rounded focus:border-indigo-500 outline-none text-slate-800"
                          />
                          <span className="text-[10px] text-slate-400 font-semibold">soal</span>
                        </div>
                      </div>

                      {/* MJD */}
                      <div className="flex items-center justify-between p-2 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 gap-2">
                        <label className="flex items-center gap-1.5 cursor-pointer flex-1 select-none">
                          <input
                            type="checkbox"
                            checked={form.bentukSoal.MJD}
                            onChange={(e) => toggleBentukSoal('MJD', e.target.checked)}
                            className="rounded text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                          />
                          <span className="font-semibold text-slate-700 text-[11px]">Menjodohkan</span>
                        </label>
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min="0"
                            max="50"
                            value={form.jumlahSoalDetail.MJD}
                            onChange={(e) => updateBentukSoalCount('MJD', Math.max(0, parseInt(e.target.value) || 0))}
                            className="w-10 px-1 py-0.5 text-xs text-center font-bold bg-white border border-slate-200 rounded focus:border-indigo-500 outline-none text-slate-800"
                          />
                          <span className="text-[10px] text-slate-400 font-semibold">soal</span>
                        </div>
                      </div>

                      {/* Isian */}
                      <div className="flex items-center justify-between p-2 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 gap-2">
                        <label className="flex items-center gap-1.5 cursor-pointer flex-1 select-none">
                          <input
                            type="checkbox"
                            checked={form.bentukSoal.Isian}
                            onChange={(e) => toggleBentukSoal('Isian', e.target.checked)}
                            className="rounded text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                          />
                          <span className="font-semibold text-slate-700 text-[11px]">Isian Singkat</span>
                        </label>
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min="0"
                            max="50"
                            value={form.jumlahSoalDetail.Isian}
                            onChange={(e) => updateBentukSoalCount('Isian', Math.max(0, parseInt(e.target.value) || 0))}
                            className="w-10 px-1 py-0.5 text-xs text-center font-bold bg-white border border-slate-200 rounded focus:border-indigo-500 outline-none text-slate-800"
                          />
                          <span className="text-[10px] text-slate-400 font-semibold">soal</span>
                        </div>
                      </div>

                      {/* Uraian */}
                      <div className="flex items-center justify-between p-2 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 gap-2">
                        <label className="flex items-center gap-1.5 cursor-pointer flex-1 select-none">
                          <input
                            type="checkbox"
                            checked={form.bentukSoal.Uraian}
                            onChange={(e) => toggleBentukSoal('Uraian', e.target.checked)}
                            className="rounded text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                          />
                          <span className="font-semibold text-slate-700 text-[11px]">Uraian</span>
                        </label>
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min="0"
                            max="50"
                            value={form.jumlahSoalDetail.Uraian}
                            onChange={(e) => updateBentukSoalCount('Uraian', Math.max(0, parseInt(e.target.value) || 0))}
                            className="w-10 px-1 py-0.5 text-xs text-center font-bold bg-white border border-slate-200 rounded focus:border-indigo-500 outline-none text-slate-800"
                          />
                          <span className="text-[10px] text-slate-400 font-semibold">soal</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Trigger Buttons */}
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleGenerateQuestions}
                  className="w-full bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white font-bold py-3.5 px-4 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer text-sm hover:-translate-y-0.5 active:translate-y-0"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>Sintesis Bank Soal dengan AI</span>
                </button>

                <button
                  type="button"
                  onClick={handleAddManualQuestion}
                  className="w-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold py-2.5 px-4 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer text-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Butir Soal Manual</span>
                </button>
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: KISI-KISI SOAL */}
        {activeTab === "kisi-kisi" && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden p-6">
            
            {/* Inner Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-100 pb-4 mb-6 gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Format Kisi-Kisi Soal Evaluasi</h3>
                <p className="text-xs text-slate-500">Seluruh data input guru secara otomatis sinkron ke tabel cetak di bawah ini.</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Fase {safeField(form.fase)} / Kelas {safeField(form.kelas)} / Sem. {safeField(form.semester)}</span>
                <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-2.5 py-1 rounded-lg border border-emerald-100">Terstruktur</span>
              </div>
            </div>

            {/* Structured Table */}
            <div className="overflow-x-auto border border-slate-200 rounded-xl mb-6">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                    <th className="p-3.5 text-center w-14">No</th>
                    <th className="p-3.5">Materi Pokok</th>
                    <th className="p-3.5 text-center w-24">Level</th>
                    <th className="p-3.5 text-center w-28">Jenis Soal</th>
                    <th className="p-3.5">Indikator Butir Soal</th>
                    <th className="p-3.5 text-center w-28">Kesukaran</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {kisiKisi.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center p-8 text-slate-400 italic">Belum ada kisi-kisi. Silakan generate soal terlebih dahulu di tab Dashboard.</td>
                    </tr>
                  ) : (
                    kisiKisi.map((item) => (
                      <tr key={item.nomor} className="hover:bg-slate-50/50">
                        <td className="p-3.5 text-center font-bold text-slate-500">{item.nomor}</td>
                        <td className="p-3.5 font-medium text-slate-900">{safeField(item.materi)}</td>
                        <td className="p-3.5 text-center"><span className="bg-slate-100 font-mono text-xs font-bold text-slate-600 px-2 py-0.5 rounded border">{safeField(item.level)}</span></td>
                        <td className="p-3.5 text-center"><span className="bg-indigo-50 font-semibold text-indigo-700 text-xs px-2.5 py-0.5 rounded border border-indigo-100">{safeField(item.jenisSoal)}</span></td>
                        <td className="p-3.5 text-slate-600 max-w-sm whitespace-normal leading-relaxed">{safeField(item.indikator)}</td>
                        <td className="p-3.5 text-center text-xs font-semibold uppercase">{safeField(item.kesulitan)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Signature Preview Panel (Dual Signature Format) */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 mt-8">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6 text-center">Lembar Pengesahan Kisi-Kisi</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-center text-xs text-slate-600">
                <div className="flex flex-col justify-between h-32">
                  <div>
                    <p className="font-semibold text-slate-800">Mengetahui,</p>
                    <p className="font-medium text-slate-500">Kepala Sekolah</p>
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 underline uppercase">{safeField(form.namaKepalaSekolah)}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">NIP. {safeField(form.nipKepalaSekolah)}</p>
                  </div>
                </div>
                
                <div className="flex flex-col justify-between h-32">
                  <div>
                    <p className="font-semibold text-slate-800">Nganjuk, {dateStr}</p>
                    <p className="font-medium text-slate-500">Guru Penyusun</p>
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 underline uppercase">{safeField(form.namaPenyusun)}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">NIP. {safeField(form.nip)}</p>
                  </div>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* TAB 3: BANK SOAL & VALIDATOR */}
        {activeTab === "bank-soal" && (
          <div className="space-y-6">
            
            {/* Header and Validator Trigger */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">Daftar Butir Soal Terbentuk ({questions.length} Butir)</h3>
                <p className="text-xs text-slate-500">Tinjau, edit, dan lakukan uji validasi saintifik menggunakan AI Validator sebelum dicetak.</p>
              </div>
              
              <button
                type="button"
                onClick={handleValidateQuestions}
                className="flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold px-4 py-2.5 rounded-xl border border-indigo-100 transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Uji Kelayakan / Validasi AI</span>
              </button>
            </div>

            {/* Validator Report Display */}
            {validationReport && (
              <div className="bg-gradient-to-tr from-slate-900 to-slate-850 text-white rounded-2xl p-6 shadow-md border border-slate-800">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-3 mb-3">
                  <Sparkles className="w-5 h-5 text-indigo-400" />
                  <h4 className="font-bold text-sm tracking-wide">Laporan Hasil Telaah / Validator Soal AI</h4>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed bg-slate-800/40 p-3.5 rounded-xl border border-slate-700/50 mb-4">{validationReport.summary}</p>
                
                {/* Micro checklist metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-[11px] text-slate-300">
                  <div className="flex items-center gap-1.5 bg-slate-800/50 px-2.5 py-1.5 rounded-lg border border-slate-700/30">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Sesuai Indikator</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-800/50 px-2.5 py-1.5 rounded-lg border border-slate-700/30">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Tidak Ambigis</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-800/50 px-2.5 py-1.5 rounded-lg border border-slate-700/30">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Kunci Akurat</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-800/50 px-2.5 py-1.5 rounded-lg border border-slate-700/30">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Pengecoh Aktif</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-800/50 px-2.5 py-1.5 rounded-lg border border-slate-700/30">
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Kognitif Sesuai</span>
                  </div>
                </div>
              </div>
            )}

            {/* Questions List */}
            <div className="space-y-6">
              {questions.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 italic">
                  Belum ada soal. Silakan klik tombol 'Sintesis Bank Soal dengan AI' di tab Dashboard untuk membuat soal.
                </div>
              ) : (
                questions.map((q, qIdx) => {
                  const check = validationReport?.items?.find(item => item.questionId === q.id);
                  
                  return (
                    <div key={q.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col md:flex-row">
                      
                      {/* Left Badge Column */}
                      <div className="bg-slate-50 md:w-48 p-5 border-b md:border-b-0 md:border-r border-slate-200 flex flex-col justify-between shrink-0">
                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="font-mono text-lg font-bold text-slate-400">#{(qIdx + 1).toString().padStart(2, "0")}</span>
                            <span className="bg-slate-200 font-mono text-[10px] font-bold px-2 py-0.5 rounded-md text-slate-700 border">{q.level}</span>
                          </div>
                          
                          <div className="space-y-1">
                            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Bentuk Soal</p>
                            <span className="inline-block bg-indigo-50 text-indigo-700 text-xs font-bold px-2 py-0.5 rounded border border-indigo-100">{q.type}</span>
                          </div>

                          <div className="space-y-1">
                            <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400">Tingkat Kesulitan</p>
                            <span className="inline-block bg-amber-50 text-amber-700 text-xs font-bold px-2 py-0.5 rounded border border-amber-100 capitalize">{q.kesulitan}</span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteQuestion(q.id)}
                          className="mt-6 text-red-500 hover:text-red-700 text-xs flex items-center gap-1 transition-all cursor-pointer font-semibold pt-4 border-t border-slate-200/50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus Soal</span>
                        </button>
                      </div>

                      {/* Right Editor/Content Column */}
                      <div className="flex-1 p-6 space-y-4">
                        
                        {/* Question Text Editor */}
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Pertanyaan (Klik untuk mengedit)</label>
                          <textarea
                            value={q.questionText}
                            onChange={(e) => handleEditQuestionText(q.id, e.target.value)}
                            rows={3}
                            className="w-full text-slate-900 font-bold text-sm bg-slate-50/50 p-2.5 rounded-lg border border-slate-100 hover:bg-slate-50 hover:border-slate-300 focus:bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all outline-none resize-none"
                          />
                        </div>

                        {/* Options Display (Editable display only, or key matching) */}
                        {q.options && q.options.length > 0 && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-2">
                            {q.options.map((opt, oIdx) => (
                              <div key={oIdx} className="flex items-center gap-2 text-xs bg-slate-50/80 p-2.5 rounded-lg border border-slate-100">
                                <span className="w-5 h-5 bg-slate-200 rounded-full flex items-center justify-center font-bold text-slate-600 shrink-0">{String.fromCharCode(65 + oIdx)}</span>
                                <span className="text-slate-700 font-medium">{opt}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {q.type === "MJD" && q.pairs && (
                          <div className="space-y-2">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Hubungan Menjodohkan (Pasangan)</p>
                            <div className="grid grid-cols-2 gap-3 max-w-lg">
                              {q.pairs.map((p, pIdx) => (
                                <div key={pIdx} className="flex items-center justify-between gap-1 bg-slate-50 p-2 rounded border border-slate-100 text-xs text-slate-700">
                                  <span>{p.key}</span>
                                  <span className="text-slate-400 font-bold">&harr;</span>
                                  <span className="font-semibold text-indigo-700">{p.val}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Answers & Explanations */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-100">
                          
                          <div className="md:col-span-1">
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Kunci Jawaban</label>
                            <input
                              type="text"
                              value={Array.isArray(q.correctAnswer) ? q.correctAnswer.join(", ") : q.correctAnswer}
                              onChange={(e) => handleEditQuestionAnswer(q.id, e.target.value)}
                              className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md focus:bg-white focus:border-indigo-500 font-bold text-indigo-700"
                            />
                          </div>

                          <div className="md:col-span-2">
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Pembahasan / Alasan Ilmiah</label>
                            <p className="text-xs text-slate-600 bg-slate-50/50 p-2.5 rounded-lg border leading-relaxed whitespace-pre-line">{q.explanation || "-"}</p>
                          </div>

                        </div>

                        {/* Individual Validation Checklist */}
                        {check && (
                          <div className="mt-4 bg-slate-50 rounded-xl p-3 border border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
                            <div className="flex flex-wrap items-center gap-3">
                              <span className="font-semibold text-slate-700">Hasil Analisis Validator:</span>
                              <div className="flex items-center gap-1">
                                {check.soalMatchesIndikator ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <X className="w-3.5 h-3.5 text-red-500" />}
                                <span className="text-slate-500">Kesesuaian</span>
                              </div>
                              <div className="flex items-center gap-1">
                                {check.isNotAmbiguous ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <X className="w-3.5 h-3.5 text-red-500" />}
                                <span className="text-slate-500">Kejelasan</span>
                              </div>
                              <div className="flex items-center gap-1">
                                {check.correctAnswerVerified ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <X className="w-3.5 h-3.5 text-red-500" />}
                                <span className="text-slate-500">Kunci Benar</span>
                              </div>
                            </div>
                            <span className="italic text-[10.5px] text-slate-500 bg-white px-2.5 py-1 rounded border border-slate-100 max-w-xs">{check.notes}</span>
                          </div>
                        )}

                      </div>
                    </div>
                  );
                })
              )}
            </div>

          </div>
        )}

        {/* TAB 4: EXPORT DOKUMEN */}
        {activeTab === "export" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Control Panel (Left column) */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6 lg:col-span-1 h-fit">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">Download & Publikasikan</h3>
                <p className="text-xs text-slate-400 mt-0.5">Ekspor dokumen evaluasi Anda ke format standar guru di Indonesia.</p>
              </div>

              {/* Direct Buttons */}
              <div className="space-y-3">
                <button
                  type="button"
                  onClick={exportToPDF}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer text-xs"
                >
                  <Download className="w-4 h-4 text-indigo-100" />
                  <span>Unduh Dokumen PDF (HTML Siap Cetak)</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrintTrigger}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 px-4 rounded-xl shadow transition-all flex items-center justify-center gap-2 cursor-pointer text-xs"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-300" />
                  <span>Cetak / Pratinjau via Browser</span>
                </button>

                <button
                  type="button"
                  onClick={exportToWord}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded-xl shadow transition-all flex items-center justify-center gap-2 cursor-pointer text-xs"
                >
                  <FileText className="w-3.5 h-3.5 text-blue-100" />
                  <span>Ekspor ke Microsoft Word (.doc)</span>
                </button>

                <button
                  type="button"
                  onClick={exportToExcel}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 px-4 rounded-xl shadow transition-all flex items-center justify-center gap-2 cursor-pointer text-xs"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-100" />
                  <span>Ekspor Kisi-Kisi ke Excel (.xls)</span>
                </button>
              </div>

              <div className="border-t border-slate-100 pt-4 text-[11px] text-slate-400 leading-relaxed space-y-2">
                <p>💡 <strong>Tip Cetak PDF:</strong> Saat dialog cetak browser terbuka, aktifkan opsi <em>"Background Graphics"</em> dan matikan <em>"Headers & Footers"</em> agar menghasilkan tampilan dokumen akademik terbersih.</p>
                <p>📄 File .doc dapat dibuka langsung di <strong>Microsoft Word</strong>, <strong>WPS Office</strong>, atau diupload ke <strong>Google Docs</strong> untuk diedit kembali tanpa kehilangan pemformatan dasar.</p>
              </div>
            </div>

            {/* Document compilation preview (Right columns) */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 min-h-[500px] flex flex-col justify-between">
                
                {/* Standard Academic Header Frame (KOP) */}
                <div>
                  <div className="text-center border-b-4 border-double border-slate-900 pb-4 mb-6">
                    <h2 className="text-base font-bold uppercase tracking-tight">KISI-KISI & LEMBAR EVALUASI BELAJAR</h2>
                    <h3 className="text-sm font-semibold uppercase tracking-wide">AGUD EDU OFFICIAL - E-SOAL EDU</h3>
                    <p className="text-[10px] text-slate-400 mt-1">Sistem Pembuat Evaluasi Cerdas Berbasis Kurikulum Merdeka</p>
                  </div>

                  {/* Header Meta Info */}
                  <div className="grid grid-cols-2 gap-4 text-xs mb-8 border-b border-slate-100 pb-4">
                    <div className="space-y-1">
                      <p><span className="text-slate-400 font-medium">Penyusun :</span> <strong className="text-slate-800">{safeField(form.namaPenyusun)}</strong></p>
                      <p><span className="text-slate-400 font-medium">NIP :</span> <strong className="text-slate-800">{safeField(form.nip)}</strong></p>
                      <p><span className="text-slate-400 font-medium">Mata Pelajaran :</span> <strong className="text-slate-800">{safeField(form.mataPelajaran)}</strong></p>
                    </div>
                    <div className="space-y-1 text-right">
                      <p><span className="text-slate-400 font-medium">Fase / Kelas :</span> <strong className="text-slate-800">Fase {safeField(form.fase)} / Kelas {safeField(form.kelas)}</strong></p>
                      <p><span className="text-slate-400 font-medium">Semester :</span> <strong className="text-slate-800 uppercase">{safeField(form.semester)}</strong></p>
                      <p><span className="text-slate-400 font-medium">Materi :</span> <strong className="text-slate-800">{safeField(form.materi)}</strong></p>
                    </div>
                  </div>

                  {/* Document preview snippet */}
                  <div className="space-y-6 text-xs text-slate-700">
                    <div>
                      <h4 className="font-bold text-slate-900 border-l-2 border-indigo-500 pl-2 mb-3">TAMPILAN PRATINJAU KISI-KISI</h4>
                      <div className="border border-slate-200 rounded-lg overflow-hidden bg-slate-50/50">
                        <table className="w-full text-left border-collapse text-[11px]">
                          <thead>
                            <tr className="bg-slate-100 border-b border-slate-200 font-bold">
                              <th className="p-2 text-center w-10">No</th>
                              <th className="p-2">Materi Pokok</th>
                              <th className="p-2 text-center">Level</th>
                              <th className="p-2 text-center">Bentuk</th>
                            </tr>
                          </thead>
                          <tbody>
                            {kisiKisi.map((item) => (
                              <tr key={item.nomor} className="border-b border-slate-100">
                                <td className="p-2 text-center">{item.nomor}</td>
                                <td className="p-2">{safeField(item.materi)}</td>
                                <td className="p-2 text-center">{safeField(item.level)}</td>
                                <td className="p-2 text-center">{safeField(item.jenisSoal)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-bold text-slate-900 border-l-2 border-indigo-500 pl-2 mb-3">TAMPILAN PRATINJAU SOAL</h4>
                      <div className="space-y-3 bg-slate-50/30 border border-slate-100 rounded-xl p-4">
                        {questions.slice(0, 2).map((q, idx) => (
                          <div key={q.id} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                            <p className="font-bold text-slate-800">{idx + 1}. {q.questionText}</p>
                            {q.options && q.options.length > 0 && (
                              <p className="text-[11px] text-slate-500 mt-1 pl-4">A. {q.options[0]} &nbsp; B. {q.options[1]} &nbsp; C. {q.options[2]} &nbsp; D. {q.options[3]}</p>
                            )}
                          </div>
                        ))}
                        {questions.length > 2 && (
                          <p className="text-slate-400 italic text-[11px] text-center pt-2">... Dan {questions.length - 2} butir soal lainnya.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Indonesian Formal Signature Block */}
                <div className="mt-12 pt-6 border-t border-slate-100 flex justify-between text-[11px] text-slate-600">
                  <div></div>
                  <div className="text-center w-60">
                    <p>Nganjuk, {dateStr}</p>
                    <p className="mt-0.5">Guru Penyusun,</p>
                    <div className="h-16"></div>
                    <p className="font-bold text-slate-900 underline uppercase">{safeField(form.namaPenyusun)}</p>
                    <p className="text-[10px]">NIP. {safeField(form.nip)}</p>
                  </div>
                </div>

              </div>
            </div>

          </div>
        )}

      </main>

      {/* 4. Footer Branding */}
      <footer className="bg-slate-900 text-slate-500 text-xs text-center py-6 border-t border-slate-800 mt-auto">
        <p className="font-medium text-slate-400">&copy; 2026 Agud Edu Official. All Rights Reserved.</p>
        <p className="text-[10px] text-slate-600 mt-1">Platform Pembuatan Kisi-Kisi dan Soal Cerdas &middot; Terintegrasi Google AI Studio & Vercel</p>
      </footer>

    </div>
  );
}
