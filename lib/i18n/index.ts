export const LANGS = ["en", "id"] as const;
export type Lang = (typeof LANGS)[number];
export const LANG_COOKIE = "lang";
export type Localized = Record<Lang, string>;

export const text = {
  en: {
    cordOn: "Turn on the lamp",
    cordOff: "Turn off the lamp",
    hint: "Pull the cord",
    title: "Sign in to study",
    username: "Username",
    password: "Password",
    show: "Show",
    hide: "Hide",
    showLabel: "Show password",
    hideLabel: "Hide password",
    submit: "Sign in",
    checking: "Checking",
    empty: "Enter your username and password",
    rejected: "Wrong username or password. Type it again",
    locked: (seconds: number) => `Too many tries. Wait ${formatWait(seconds, "en")}, then try again`,
    failed: "Could not reach the server. Check your connection and try again",
    noscript: "This page needs JavaScript. Turn it on and reload.",
    language: "Language",
    signOut: "Sign out",
    roadmap: "Roadmap",
    roadmapIntro:
      "Ten steps from your first notebook to a full competition. Do them in order: each one uses what you practised in the step before.",
    youCan: "Move on when you can",
    lessonsSoon: "The lessons for each step are added in the next phases.",
  },
  id: {
    cordOn: "Nyalakan lampu",
    cordOff: "Matikan lampu",
    hint: "Tarik talinya",
    title: "Masuk untuk belajar",
    username: "Nama pengguna",
    password: "Kata sandi",
    show: "Lihat",
    hide: "Tutup",
    showLabel: "Lihat kata sandi",
    hideLabel: "Sembunyikan kata sandi",
    submit: "Masuk",
    checking: "Memeriksa",
    empty: "Isi nama pengguna dan kata sandi",
    rejected: "Nama pengguna atau kata sandi salah. Ketik lagi",
    locked: (seconds: number) => `Terlalu banyak percobaan. Tunggu ${formatWait(seconds, "id")}, lalu coba lagi`,
    failed: "Server tidak bisa dihubungi. Periksa koneksi, lalu coba lagi",
    noscript: "Halaman ini butuh JavaScript. Aktifkan, lalu muat ulang.",
    language: "Bahasa",
    signOut: "Keluar",
    roadmap: "Peta belajar",
    roadmapIntro:
      "Sepuluh langkah dari notebook pertama sampai satu kompetisi penuh. Kerjakan berurutan, karena tiap langkah memakai hasil latihan sebelumnya.",
    youCan: "Lanjut kalau kamu sudah bisa",
    lessonsSoon: "Materi untuk tiap langkah ditambahkan di fase berikutnya.",
  },
};

function formatWait(seconds: number, lang: Lang) {
  const minutes = Math.ceil(seconds / 60);
  if (seconds < 60) return lang === "en" ? `${seconds} seconds` : `${seconds} detik`;
  if (lang === "id") return `${minutes} menit`;
  return minutes === 1 ? "1 minute" : `${minutes} minutes`;
}
