export const profile = {
  name: "Taufika Retno Wulan",
  role: "Full-Stack Developer · UI/UX Designer · ML Engineer",
  photo: "./assets/images/profile.png",
  status: "Available for work",
  email: "taufikaa94@gmail.com",
  phone: "+62 858-6739-3603",
  linkedin: "https://www.linkedin.com/in/taufikaretnowulan/",
  linkedinLabel: "in/TaufikaRetnoWulan",
  github: "https://github.com/taufika94",
  githubLabel: "taufika94",
  cv: "../cv/TaufikaRetnoWulan_CV.pdf",
  heroText:
    "Saya membangun aplikasi web full-stack dengan PHP & MySQL, mendesain UI/UX yang user-centered, dan menerapkan machine learning untuk solusi berbasis data. GPA 3.68 · Bangkit Academy 2024 Graduate.",
  tags: ["Flutter", "Machine Learning", "UI/UX", "PHP", "MySQL", "Python", "Figma", "Bangkit 2024"],
};

export const whyCards = [
  {
    title: "3 Skill dalam 1 Kandidat",
    text: "Full-stack web + UI/UX design + Machine Learning. Bisa coding, mendesain, dan menganalisis data.",
    icon: "layers",
  },
  {
    title: "Project dengan Metrik",
    text: "RMSE -1.04%, MAE -2.82%, 171 test pass, 45+ fitur. Bukan klaim tanpa bukti.",
    icon: "chart",
  },
  {
    title: "Leadership Terbukti",
    text: "Wakil Ketua Divisi UI/UX ITC UPN. Membimbing anggota dan mengawasi proyek akhir.",
    icon: "people",
  },
  {
    title: "Bangkit Academy Graduate",
    text: "Lulus program Google, GoTo, Traveloka dengan spesialisasi Machine Learning.",
    icon: "cap",
  },
];

export const about = {
  tagline: "IT Programmer & Lulusan Informatika",
  paragraphs: [
    'Saya adalah lulusan Teknik Informatika dari UPN "Veteran" Yogyakarta dengan fokus pada pengembangan solusi digital yang efisien dan berbasis data. Saya memiliki pengalaman dalam pengembangan aplikasi mobile (Flutter), pemrograman web, serta pengelolaan basis data dan komputasi cloud (GCP).',
    "Saya juga lulus dari program Bangkit Academy 2024 yang diadakan oleh Google, GoTo, dan Traveloka dengan spesialisasi Machine Learning. Pengalaman ini membentuk saya menjadi profesional yang tangguh dalam menghadapi tantangan teknis dan mampu berkolaborasi dalam tim.",
  ],
  specs: [
    {
      title: "Spesialisasi & Tech Stack Inti",
      text: "Sebagai Full Stack Developer dan Mobile Developer, spesialisasi saya ada pada pengembangan aplikasi menggunakan Flutter dan pemrograman web dengan HTML/CSS/JS. Keahlian utama saya meliputi:",
      stack: ["Flutter (Dart)", "HTML5/CSS3", "JavaScript", "PHP", "Python", "MySQL", "Figma", "GCP"],
    },
    {
      title: "Kontribusi & Pengalaman",
      text: "Saya telah berkontribusi dalam berbagai proyek, mulai dari pengembangan website company profile, aplikasi UI/UX, hingga organisasi kepemimpinan. Saya juga memiliki pengalaman dalam manajemen administrasi digital dan desain antarmuka pengguna.",
    },
    {
      title: "Mari Terkoneksi",
      text: "Saya selalu terbuka untuk kolaborasi, diskusi proyek, atau peluang profesional baru. Silakan hubungi saya melalui email, telepon, atau melalui jaringan profesional di bawah ini.",
    },
  ],
};

