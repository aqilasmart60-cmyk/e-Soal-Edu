import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini API client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
} else {
  console.warn("Peringatan: GEMINI_API_KEY tidak dikonfigurasi di environment variable.");
}

// 1. Endpoint: Derive Curriculum (TP, ATP, Indikator, Materi)
app.post("/api/curriculum/derive", async (req, res) => {
  try {
    if (!ai) {
      return res.status(500).json({
        error: "Kunci API Gemini (GEMINI_API_KEY) belum dikonfigurasi di Secrets."
      });
    }

    const { mataPelajaran, fase, kelas, semester, capaianPembelajaranDoc } = req.body;

    const cpDocName = capaianPembelajaranDoc === 'PJOK_2025' 
      ? "Panduan Pembelajaran PJOK Tahun 2025" 
      : "Keputusan Kepala BSKAP Nomor 046/H/KR/2025 (Umum)";

    const prompt = `
      Anda adalah pakar kurikulum nasional Indonesia (Kurikulum Merdeka) dari Agud Edu Official.
      Tugas Anda adalah menurunkan Capaian Pembelajaran (CP) menjadi Tujuan Pembelajaran (TP), Alur Tujuan Pembelajaran (ATP), dan Indikator Pembelajaran secara otomatis berdasarkan kriteria berikut:
      
      Mata Pelajaran: ${mataPelajaran || "-"}
      Fase: ${fase || "-"}
      Kelas: ${kelas || "-"}
      Semester: ${semester || "-"}
      Dokumen Acuan: ${cpDocName}

      Tolong buatkan:
      1. Tujuan Pembelajaran (TP) yang realistis dan terukur.
      2. Alur Tujuan Pembelajaran (ATP) yang runtut untuk mencapai TP tersebut.
      3. Indikator Pembelajaran (indikator keberhasilan kompetensi) yang diturunkan langsung dari ATP.
      4. Daftar Materi dan Submateri terkait yang relevan.
      5. Pilihan alternatif daftar Materi (minimal 3) dan Submateri-nya (minimal 2 per materi) yang sesuai dengan mata pelajaran dan tingkat kelas tersebut agar guru bisa memilih tema lain di masa mendatang.

      Berikan respon dalam format JSON yang valid dan bersih sesuai dengan skema JSON yang ditentukan.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Anda adalah asisten kurikulum cerdas Agud Edu Official. Respon harus selalu menggunakan Bahasa Indonesia yang formal dan sesuai dengan standar Kurikulum Merdeka terbaru.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tujuanPembelajaran: { 
              type: Type.STRING, 
              description: "Tujuan Pembelajaran (TP) yang diturunkan dari CP" 
            },
            alurTujuanPembelajaran: { 
              type: Type.STRING, 
              description: "Uraian Alur Tujuan Pembelajaran (ATP) yang runtut" 
            },
            indikatorPembelajaran: { 
              type: Type.STRING, 
              description: "Indikator Pembelajaran (indikator pencapaian kompetensi) yang diturunkan dari ATP" 
            },
            suggestedMateriList: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Daftar materi utama yang disarankan (minimal 3 pilihan)"
            },
            suggestedSubmateriMap: {
              type: Type.OBJECT,
              description: "Map berisi list submateri untuk setiap materi utama yang disarankan"
            }
          },
          required: ["tujuanPembelajaran", "alurTujuanPembelajaran", "indikatorPembelajaran", "suggestedMateriList", "suggestedSubmateriMap"]
        }
      }
    });

    const resultText = response.text;
    res.json(JSON.parse(resultText || "{}"));
  } catch (error: any) {
    console.error("Gagal melakukan auto-derive kurikulum:", error);
    res.status(500).json({ error: error.message || "Gagal menghubungi Gemini API" });
  }
});

// 2. Endpoint: Generate Soal (Questions) & Kisi-kisi
app.post("/api/questions/generate", async (req, res) => {
  try {
    if (!ai) {
      return res.status(500).json({
        error: "Kunci API Gemini (GEMINI_API_KEY) belum dikonfigurasi di Secrets."
      });
    }

    const { form } = req.body;
    if (!form) {
      return res.status(400).json({ error: "Data form tidak lengkap." });
    }

    // Determine active question types and their detailed counts
    const enabledTypes: string[] = [];
    const detailCounts = form.jumlahSoalDetail || { PG: 0, PGK: 0, BS: 0, MJD: 0, Isian: 0, Uraian: 0 };
    const enabledTypesWithCounts: string[] = [];

    if (form.bentukSoal.PG) {
      const cnt = detailCounts.PG > 0 ? detailCounts.PG : 1;
      enabledTypes.push(`PG (Pilihan Ganda Biasa)`);
      enabledTypesWithCounts.push(`PG (Pilihan Ganda Biasa): sebanyak ${cnt} butir`);
    }
    if (form.bentukSoal.PGK) {
      const cnt = detailCounts.PGK > 0 ? detailCounts.PGK : 1;
      enabledTypes.push(`PGK (Pilihan Ganda Kompleks)`);
      enabledTypesWithCounts.push(`PGK (Pilihan Ganda Kompleks - jawaban benar lebih dari 1): sebanyak ${cnt} butir`);
    }
    if (form.bentukSoal.BS) {
      const cnt = detailCounts.BS > 0 ? detailCounts.BS : 1;
      enabledTypes.push(`B/S (Benar / Salah)`);
      enabledTypesWithCounts.push(`B/S (Benar / Salah): sebanyak ${cnt} butir`);
    }
    if (form.bentukSoal.MJD) {
      const cnt = detailCounts.MJD > 0 ? detailCounts.MJD : 1;
      enabledTypes.push(`MJD (Menjodohkan)`);
      enabledTypesWithCounts.push(`MJD (Menjodohkan - mencocokkan key dan val): sebanyak ${cnt} butir`);
    }
    if (form.bentukSoal.Isian) {
      const cnt = detailCounts.Isian > 0 ? detailCounts.Isian : 1;
      enabledTypes.push(`Isian (Isian singkat)`);
      enabledTypesWithCounts.push(`Isian (Isian singkat): sebanyak ${cnt} butir`);
    }
    if (form.bentukSoal.Uraian) {
      const cnt = detailCounts.Uraian > 0 ? detailCounts.Uraian : 1;
      enabledTypes.push(`Uraian (Uraian penjelasan panjang)`);
      enabledTypesWithCounts.push(`Uraian (Uraian penjelasan panjang): sebanyak ${cnt} butir`);
    }

    if (enabledTypes.length === 0) {
      enabledTypes.push("PG (Pilihan Ganda Biasa)"); // Default if none selected
      enabledTypesWithCounts.push("PG (Pilihan Ganda Biasa): sebanyak 1 butir");
    }

    const typeConstraints = enabledTypesWithCounts.map(t => `- ${t}`).join("\n");

    const cpDocName = form.capaianPembelajaranDoc === 'PJOK_2025' 
      ? "Panduan Pembelajaran PJOK Tahun 2025" 
      : "Keputusan Kepala BSKAP Nomor 046/H/KR/2025 (Umum)";

    const prompt = `
      Anda adalah tim Ahli Pembuat Soal Profesional Kurikulum Merdeka dari Agud Edu Official.
      Tugas Anda adalah membuat sejumlah ${form.jumlahSoal || 1} soal berkualitas tinggi berdasarkan kisi-kisi dan materi berikut:

      INFORMASI GURU & KELAS:
      - Penyusun: ${form.namaPenyusun || "-"}
      - NIP: ${form.nip || "-"}
      - Mata Pelajaran: ${form.mataPelajaran || "-"}
      - Fase / Kelas / Semester: ${form.fase || "-"} / Kelas ${form.kelas || "-"} / Semester ${form.semester || "-"}
      - Dokumen Acuan: ${cpDocName}
      
      ACUAN MATERI & KOMPETENSI:
      - Tujuan Pembelajaran (TP): ${form.tujuanPembelajaran || "-"}
      - Alur Tujuan Pembelajaran (ATP): ${form.alurTujuanPembelajaran || "-"}
      - Indikator Pembelajaran: ${form.indikatorPembelajaran || "-"}
      - Materi Utama: ${form.materi || "-"}
      - Submateri: ${form.submateri || "-"}
      
      KONFIGURASI SOAL:
      - Jumlah Soal Total: ${form.jumlahSoal || 1}
      - Bentuk Soal yang Diizinkan & Target Jumlah Soalnya:
${typeConstraints}
      - Level Kognitif: ${form.levelKognitif || "L2"}
      - Tingkat Kesulitan: ${form.tingkatKesulitan || "sedang"}

      INSTRUKSI KHUSUS PEMBUATAN SOAL:
      1. Patuhi target jumlah butir soal untuk masing-masing bentuk soal yang ditentukan di atas! Total soal yang Anda hasilkan harus berjumlah persis ${form.jumlahSoal || 1} butir.
      2. Jika bentuk soal adalah PG (Pilihan Ganda), harus ada 4 opsi (A, B, C, D) dengan 1 jawaban benar.
      3. Jika bentuk soal adalah PGK (Pilihan Ganda Kompleks), berikan instruksi yang jelas (misal: "Pilihlah dua jawaban yang benar!"), sediakan 4-5 opsi, dan 'correctAnswer' harus berupa array string (contoh: ["A", "C"]).
      4. Jika bentuk soal adalah B/S, opsi haruslah ["Benar", "Salah"] dan correctAnswer berisi salah satu darinya.
      5. Jika bentuk soal adalah MJD (Menjodohkan), sediakan daftar pasangan di properti 'pairs' yang berisi item kunci ('key') dan nilai pasangannya ('val'). Nilai 'correctAnswer' mendeskripsikan jodoh yang benar.
      6. Jika bentuk soal adalah Isian atau Uraian, pastikan 'correctAnswer' berisi kunci jawaban/panduan penilaian yang objektif.
      7. Setiap soal wajib menyertakan 'explanation' (pembahasan ilmiah yang jelas dan mudah dipahami guru serta siswa).
      8. Buat kisi-kisi lengkap yang sesuai secara otomatis dengan format: Nomor Soal, Materi, Level Kognitif (sesuaikan C1 sampai C6 yang setara dengan level kognitif ${form.levelKognitif}), Jenis Soal, Indikator Soal, dan Tingkat Kesukaran.
      9. Untuk isian yang kosong/tidak diisi, mohon ganti atau representasikan dengan tanda hubung ("-").

      Hasilkan respon dalam format JSON sesuai dengan skema JSON terlampir.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Anda adalah asisten pembuatan bank soal profesional Agud Edu Official. Buatlah soal yang menantang, mendidik, bebas dari kesalahan pengetikan, dan memiliki pembahasan yang bermutu tinggi.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER, description: "Nomor urut soal dimulai dari 1" },
                  type: { type: Type.STRING, description: "Bentuk soal: 'PG', 'PGK', 'B/S', 'MJD', 'Isian', 'Uraian'" },
                  materi: { type: Type.STRING, description: "Materi soal" },
                  submateri: { type: Type.STRING, description: "Submateri soal" },
                  indikator: { type: Type.STRING, description: "Indikator soal khusus yang diuji" },
                  level: { type: Type.STRING, description: "Level kognitif taksonomi Bloom (C1-C6)" },
                  kesulitan: { type: Type.STRING, description: "Tingkat kesulitan: 'mudah', 'sedang', 'sulit'" },
                  questionText: { type: Type.STRING, description: "Teks pertanyaan lengkap" },
                  options: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING }, 
                    description: "Pilihan jawaban (hanya untuk PG, PGK, B/S)" 
                  },
                  correctAnswer: { 
                    type: Type.STRING, 
                    description: "Kunci jawaban benar. Untuk PGK, kembalikan dalam format string terpisah koma seperti 'A, C' atau array deskriptif" 
                  },
                  explanation: { type: Type.STRING, description: "Pembahasan atau alasan jawaban benar tersebut" },
                  pairs: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        key: { type: Type.STRING, description: "Pernyataan sebelah kiri (Kunci)" },
                        val: { type: Type.STRING, description: "Pernyataan sebelah kanan (Pasangan)" }
                      },
                      required: ["key", "val"]
                    },
                    description: "Pasangan menjodohkan (hanya untuk bentuk soal MJD)"
                  }
                },
                required: ["id", "type", "materi", "submateri", "indikator", "level", "kesulitan", "questionText", "correctAnswer", "explanation"]
              }
            },
            kisiKisi: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  nomor: { type: Type.INTEGER, description: "Nomor urut soal" },
                  materi: { type: Type.STRING, description: "Materi utama" },
                  level: { type: Type.STRING, description: "Level kognitif (C1-C6)" },
                  jenisSoal: { type: Type.STRING, description: "Bentuk soal ('PG', 'PGK', 'B/S', 'MJD', 'Isian', 'Uraian')" },
                  indikator: { type: Type.STRING, description: "Indikator Soal yang diturunkan dari materi" },
                  kesulitan: { type: Type.STRING, description: "Tingkat kesukaran" }
                },
                required: ["nomor", "materi", "level", "jenisSoal", "indikator", "kesulitan"]
              }
            }
          },
          required: ["questions", "kisiKisi"]
        }
      }
    });

    const resultText = response.text;
    res.json(JSON.parse(resultText || "{}"));
  } catch (error: any) {
    console.error("Gagal membuat soal:", error);
    res.status(500).json({ error: error.message || "Gagal menghubungi Gemini API" });
  }
});

