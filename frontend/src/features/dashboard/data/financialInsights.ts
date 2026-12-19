const ROTATING_FINANCIAL_INSIGHTS: readonly string[] = [
  'Sisihkan minimal 20% dari pemasukan di awal bulan sebelum mulai berbelanja.',
  'Catat pengeluaran kecil seperti kopi atau parkir—kebocoran halus sering berasal dari sana.',
  'Gunakan aturan 24 jam sebelum membeli barang non-esensial untuk mencegah belanja impulsif.',
  'Pastikan dana darurat minimal 3–6 kali pengeluaran bulanan tersimpan terpisah dari rekening harian.',
  'Evaluasi langganan digital yang jarang dipakai setiap akhir bulan agar arus kas tetap ramping.',
  'Tetapkan batas anggaran per kategori sebelum gajian tiba agar setiap rupiah punya tujuan jelas.',
  'Bandingkan rasio pengeluaran bulan ini dengan bulan lalu untuk menjaga tren tabungan tetap positif.',
  'Pisahkan antara kebutuhan pokok dan keinginan saat menyusun anggaran bulanan.',
  'Kenaikan penghasilan sebaiknya diiringi peningkatan porsi tabungan, bukan gaya hidup.',
  'Konsistensi mencatat transaksi setiap hari adalah fondasi ketenangan finansial jangka panjang.',
];

const INSIGHT_INDEX_KEY = 'kantongku_insight_idx';

export function getNextRotatingInsight(): string {
  const raw = sessionStorage.getItem(INSIGHT_INDEX_KEY);
  const prevIndex = raw !== null ? Number.parseInt(raw, 10) : -1;
  const nextIndex = Number.isNaN(prevIndex)
    ? 0
    : (prevIndex + 1) % ROTATING_FINANCIAL_INSIGHTS.length;

  sessionStorage.setItem(INSIGHT_INDEX_KEY, String(nextIndex));
  return ROTATING_FINANCIAL_INSIGHTS[nextIndex];
}