export const projects = [
  {
    id: "innagroup",
    title: "Company Profile - PT. Innagroup Textile Manufacture",
    shortTitle: "Innagroup Company Profile",
    badge: "Featured Project",
    tag: "PHP · MySQL · HTML/CSS/JS · AJAX",
    labelTitle: "Innagroup Company Profile",
    labelTag: "Full Stack · PHP · MySQL · Responsive",
    image: "./assets/images/inna.jpg",
    description:
      "Pengembangan ulang website company profile dengan desain modern, responsif, dan sistem database terintegrasi. Fitur unggulan: dashboard admin CRUD (produk, karir, galeri, kegiatan, user), lamaran online, form kontak real-time, koleksi produk dengan filter & pencarian, serta galeri interaktif.",
    links: [
      { label: "Demo Video", url: "https://youtu.be/lCmBzhFO0TU" },
      { label: "GitHub", url: "https://github.com/taufika94/Innagroup" },
    ],
    detail: {
      year: "2026",
      meta: "PHP 8.1 · MySQL · HTML5 · CSS3 · JavaScript",
      metaTag: "Full Stack · Responsive · CRUD",
      background:
        "PT. Innagroup Textile Manufacture merupakan perusahaan manufaktur tekstil yang telah memiliki website, namun masih terkendala tampilan visual yang kuno, kurang responsif di perangkat mobile, serta tidak memiliki sistem pengelolaan konten yang dinamis. Hal ini menyulitkan perusahaan dalam menyampaikan informasi produk, lowongan kerja, dan kegiatan secara efektif kepada publik.",
      goal: "Merancang dan mengembangkan website company profile yang modern, responsif, dan user-friendly dengan sistem database terintegrasi. Solusi yang dihadirkan meliputi:",
      solutions: [
        "Desain UI/UX modern dengan pendekatan mobile-first (5 breakpoint).",
        "Sistem autentikasi (login, registrasi, logout) dengan hash password (bcrypt).",
        "Dashboard admin dengan CRUD lengkap: produk (multiple gambar & varian warna), karir (toggle aktif), galeri (deteksi duplikasi), kegiatan (status otomatis), user (reset password, proteksi hapus sendiri).",
        "Fitur publik: koleksi produk dengan filter & pencarian, detail produk dengan pilihan warna, lamaran kerja online (upload CV & foto, validasi panjang teks), form kontak AJAX, galeri interaktif.",
      ],
      tech: [
        "Frontend: HTML5, CSS3 (Grid & Flexbox), JavaScript (AJAX, DOM), Google Fonts, FontAwesome.",
        "Backend: PHP 8.1 (session, password hashing, CRUD, proteksi SQL injection).",
        "Database: MySQL (7 tabel relasional: users, produk, karir, lamaran, berita_galeri, kegiatan, contact_messages).",
      ],
      results: [
        "Website baru memiliki 3x lebih banyak fitur dibandingkan website lama (±45 fitur).",
        "Responsivitas optimal di semua perangkat (desktop, tablet, mobile).",
        "Admin dapat mengelola konten secara mandiri tanpa perlu mengubah kode program.",
        "Digitalisasi proses rekrutmen melalui sistem lamaran online.",
        "Skala penilaian meningkat dari 2/10 menjadi 9/10.",
        "Black Box Testing dengan 171 skenario uji (100% berhasil).",
      ],
      stack: ["PHP 8.1", "MySQL", "HTML5", "CSS3", "JavaScript", "AJAX", "Git"],
      stats: [
        { label: "Total Fitur", value: "45+" },
        { label: "Skenario Uji", value: "171" },
        { label: "Tingkat Keberhasilan", value: "100%" },
        { label: "Skala Penilaian", value: "9/10" },
      ],
      roles: ["Full Stack Developer", "UI/UX Designer", "Database Designer", "QA Tester (Black Box)"],
      screenshots: [
        { src: "./assets/images/inna.jpg", alt: "Screenshot halaman utama website Innagroup" },
        { src: "./assets/images/inna-tentang.jpg", alt: "Screenshot halaman tentang Innagroup" },
        { src: "./assets/images/inna-produk.jpg", alt: "Screenshot halaman produk Innagroup" },
        { src: "./assets/images/inna-admin.jpg", alt: "Screenshot dashboard admin Innagroup" },
      ],
    },
  },
  {
    id: "movie-recommendation",
    title: "Pengaruh GMM pada Collaborative Filtering untuk Rekomendasi Film",
    shortTitle: "Hybrid Movie Recommendation",
    badge: "Machine Learning",
    tag: "Python · Scikit-learn · Surprise · Streamlit",
    labelTitle: "Hybrid Movie Recommendation",
    labelTag: "GMM · SVD · Python · Streamlit",
    image: "./assets/images/hasil.jpg",
    description:
      "Mengintegrasikan Gaussian Mixture Models (GMM) untuk content-based clustering dengan Singular Value Decomposition (SVD) untuk collaborative filtering. Model hybrid dengan adaptive weighting berhasil menurunkan RMSE sebesar 1,04% dan MAE sebesar 2,82%, serta mengatasi masalah cold-start dengan rekomendasi 100% sesuai genre favorit.",
    links: [
      {
        label: "GitHub",
        url: "https://github.com/taufika94/Hybrid-Movie-Recommendation-GMM-SVD-",
      },
    ],
    detail: {
      year: "2026",
      meta: "Python · Scikit-learn · Surprise · Pandas",
      metaTag: "Machine Learning · GMM · SVD · Hybrid",
      background:
        "Platform streaming film menyediakan jumlah konten yang sangat besar, sehingga menimbulkan fenomena information overload. Sistem rekomendasi diperlukan untuk membantu pengguna menemukan film yang sesuai. Metode Collaborative Filtering (CF) berbasis Singular Value Decomposition (SVD) populer digunakan, namun memiliki kelemahan pada kondisi cold-start (pengguna atau film baru) dan data sparsity (matriks rating yang sangat jarang terisi).",
      goal: "Mengembangkan model hybrid SVD-GMM yang mengintegrasikan:",
      solutions: [
        "Gaussian Mixture Models (GMM) untuk content-based clustering berbasis genre film dengan pendekatan soft clustering (probabilistik).",
        "Singular Value Decomposition (SVD) untuk collaborative filtering dengan matrix factorization.",
        "Adaptive Weighting untuk menentukan bobot kontribusi secara dinamis berdasarkan jumlah rating pengguna (α = 0,20 untuk cold-start hingga α = 0,50 untuk pengguna dengan ≥100 rating).",
      ],
      tech: [
        "Bahasa: Python 3.10",
        "Library: Scikit-learn (GMM), Surprise (SVD), Pandas, NumPy, Matplotlib, Streamlit",
        "Dataset: MovieLens Latest Small (100.836 rating, 610 user, 9.742 film)",
        "Evaluasi: 5-Fold Cross-Validation, Paired T-Test, RMSE, MAE, Top-K Overlap",
      ],
      results: [
        "RMSE turun 1,04% (dari 0,968 menjadi 0,957) pada hold-out test.",
        "MAE turun 2,82% (dari 0,769 menjadi 0,747) pada hold-out test.",
        "5-Fold CV: RMSE rata-rata 0,945 (peningkatan 1,01%) dan MAE 0,737 (peningkatan 2,9%).",
        "Paired T-Test: p-value 0,0009 (RMSE) dan 0,00001 (MAE) → peningkatan signifikan secara statistik.",
        "Cold-start: 100% rekomendasi sesuai genre favorit untuk pengguna baru.",
        "Top-K Overlap: 0% pada K=5 untuk pengguna baru → rekomendasi yang sangat berbeda dan beragam.",
      ],
      stack: ["Python", "Scikit-learn", "Surprise", "Pandas", "NumPy", "Matplotlib", "Streamlit", "GMM", "SVD"],
      stats: [
        { label: "Dataset", value: "100.836 rating" },
        { label: "Pengguna", value: "610" },
        { label: "Film", value: "9.742" },
        { label: "Sparsity", value: "98,3%" },
        { label: "Klaster GMM", value: "47" },
        { label: "Faktor Laten SVD", value: "100" },
      ],
      roles: ["Perancang Model Hybrid", "Implementasi GMM & SVD", "Evaluasi & Analisis", "Pengembangan Aplikasi Streamlit"],
      screenshots: [
        { src: "./assets/images/hasil.jpg", alt: "Screenshot hasil evaluasi model rekomendasi film" },
        { src: "./assets/images/alur.jpg", alt: "Screenshot alur penelitian rekomendasi film" },
        { src: "./assets/images/rekomendasi.jpg", alt: "Screenshot aplikasi rekomendasi film" },
      ],
    },
  },
  {
    id: "zero-waste-kitchen",
    title: "Zero Waste Kitchen",
    shortTitle: "Zero Waste Kitchen",
    badge: "UI/UX Design",
    tag: "UI/UX · Figma · Gamification",
    labelTitle: "Zero Waste Kitchen",
    labelTag: "UI/UX · Figma · Gamification",
    image: "./assets/images/zero.jpg",
    description:
      "Aplikasi inovatif untuk mengurangi food waste dengan memantau stok bahan makanan, mengingatkan kedaluwarsa, dan memfasilitasi distribusi makanan berlebih.",
    links: [{ label: "Figma Prototype", url: "https://bit.ly/47FO0Mt" }],
  },
  {
    id: "binboost",
    title: "BinBoost",
    shortTitle: "BinBoost",
    badge: "Mobile App",
    tag: "Figma · Environment",
    labelTitle: "BinBoost",
    labelTag: "Figma · Environment",
    image: "./assets/images/binboost.jpg",
    description:
      "Aplikasi pelaporan sampah dengan fitur cerdas scan sampah, panduan daur ulang, dan informasi detail jenis sampah. Mendorong kesadaran lingkungan melalui solusi digital.",
    links: [{ label: "Figma Prototype", url: "#" }],
  },
];