// 3. Endpoint: Validator Soal
app.post("/api/questions/validate", async (req, res) => {
  try {
    if (!ai) {
      return res.status(500).json({
        error: "Kunci API Gemini (GEMINI_API_KEY) belum dikonfigurasi di Secrets."
      });
    }

    const { questions, form } = req.body;
    if (!questions || !Array.isArray(questions)) {
      return res.status(400).json({ error: "Daftar soal tidak valid untuk divalidasi." });
    }

    const prompt = `
      Anda adalah Validator Soal Independen Senior dari Agud Edu Official.
      Tugas Anda adalah menelaah dan mengevaluasi kualitas bank soal berikut secara objektif dan mendalam.
      
      Kriteria Penilaian:
      1. Kesesuaian Indikator: Apakah setiap soal benar-benar menguji indikator pembelajaran yang ditetapkan?
      2. Ketidakambiguan: Apakah kalimat soal jelas, tidak membingungkan, dan tidak memicu tafsir ganda?
      3. Validitas Kunci Jawaban: Apakah kunci jawaban yang dicantumkan sudah benar?
      4. Fungsi Distraktor (Pengecoh): Apakah pengecoh (untuk PG/PGK) logis, berfungsi dengan baik, dan tidak terlalu mudah ditebak?
      5. Kesesuaian Level Kognitif: Apakah level kognitif (C1-C6) yang disematkan sudah sesuai dengan esensi pertanyaan?

      FORM KELAS & MATERI:
      - Mata Pelajaran: ${form?.mataPelajaran || "-"}
      - Materi: ${form?.materi || "-"}
      - Tujuan Pembelajaran: ${form?.tujuanPembelajaran || "-"}
      - Indikator: ${form?.indikatorPembelajaran || "-"}

      SOAL YANG DIUJI:
      ${JSON.stringify(questions, null, 2)}

      Hasilkan laporan validasi formal terstruktur dalam format JSON dengan skema terlampir. Berikan ringkasan keseluruhan dan masukan perbaikan yang konstruktif untuk masing-masing butir soal jika terdeteksi ada kekurangan.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Anda adalah penilai ahli kualitas evaluasi pendidikan Agud Edu Official. Berikan analisis kritis yang jujur namun membangun demi menjaga integritas akademik soal.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "Ringkasan analisis kelayakan bank soal secara keseluruhan (paragraf naratif)" },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  questionId: { type: Type.INTEGER, description: "ID Soal yang dinilai" },
                  questionText: { type: Type.STRING, description: "Cuplikan singkat teks soal" },
                  soalMatchesIndikator: { type: Type.BOOLEAN, description: "Apakah sesuai indikator?" },
                  isNotAmbiguous: { type: Type.BOOLEAN, description: "Apakah bebas dari ambiguitas?" },
                  correctAnswerVerified: { type: Type.BOOLEAN, description: "Apakah jawaban benar sudah valid?" },
                  distractorsFunctioning: { type: Type.BOOLEAN, description: "Apakah distraktor berfungsi baik? (jika bukan PG, beri true)" },
                  cognitiveLevelCorrect: { type: Type.BOOLEAN, description: "Apakah level kognitif sesuai?" },
                  notes: { type: Type.STRING, description: "Catatan atau saran perbaikan spesifik untuk soal ini" }
                },
                required: ["questionId", "questionText", "soalMatchesIndikator", "isNotAmbiguous", "correctAnswerVerified", "distractorsFunctioning", "cognitiveLevelCorrect", "notes"]
              }
            }
          },
          required: ["summary", "items"]
        }
      }
    });

    const resultText = response.text;
    res.json(JSON.parse(resultText || "{}"));
  } catch (error: any) {
    console.error("Gagal memvalidasi soal:", error);
    res.status(500).json({ error: error.message || "Gagal menghubungi Gemini API" });
  }
});


// Serve Vite or static files based on environment
const isProd = process.env.NODE_ENV === "production";

async function start() {
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server e-Soal Edu berjalan di http://0.0.0.0:${PORT}`);
  });
}

start();
