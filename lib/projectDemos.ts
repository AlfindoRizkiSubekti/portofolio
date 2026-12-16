import type { L10n } from "./projects";

export type DemoPage = {
  id: string;
  label: L10n;
  path: string;
  desc: L10n;
  image: string;
};

export type DemoMode = {
  id: string;
  label: L10n;
  device: "desktop" | "mobile";
  pages: DemoPage[];
};

export type ProjectAppDemo = {
  slug: string;
  name: string;
  domain: string;
  cover: string;
  summary: L10n;
  modes: DemoMode[];
};

/**
 * Registri halaman website interaktif berbasis aset screenshot nyata.
 * Tambahkan entri baru di sini ketika website lain sudah tersedia.
 */
export const PROJECT_APP_DEMOS: Record<string, ProjectAppDemo> = {
  smartclass: {
    slug: "smartclass",
    name: "SmartClass",
    domain: "smart-class.app",
    cover: "/projects/smartclass/admin-dashboard.png",
    summary: {
      id: "Sistem manajemen bimbel multi-cabang dengan panel admin desktop & aplikasi mobile pengajar.",
      en: "Multi-branch tutoring management system with a desktop admin panel and mobile teacher app.",
      ja: "複数拠点に対応した学習塾管理システム。デスクトップ管理画面と講師向けモバイル画面を備えています。",
    },
    modes: [
      {
        id: "admin",
        device: "desktop",
        label: {
          id: "Panel Admin (Desktop)",
          en: "Admin Panel (Desktop)",
          ja: "管理パネル (デスクトップ)",
        },
        pages: [
          {
            id: "dashboard",
            label: { id: "Dashboard", en: "Dashboard", ja: "ダッシュボード" },
            path: "/admin/dashboard",
            desc: {
              id: "Ringkasan pemasukan siswa, gaji pengajar, selisih periode, siswa aktif, dan status verifikasi.",
              en: "Overview of student income, teacher payroll, period balance, active students, and verification alerts.",
              ja: "生徒の収入、講師の給与、期間収支、在籍生徒数、承認待ちを一覧表示します。",
            },
            image: "/projects/smartclass/admin-dashboard.png",
          },
          {
            id: "tim",
            label: { id: "Manajemen Tim", en: "Team Management", ja: "チーム管理" },
            path: "/admin/tim",
            desc: {
              id: "Kelola akun pengajar baru, atur peran, persetujuan akses, dan penempatan cabang.",
              en: "Manage new teacher accounts, assign roles, approve access, and set branch placements.",
              ja: "新規講師アカウントの承認、権限設定、担当拠点の割り当てを管理します。",
            },
            image: "/projects/smartclass/admin-tim.png",
          },
          {
            id: "siswa",
            label: { id: "Data Siswa", en: "Students", ja: "生徒一覧" },
            path: "/admin/siswa",
            desc: {
              id: "Daftar siswa per cabang, jenjang, kelas, ekspor CSV, serta filter status aktif/nonaktif.",
              en: "Student directory filtered by branch, grade, and class with CSV export and status controls.",
              ja: "拠点・学年・クラス別の生徒検索、CSV出力、在籍ステータスの管理ができます。",
            },
            image: "/projects/smartclass/admin-siswa.png",
          },
          {
            id: "tambah-siswa",
            label: { id: "Tambah Siswa", en: "Add Student", ja: "生徒登録" },
            path: "/admin/siswa/tambah",
            desc: {
              id: "Formulir pendaftaran siswa lengkap dengan jenjang, kategori reguler/beasiswa, HTM, dan data wali.",
              en: "Student enrollment form covering grade level, regular/scholarship category, fee, and guardian details.",
              ja: "学年、通常/奨学生区分、入会金、保護者情報を含む生徒登録フォームです。",
            },
            image: "/projects/smartclass/admin-tambah-siswa.png",
          },
          {
            id: "verifikasi",
            label: { id: "Verifikasi Absensi", en: "Attendance Review", ja: "出欠承認" },
            path: "/admin/verifikasi",
            desc: {
              id: "Antrean sesi mengajar yang diinput guru untuk diperiksa sebelum masuk perhitungan gaji.",
              en: "Queue of teacher-submitted class sessions awaiting admin review before payroll calculation.",
              ja: "講師が登録した授業セッションを給与計算前に確認・承認する一覧画面です。",
            },
            image: "/projects/smartclass/admin-verifikasi.png",
          },
          {
            id: "verifikasi-detail",
            label: { id: "Bukti Foto Absensi", en: "Photo Proof", ja: "出欠写真確認" },
            path: "/admin/verifikasi/detail",
            desc: {
              id: "Pemeriksaan bukti foto pembelajaran WebP terkompres beserta jam input dan rincian gaji sesi.",
              en: "Inspect compressed WebP class photo proof alongside timestamp and calculated session pay.",
              ja: "圧縮WebPの授業写真証跡、入力時刻、報酬額を確認して承認・却下できます。",
            },
            image: "/projects/smartclass/admin-verifikasi-detail.png",
          },
          {
            id: "program",
            label: { id: "Program & Kelas", en: "Programs & Classes", ja: "コース・クラス" },
            path: "/admin/master-data",
            desc: {
              id: "Master data program Home Private, Private, dan Reguler beserta tarif siswa & pengajar.",
              en: "Master data for Home Private, Private, and Regular programs with student fees and teacher rates.",
              ja: "個別・家庭教師・通常コースの受講料や講師単価を拠点ごとに設定します。",
            },
            image: "/projects/smartclass/admin-program.png",
          },
          {
            id: "keuangan",
            label: { id: "Laporan Keuangan", en: "Financial Report", ja: "財務レポート" },
            path: "/admin/laporan-keuangan",
            desc: {
              id: "Pencatatan kas harian, mingguan, dan bulanan beserta riwayat gaji & biaya tambahan.",
              en: "Daily, weekly, and monthly cashflow ledger tracking session income, payroll, and extras.",
              ja: "日次・週次・月次の入出金記録と追加費用の履歴を管理します。",
            },
            image: "/projects/smartclass/admin-keuangan.png",
          },
          {
            id: "gaji",
            label: { id: "Gaji Pengajar", en: "Teacher Payroll", ja: "講師給与" },
            path: "/admin/gaji",
            desc: {
              id: "Rekap total gaji pengajar bulanan, rincian sesi terverifikasi, slip gaji, dan unduh Excel.",
              en: "Monthly payroll summary with verified session breakdowns, payslips, and Excel export.",
              ja: "月次の講師給与集計、承認済み授業明細、給与明細、Excel出力に対応しています。",
            },
            image: "/projects/smartclass/admin-gaji.png",
          },
          {
            id: "tagihan",
            label: { id: "Tagihan Siswa", en: "Student Billing", ja: "生徒請求" },
            path: "/admin/tagihan",
            desc: {
              id: "Daftar tagihan lunas & belum lunas, tombol bayar, diskon, serta kirim slip tagihan siswa.",
              en: "Student invoice list with paid/unpaid filters, payment recording, discounts, and receipts.",
              ja: "生徒別の請求一覧、入金処理、割引設定、領収書発行を一元管理します。",
            },
            image: "/projects/smartclass/admin-tagihan.png",
          },
          {
            id: "tagihan-edit",
            label: { id: "Edit Nominal Tagihan", en: "Edit Invoice", ja: "請求額編集" },
            path: "/admin/tagihan/edit",
            desc: {
              id: "Penyesuaian biaya langganan bulanan atau diskon khusus per item tagihan siswa.",
              en: "Adjust monthly tuition amounts or apply custom item-level discounts per student.",
              ja: "生徒ごとの月額料金や個別割引額を柔軟に調整できる編集モーダルです。",
            },
            image: "/projects/smartclass/admin-tagihan-edit.png",
          },
          {
            id: "profil",
            label: { id: "Pengaturan Profil", en: "Profile Settings", ja: "プロフィール設定" },
            path: "/admin/profil",
            desc: {
              id: "Pengaturan akun admin, unggah foto WebP ringan, dan pergantian mode tampilan.",
              en: "Account settings for profile details, lightweight WebP avatar upload, and display theme.",
              ja: "アカウント情報、軽量WebPプロフィール画像、表示モードの設定画面です。",
            },
            image: "/projects/smartclass/admin-profil.png",
          },
        ],
      },
      {
        id: "teacher",
        device: "mobile",
        label: {
          id: "Mode Pengajar (Mobile)",
          en: "Teacher Mode (Mobile)",
          ja: "講師モード (モバイル)",
        },
        pages: [
          {
            id: "t-beranda",
            label: { id: "Beranda", en: "Home", ja: "ホーム" },
            path: "/pengajar",
            desc: {
              id: "Estimasi gaji bulan berjalan, tombol cepat mulai absen kelas, dan status sesi terakhir.",
              en: "Current month salary estimate, quick start attendance button, and recent class statuses.",
              ja: "当月の給与見込み、授業出欠の開始ボタン、最近の授業履歴を表示します。",
            },
            image: "/projects/smartclass/teacher-beranda.png",
          },
          {
            id: "t-absen",
            label: { id: "Absen Kelas", en: "Attendance", ja: "出欠登録" },
            path: "/pengajar/absen",
            desc: {
              id: "Pilih cabang, kelas, durasi 30/60/75 menit, daftar siswa hadir, dan foto bukti kelas.",
              en: "Select branch, class, 30/60/75 min duration, attending students, and upload class photo proof.",
              ja: "拠点・クラス・授業時間・出席生徒を選択し、授業写真を添付して登録します。",
            },
            image: "/projects/smartclass/teacher-absen.png",
          },
          {
            id: "t-riwayat",
            label: { id: "Riwayat", en: "History", ja: "履歴" },
            path: "/pengajar/riwayat",
            desc: {
              id: "Filter jadwal mengajar harian, mingguan, dan bulanan beserta status verifikasi admin.",
              en: "Browse daily, weekly, and monthly teaching logs with admin verification badges.",
              ja: "日別・週別・月別の授業記録と管理者の承認ステータスを確認できます。",
            },
            image: "/projects/smartclass/teacher-riwayat.png",
          },
          {
            id: "t-gaji",
            label: { id: "Gaji Saya", en: "My Payroll", ja: "給与明細" },
            path: "/pengajar/gaji",
            desc: {
              id: "Transparansi gaji terverifikasi, gaji tambahan/bonus admin, dan rincian slip gaji.",
              en: "Transparent breakdown of verified session pay, extra bonuses, and individual payslips.",
              ja: "承認済み授業料、特別手当、給与明細の内訳をリアルタイムで確認できます。",
            },
            image: "/projects/smartclass/teacher-gaji.png",
          },
          {
            id: "t-profil",
            label: { id: "Profil Saya", en: "My Profile", ja: "プロフィール" },
            path: "/pengajar/profil",
            desc: {
              id: "Informasi akun pengajar, cabang tugas, beralih ke Mode Admin, dan pengaturan foto.",
              en: "Teacher account details, assigned branches, quick switch to Admin Mode, and avatar controls.",
              ja: "講師アカウント情報、担当拠点、管理モード切替などの設定画面です。",
            },
            image: "/projects/smartclass/teacher-profil.png",
          },
        ],
      },
    ],
  },
};

export const APP_DEMO_LIST: ProjectAppDemo[] = Object.values(PROJECT_APP_DEMOS);

export function getProjectAppDemo(slug: string): ProjectAppDemo | null {
  return PROJECT_APP_DEMOS[slug] ?? null;
}