export const experience = [
  {
    company: "PT Andara Rejo Makmur",
    role: "Head of Product IT",
    date: "November 2026 - Sekarang",
    points: [
      "Mengaudit produk IT yang berjalan untuk mengevaluasi kualitas, fungsionalitas, dan kesesuaian dengan kebutuhan bisnis maupun pengguna.",
      "Memberikan kritik, masukan, dan saran strategis untuk peningkatan kualitas produk IT secara berkelanjutan.",
      "Berpartisipasi aktif dalam pengembangan produk IT bersama tim terkait.",
      "Menganalisis kesesuaian produk IT dengan user persona agar fitur dan alur kerja menjawab kebutuhan pengguna.",
      "Merancang dan membangun tampilan produk IT yang selaras dengan karakteristik dan pengalaman user persona.",
    ],
  },
  {
    company: "PT Innagroup Textile Manufacture",
    role: "Web Developer (Full Stack)",
    date: "Desember 2025 - Januari 2026 · Klaten",
    points: [
      "Merancang dan mengembangkan website profil perusahaan yang responsif dan modern",
      "Membangun UI menggunakan HTML5, CSS3, dan JavaScript dengan pendekatan responsive web design",
      "Membangun backend PHP & MySQL dengan fitur CRUD, autentikasi, dan manajemen file",
      "Melakukan uji coba dan optimalisasi kecepatan website menggunakan Google PageSpeed Insights",
    ],
  },
  {
    company: "PT Semar Nusantara",
    role: "Admin Hitung",
    date: "September 2025 - November 2025",
    points: [
      "Membuat Berita Acara Serah Terima (BAST) atas temuan barang sesuai prosedur administrasi dan dokumentasi.",
      "Menyusun laporan harian berbasis Microsoft Excel untuk pencatatan dan pengeditan jumlah serta berat barang.",
      "Memverifikasi akurasi perubahan jumlah dan berat barang serta bertanggung jawab penuh atas validitas datanya.",
    ],
  },
  {
    company: "ITC (Information Technology Club) UPN",
    role: "Wakil Ketua Divisi UI/UX Design",
    date: "September 2024 - Desember 2025 · Yogyakarta",
    points: [
      "Menyusun materi desain terstruktur mencakup User-Centered Design, komponen Figma, dan alur pengalaman pengguna",
      "Membimbing dan mengawasi anggota ITC dalam pengerjaan proyek akhir pembuatan website",
    ],
  },
  {
    company: "DUIS (Darul Ulum Islamic School)",
    role: "Sekretaris",
    date: "Juni 2021 - Sekarang · Klaten",
    points: [
      "Digitalisasi sistem administrasi persuratan dan pemeliharaan basis data",
      "Penyusunan laporan kegiatan tahunan dan dokumentasi akreditasi secara sistematis",
    ],
  },
  {
    company: "HIMA Informatika UPN",
    role: "Staff Adkesma",
    date: "Maret 2023 - Maret 2024 · Yogyakarta",
    points: [
      "Melakukan advokasi hak mahasiswa terkait akademik dan fasilitas kampus",
      "Menjembatani komunikasi aspirasi mahasiswa dengan pihak birokrasi fakultas",
    ],
  },
];

export const certifications = [
  {
    title: "Bangkit Academy 2024",
    text: "Machine Learning Track · Google, GoTo, Traveloka · Agustus - Desember 2024",
  },
  {
    title: "GEMASTIK XVII - UX Design",
    text: "Participant · Project BinBoost · 2024",
  },
];

export const posters = [
  { title: "Outbound DUIS", meta: "Canva · 2025", image: "./assets/images/outbound.jpg" },
  { title: "Anti Bullying Program", meta: "Figma · 2024", image: "./assets/images/anti-bullying.jpg" },
  { title: "Idhul Fitri", meta: "Canva · 2024", image: "./assets/images/idhul-fitri.jpg" },
  { title: "Idhul Adha", meta: "Figma · 2025", image: "./assets/images/idhul-adha.jpg" },
];

export const skills = [
  { group: "Mobile & Web", items: ["Flutter · Dart", "HTML5 · CSS3", "JavaScript", "Responsive Web", "REST API"] },
  { group: "Programming", items: ["Python", "PHP", "Java", "C++", "SQL"] },
  { group: "Design & Tools", items: ["Figma", "Canva", "Git · GitHub", "Android Studio", "VS Code", "MS Office"] },
  { group: "Soft Skills", items: ["Komunikasi Efektif", "Kolaborasi Proyek", "Ketelitian", "Kepemimpinan", "Berpikir Analitis", "Tangguh Teknis"] },
];

export const education = [
  {
    school: 'UPN "Veteran" Yogyakarta',
    major: "Informatika",
    date: "Agustus 2022 - Juli 2026",
    note: "IPK 3.68 / 4.00",
  },
  {
    school: "Bangkit Academy",
    major: "Machine Learning - led by Google, GoTo, Traveloka",
    date: "Agustus 2024 - Desember 2024",
    note: "Remote Program",
  },
];

export const contact = {
  email: "taufikaa94@gmail.com",
  phone: "+62 858-6739-3603",
  linkedin: "https://www.linkedin.com/in/taufikaretnowulan/",
  linkedinLabel: "in/TaufikaRetnoWulan",
  github: "https://github.com/taufika94",
  githubLabel: "taufika94",
};

export const footer = {
  copyright: "© 2026 Taufika Retno Wulan · Full-Stack Developer & ML Engineer",
};

export const islands = [
  { id: "awal", name: "Sarang Utama", section: "Beranda", status: "ready" },
  { id: "rumah", name: "Pondok Cerita", section: "Tentang dan Kenapa Saya", status: "ready" },
  { id: "bengkel", name: "Kebun Keahlian", section: "Keahlian", status: "ready" },
  { id: "galeri", name: "Pulau Proyek", section: "Proyek & Karya", status: "ready" },
  { id: "jalur", name: "Rel Perjalanan", section: "Pengalaman", status: "ready" },
  { id: "prestasi", name: "Menara Prestasi", section: "Sertifikasi", status: "ready" },
  { id: "poster", name: "Galeri Angin", section: "Poster & Desain", status: "ready" },
  { id: "akademia", name: "Kampus Awan", section: "Pendidikan", status: "ready" },
  { id: "pos", name: "Kantor Pos Lebah", section: "Kontak", status: "ready" },
];

export const routes = [
  {
    id: "cloud-awal-bengkel",
    type: "cloud",
    from: "awal",
    to: "bengkel",
    label: "Awan Lompat",
    destinationLabel: "Kebun Keahlian",
    spot: [-2.7, 2.3],
    accent: "#8fd3ff",
  },
  {
    id: "portal-php",
    type: "flower",
    flowerId: "skill-php",
    from: "bengkel",
    to: "galeri",
    label: "Portal PHP",
    destinationLabel: "Innagroup",
    targetProject: "innagroup",
    accent: "#ff7a6b",
  },
  {
    id: "portal-figma-binboost",
    type: "flower",
    flowerId: "skill-figma",
    from: "bengkel",
    to: "galeri",
    label: "Portal Figma",
    destinationLabel: "BinBoost",
    targetProject: "binboost",
    accent: "#8fd3ff",
  },
  {
    id: "portal-figma-kitchen",
    type: "flower",
    flowerId: "skill-figma",
    from: "bengkel",
    to: "galeri",
    label: "Portal Figma",
    destinationLabel: "Zero Waste Kitchen",
    targetProject: "zero-waste-kitchen",
    accent: "#ffd45c",
  },
  {
    id: "cloud-rumah-jalur",
    type: "cloud",
    from: "rumah",
    to: "jalur",
    label: "Awan Lompat",
    destinationLabel: "Rel Perjalanan",
    spot: [-2.7, 2.3],
    accent: "#8ee3b5",
  },
  {
    id: "train-jalur-prestasi",
    type: "train",
    from: "jalur",
    to: "prestasi",
    label: "Kereta Madu",
    destinationLabel: "Menara Prestasi",
    spot: [-1.9, 3.45],
    accent: "#ffd45c",
  },
  {
    id: "cloud-galeri-poster",
    type: "cloud",
    from: "galeri",
    to: "poster",
    label: "Awan Lompat",
    destinationLabel: "Galeri Angin",
    spot: [0.3, 4.15],
    accent: "#8ee3b5",
  },
  {
    id: "cloud-pos-awal",
    type: "return",
    from: "pos",
    to: "awal",
    label: "Awan Pulang",
    destinationLabel: "Sarang Utama",
    spot: [0.2, 4.0],
    accent: "#ffd45c",
  },
];
