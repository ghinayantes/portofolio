import { localized, pair, type Localized, type Pair } from './nav'

export type Project = { title: Localized; desc: Pair; tags: Localized[]; links: Localized[]; linkHrefs?: string[]; image?: string; status?: Pair; wip?: boolean; slug?: string; date?: string; featured?: boolean; tech?: string[]; state?: 'completed' | 'in-progress' }
/** `logo` = image path in /public (e.g. '/logos/hmif.png'); `mono` = short monogram shown when no logo is set. */
export type Entry = { title: Localized; when: Pair; desc: Pair; current?: boolean; logo?: string; mono?: string; gpa?: Pair }
export type Note = { meta: Pair; title: Localized; desc: Pair }
/** Certificate with optional image (falls back to a gradient + medal). */
export type Certificate = Note & { image?: string }
/** News item with optional editorial fields (image, tag chip, org line). */
export type NewsItem = Note & { image?: string; tag?: Localized; org?: Localized }
/** Award with reference-style detail fields. All detail fields are optional and fall back to desc. */
export type Award = Note & { org?: Pair; category?: Localized; date?: Pair; bullets?: Pair[] }
export type SkillGroup = { title: Pair; items: Localized[] }
export type WorkExperience = {
  role: Pair
  company: Pair
  when: Pair
  location: Pair
  desc: Pair
  highlights: Pair[]
  tech: string[]
  current?: boolean
  logo?: string
  mono?: string
}

/** URL slug derived from the English title, e.g. 'Food Waste Stop' -> 'food-waste-stop'. */
export const projectSlug = (p: Project): string =>
  localized(p.title, 'en')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export const projects: Project[] = [
  { title: 'SaveBite', status: pair('Completed', 'Selesai'), desc: pair('A web app that helps cut food waste by connecting sellers of surplus food with buyers. Sellers list food that is still good to eat at a lower price; buyers browse the catalog, pay through a simulated QRIS checkout, and pick up their order with a code. Daily logins earn points that can be exchanged for coupons. Built with a team for the Software Engineering course at ITB.', 'Aplikasi web untuk mengurangi limbah makanan dengan mempertemukan penjual makanan berlebih dan pembeli. Penjual memasang makanan yang masih layak konsumsi dengan harga lebih murah, sedangkan pembeli menelusuri katalog, membayar lewat simulasi QRIS, lalu mengambil pesanan dengan kode. Login harian memberi poin yang dapat ditukar dengan kupon. Dibuat bersama tim untuk mata kuliah Rekayasa Perangkat Lunak di ITB.'), tags: ['Next.js', 'TypeScript', 'Tailwind', 'Python', 'FastAPI', 'SQLite', pair('Team of 5', 'Tim beranggotakan 5 orang')], image: '/savebite.jpg', links: ['GitHub'], linkHrefs: ['https://github.com/ghinayantes/SaveBite'], slug: 'savebite', date: '2026-07-01', tech: ['nextjs', 'react', 'typescript', 'tailwind', 'python', 'sql'], state: 'completed' },
  { title: pair('Linear Algebra Calculator', 'Kalkulator Aljabar Linear'), status: pair('Completed', 'Selesai'), desc: pair('A Java-based linear algebra calculator implementing matrix operations, determinants, matrix inversion, systems of linear equations, polynomial interpolation, and spline interpolation. Built with Java and Maven with a focus on numerical methods and algorithmic problem-solving.', 'Kalkulator aljabar linear berbasis Java yang mendukung operasi matriks, determinan, invers matriks, sistem persamaan linear, interpolasi polinomial, dan interpolasi spline. Dibuat dengan Java dan Maven, dengan fokus pada metode numerik dan pemecahan masalah algoritmik.'), tags: [pair('Desktop app', 'Aplikasi desktop'), 'Java', 'JavaFX', 'CSS'], image: '/algeo.jpg', links: ['GitHub'], linkHrefs: ['https://github.com/ghinayantes/algeo26-tb1-Padang'], slug: 'linear-algebra-calculator', date: '2026-05-01', featured: true, tech: ['java', 'javafx', 'css', 'maven'], state: 'completed' },
  { title: 'sOS', status: pair('Completed', 'Selesai'), desc: pair('Developed a custom 32-bit operating system from scratch (sOS) as part of the Operating Systems course at ITB, utilizing C and Assembly languages.', 'Membuat sistem operasi 32-bit kustom bernama sOS dari awal untuk mata kuliah Sistem Operasi di ITB, menggunakan bahasa C dan Assembly.'), tags: [pair('Operating system', 'Sistem operasi'), 'C', 'Assembly'], image: '/sos-shell.jpg', links: ['GitHub'], linkHrefs: ['https://github.com/ghinayantes/sOS'], slug: 'sos', date: '2026-06-01', featured: true, tech: ['c', 'assembly'], state: 'completed' },
  { title: 'AlproShell', status: pair('Completed', 'Selesai'), desc: pair('Developed a command-line interface (CLI) web browser simulator from scratch using the C programming language, applying core data structures and algorithms learned in Informatics coursework.', 'Membuat simulasi peramban web berbasis command-line interface (CLI) dari awal menggunakan bahasa C, dengan menerapkan struktur data dan algoritma yang dipelajari di perkuliahan Informatika.'), tags: ['C'], image: '/alproshell.jpg', links: ['GitHub'], linkHrefs: ['https://github.com/ghinayantes/if1210-tubes-2026-k01-l-aLproShell'], slug: 'alproshell', date: '2026-04-01', tech: ['c'], state: 'completed' },
  { title: pair('UNI - UNO Card Game', 'Permainan Kartu UNI - UNO'), status: pair('Completed', 'Selesai'), desc: pair('Developed a terminal-based Uno card game simulation featuring custom special rules, implemented from scratch using the Prolog programming language for the Computational Logic course at ITB.', 'Membuat simulasi permainan kartu Uno berbasis terminal dengan aturan khusus, dari awal menggunakan bahasa Prolog untuk mata kuliah Logika Komputasional di ITB.'), tags: ['Prolog'], image: '/uni-card.jpg', links: ['GitHub'], linkHrefs: ['https://github.com/ghinayantes/IF1221_G08_InfokanMabarEpEp'], slug: 'uni-uno-card-game', date: '2026-03-01', tech: ['prolog'], state: 'completed' },
  { title: pair('Consistent Hashing Ring', 'Cincin Consistent Hashing'), status: pair('Completed', 'Selesai'), desc: pair('Applied discrete mathematics concepts, functions, and algorithmic mapping to distribute data nodes efficiently across a hash ring.', 'Menerapkan konsep matematika diskret, fungsi, dan pemetaan algoritmik untuk mendistribusikan node data secara efisien pada hash ring.'), tags: ['Python'], image: '/hashing.jpg', links: ['GitHub'], linkHrefs: ['https://github.com/ghinayantes/IF1220-Matematika-DIskrit-Makalah'], slug: 'consistent-hashing-ring', date: '2026-02-01', tech: ['python'], state: 'completed' },
  { title: pair('Digital Canteen', 'Kantin Digital'), status: pair('Completed', 'Selesai'), desc: pair('Developed a terminal-based digital canteen ordering system simulation in Python to streamline food browsing, menu selection, and order placement processes.', 'Membuat simulasi sistem pemesanan kantin digital berbasis Python untuk memudahkan penelusuran makanan, pemilihan menu, dan pemesanan.'), tags: ['Python'], image: '/canteen.jpg', links: ['GitHub'], linkHrefs: ['https://github.com/ghinayantes/Tubes-Berkom-2'], slug: 'digital-canteen', date: '2025-12-01', tech: ['python'], state: 'completed' },
  { title: pair('Elevator Simulation', 'Simulasi Lift'), status: pair('Completed', 'Selesai'), desc: pair('Developed a command-line interface (CLI) elevator simulation program in Python to model real-world elevator movement, floor routing, and passenger request handling.', 'Membuat program simulasi lift berbasis command-line interface (CLI) dengan Python untuk memodelkan pergerakan lift, rute antar lantai, dan permintaan penumpang.'), tags: ['Python'], image: '/elevator.jpg', links: ['GitHub'], linkHrefs: ['https://github.com/ghinayantes/Tubes-Berkom-1'], slug: 'elevator-simulation', date: '2025-11-01', tech: ['python'], state: 'completed' },
  { title: 'RotorVision', status: pair('Completed', 'Selesai'), desc: pair('A webcam demo that detects edges in color images with geometric algebra rotors and compares the results with Sobel filters. It also finds quadrilaterals such as sheets of paper and straightens them with a homography. Built for my Linear Algebra and Geometry paper at ITB.', 'Demo webcam yang mendeteksi tepi citra berwarna dengan rotor aljabar geometri, lalu membandingkan hasilnya dengan filter Sobel. Program ini juga mengenali bentuk segi empat, seperti kertas, dan meluruskannya dengan homografi. Dibuat untuk makalah Aljabar Linier dan Geometri di ITB.'), tags: ['Python', 'OpenCV', 'Flask'], image: '/rotorvision-app.jpg', links: ['GitHub'], linkHrefs: ['https://github.com/ghinayantes/RotorVision'], slug: 'rotorvision', date: '2026-12-01', tech: ['python', 'javascript', 'html', 'css'], state: 'completed' },
  { title: 'Notiown', status: pair('Completed', 'Selesai'), desc: pair('A Notion-inspired terminal journal in C, built on custom abstract data types. It supports nested pages, text and checklist blocks, tags, backlinks, search, undo/redo, and encrypted storage. Built with a team for the Algorithms and Programming 2 course at ITB.', 'Jurnal berbasis terminal yang terinspirasi dari Notion, dibuat dalam bahasa C dengan tipe data abstrak (ADT) buatan sendiri. Mendukung halaman bertingkat, blok teks dan checklist, tag, backlink, pencarian, undo/redo, dan penyimpanan terenkripsi. Dibuat bersama tim untuk tugas besar Algoritma dan Pemrograman 2 di ITB.'), tags: ['C', pair('Team of 4', 'Tim beranggotakan 4 orang')], image: '/notiown.jpg', links: ['GitHub'], linkHrefs: ['https://github.com/ghinayantes/if2110-Notiown'], slug: 'notiown', date: '2026-11-01', tech: ['c'], state: 'completed' },
  { title: 'EigenTsar: Ini Muka Siapa?', status: pair('Completed', 'Selesai'), desc: pair('A web app that recognizes faces from photos. It builds an eigenfaces space with Principal Component Analysis (PCA) through our own Singular Value Decomposition (SVD) implementation, then finds the closest registered face by Euclidean distance. Built with a team for the Linear Algebra and Geometry course at ITB.', 'Aplikasi web untuk mengenali wajah dari foto. Aplikasi membentuk ruang eigenfaces dengan Principal Component Analysis (PCA) melalui Singular Value Decomposition (SVD) yang diimplementasikan sendiri, lalu mencari wajah terdaftar dengan jarak Euclidean terkecil. Dibuat bersama tim untuk tugas besar Aljabar Linier dan Geometri di ITB.'), tags: ['React', 'TypeScript', 'Python', 'FastAPI', 'Docker', pair('Team of 3', 'Tim beranggotakan 3 orang')], image: '/eigentsar.jpg', links: [pair('Live site', 'Situs langsung')], linkHrefs: ['https://inimukasiapa.duckdns.org'], slug: 'eigentsar-ini-muka-siapa', date: '2026-11-01', featured: true, tech: ['react', 'typescript', 'python', 'css'], state: 'completed' },
  { title: 'GroUp', status: pair('Completed', 'Selesai'), desc: pair('A group-buying platform that pools orders from small food businesses into batches to unlock wholesale prices. Buyers can order through the website or WhatsApp, with AI-assisted fair-price checks and supplier trust cards.', 'Platform patungan yang menggabungkan pesanan bahan baku dari usaha kuliner kecil agar memperoleh harga grosir. Pembeli dapat memesan lewat situs web atau WhatsApp, dibantu AI untuk memeriksa kewajaran harga dan merangkum rekam jejak supplier.'), tags: ['Next.js', 'TypeScript', 'Supabase', 'AI SDK', pair('Team of 4', 'Tim beranggotakan 4 orang')], image: '/group.jpg', links: [pair('Live site', 'Situs langsung'), 'GitHub'], linkHrefs: ['https://gro-up-virid.vercel.app', 'https://github.com/ghinayantes/GroUp'], slug: 'group', date: '2026-11-01', tech: ['nextjs', 'react', 'typescript', 'python', 'sql'], state: 'completed' },
]

/** Newest first: the order of the compact list and of previous/next on the compact project pages. */
export const projectsByNewest: Project[] = [...projects].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))

export const organizations: Entry[] = [
  { title: pair('Technology Development Staff Intern (Frontend) - HMIF ITB', 'Staf Magang Pengembangan Teknologi (Frontend) — HMIF ITB'), when: pair('Sep 2026 – Present', 'Sep 2026 – Sekarang'), desc: pair('Developed and maintained responsive, user-friendly web interfaces for HMIF ITB platforms using modern frontend technologies.', 'Mengembangkan dan memelihara antarmuka web yang responsif dan mudah digunakan untuk platform HMIF ITB dengan teknologi frontend modern.'), current: true, logo: '/logos/hmif.png', mono: 'HMIF' },
  { title: pair('Competitive Programming Staff - ARKAVIDIA 11.0', 'Staf Competitive Programming — ARKAVIDIA 11.0'), when: pair('Sep 2026 – Present', 'Sep 2026 – Sekarang'), desc: pair('Designed and curated competitive programming problem sets, test cases, and solutions for national-level programming contests.', 'Merancang dan menyusun kumpulan soal, kasus uji, serta solusi untuk kompetisi pemrograman tingkat nasional.'), current: true, logo: '/logos/arkav.png', mono: 'ARKA' },
  { title: pair('Wisnight Staff - Wisuda Oktober HMIF ITB 2026', 'Staf Wisnight — Wisuda Oktober HMIF ITB 2026'), when: pair('Sep 2026 – Oct 2026', 'Sep 2026 – Okt 2026'), desc: pair('Designed and conceptualized an engaging, memorable celebration night program dedicated to honoring and celebrating the graduating students of HMIF ITB.', 'Merancang konsep acara malam perayaan yang berkesan untuk menghormati dan merayakan kelulusan mahasiswa HMIF ITB.'), current: true, logo: '/logos/hmif.png', mono: 'HMIF' },
  { title: pair('Frontend - Aksi Angkatan SPARTA HMIF ITB 2025', 'Frontend — Aksi Angkatan SPARTA HMIF ITB 2025'), when: pair('Aug 2026 – Sep 2026', 'Agu 2026 – Sep 2026'), desc: pair('Developed and maintained responsive frontend interfaces for SPARTA HMIF ITB platforms to support angkatan activities and student engagement.', 'Mengembangkan dan memelihara antarmuka frontend yang responsif untuk platform SPARTA HMIF ITB guna mendukung kegiatan angkatan dan keterlibatan mahasiswa.'), current: false, logo: '/logos/steik25.png', mono: 'SPARTA' },
  { title: pair('Event Organizer Staff - OSKM ITB 2026', 'Staf Penyelenggara Acara — OSKM ITB 2026'), when: pair('Aug 2026', 'Agu 2026'), desc: pair('Collaborated with the event division team to plan, design, and execute the official student orientation program for incoming undergraduate students at Institut Teknologi Bandung.', 'Berkolaborasi dengan tim divisi acara untuk merencanakan dan menjalankan program orientasi resmi bagi mahasiswa baru Institut Teknologi Bandung.'), current: false, logo: '/logos/oskm.png', mono: 'OSKM' },
  { title: pair('Web Developer Explorer - Google Developer on Campus ITB', 'Web Developer Explorer — Google Developer on Campus ITB'), when: pair('May 2026 – Present', 'Mei 2026 – Sekarang'), desc: pair('Completed hands-on web development modules and built responsive projects leveraging AI-assisted workflows.', 'Menyelesaikan modul praktik pengembangan web dan membuat proyek responsif dengan dukungan alur kerja berbantuan AI.'), current: true, logo: '/logos/gdgoc.png', mono: 'GDGoC' },
  { title: pair('Curriculum Staff - COMPILE 2026', 'Staf Kurikulum — COMPILE 2026'), when: pair('Feb 2026 – Apr 2026', 'Feb 2026 – Apr 2026'), desc: pair('Collaborated with the academic team to coordinate teaching schedules, curriculum delivery, and educational materials to optimize student learning outcomes.', 'Berkolaborasi dengan tim akademik untuk mengatur jadwal pengajaran, pelaksanaan kurikulum, dan materi pembelajaran agar hasil belajar mahasiswa lebih optimal.'), current: false, logo: '/logos/steik25.png', mono: 'CMPL' },
  { title: pair('Media & Publication - Student Body PSP Excellence ITB', 'Media & Publikasi — Student Body PSP Excellence ITB'), when: pair('Jul 2026 – Present', 'Jul 2026 – Sekarang'), desc: pair('Scholarship and mentorship program by ParagonCorp.', 'Program beasiswa dan pendampingan dari ParagonCorp.'), logo: '/logos/paragon.png', current: true, mono: 'PSP' },
  { title: pair('Competition Staff (Mathematics) - IMPACT ITB 6.0', 'Staf Kompetisi (Matematika) — IMPACT ITB 6.0'), when: pair('Mar 2026 – Jul 2026', 'Mar 2026 – Jul 2026'), desc: pair('Designed, curated, and reviewed mathematics competition problem sets, solution keys, and comprehensive grading rubrics for the IMPACT ITB 6.0 event.', 'Merancang, menyusun, dan meninjau soal kompetisi matematika, kunci jawaban, serta rubrik penilaian untuk acara IMPACT ITB 6.0.'), current: false, logo: '/logos/impact.webp', mono: 'IMPACT' },
  { title: pair('IUP Mathematics Class Tutor - IMPACT ITB 6.0', 'Tutor Kelas Matematika IUP — IMPACT ITB 6.0'), when: pair('May 2026', 'Mei 2026'), desc: pair('Delivered engaging and comprehensive mathematics tutoring sessions for IUP students, ensuring clear understanding of advanced mathematical concepts.', 'Mengajar matematika kepada mahasiswa IUP dengan cara yang menarik dan menyeluruh agar mereka memahami konsep matematika tingkat lanjut.'), logo: '/logos/impact.webp', current: false, mono: 'IMPACT' },
  { title: pair('Member - Unit Kesenian Minangkabau (UKM) ITB', 'Anggota — Unit Kesenian Minangkabau (UKM) ITB'), when: pair('2025 – Present', '2025 – Sekarang'), desc: pair('Student unit on Minangkabau regional arts and culture at ITB.', 'Unit kegiatan mahasiswa ITB yang berfokus pada seni dan budaya Minangkabau.'), current: true, logo: '/logos/ukm.png', mono: 'UKM' },
  { title: pair('Academic Staff - Badan Pengurus Angkatan STEI-K ITB 2025', 'Staf Akademik — Badan Pengurus Angkatan STEI-K ITB 2025'), when: pair('Oct 2025 – Sep 2026', 'Okt 2025 – Sep 2026'), desc: pair('Managed academic support programs and initiatives to assist first-year students in adapting to coursework within STEI-K ITB.', 'Mengelola program dan kegiatan dukungan akademik untuk membantu mahasiswa tahun pertama beradaptasi dengan perkuliahan di STEI-K ITB.'), current: false, logo: '/logos/steik25.png', mono: 'BPA' },
]

export const education: Entry[] = [
  { title: pair('Bachelor of Science - Informatics, Institut Teknologi Bandung', 'Sarjana Informatika, Institut Teknologi Bandung'), when: pair('2025 – Present', '2025 – Sekarang'), desc: pair('Focus: software engineering, machine learning, and data science.', 'Fokus: rekayasa perangkat lunak, machine learning, dan data science.'), current: true, gpa: pair('GPA 3.89/4.00', 'IPK 3,89/4,00') },
  { title: 'SMAN 1 Padang Panjang', when: pair('2022 – 2025', '2022 – 2025'), desc: pair('Focus: Science', 'Fokus: Ilmu Pengetahuan Alam'), current: false },
]

export const milestones: Entry[] = [
  { title: 'PSP Excellence', when: pair('2025', '2025'), desc: pair('Joined the scholarship and mentorship program.', 'Bergabung dalam program beasiswa dan pendampingan.') },
  { title: pair('Started at ITB', 'Memulai kuliah di ITB'), when: pair('2025', '2025'), desc: pair('Started studying Informatics Engineering.', 'Memulai studi Teknik Informatika.') },
  { title: pair('Finished high school', 'Lulus SMA'), when: pair('2025', '2025'), desc: pair('Completed high school.', 'Menyelesaikan pendidikan sekolah menengah atas.') },
]

export const awards: Award[] = [
  { 
    meta: pair('2026', '2026'), 
    date: pair('7-14 November 2026', '7-14 November 2026'), 
    title: pair('Top 7 Semifinal, Top 14 National - LOGICODIX 2026 Hackathon', 'Top 7 Semifinal, Top 14 Nasional - Hackathon LOGICODIX 2026'), 
    category: pair('Competition', 'Kompetisi'), 
    org: pair('HIMTI Universitas Negeri Surabaya (UNESA)', 'HIMTI Universitas Negeri Surabaya (UNESA)'), 
    desc: pair('Reached the national top 14 and the semifinal top 7 with GroUp, a group-buying platform that helps small food businesses unlock wholesale prices.', 'Masuk top 14 nasional dan top 7 semifinal dengan GroUp, platform patungan yang membantu UMKM kuliner mendapatkan harga grosir.'), 
    bullets: [
      pair('Reached the national top 14 and the semifinal top 7 with GroUp, a group-buying platform that helps small food businesses unlock wholesale prices.', 'Masuk top 14 nasional dan top 7 semifinal dengan GroUp, platform patungan yang membantu UMKM kuliner mendapatkan harga grosir.'),
      pair('Built the web app with a team of 4 during the hacking week, under the Local MSME & Creative Economy subtheme.', 'Membangun aplikasi web bersama tim beranggotakan 4 orang selama hacking week, pada subtema Local MSME & Creative Economy.')
    ] 
  },
  { 
    meta: pair('2025', '2025'), 
    date: pair('14 November 2025 - Present', '14 November 2025 - Sekarang'), 
    title: pair('Paragon Scholarship Program Excellence Grantee Batch 2025', 'Penerima Paragon Scholarship Program Excellence Batch 2025'), 
    category: pair('Scholarship', 'Beasiswa'), 
    org: pair('PT Paragon Technology and Innovation', 'PT Paragon Technology and Innovation'), 
    desc: pair('Awarded the highly competitive Paragon Scholarship (top 1% of Indonesian students) for academic excellence and leadership potential.', 'Meraih beasiswa Paragon yang sangat kompetitif (top 1% mahasiswa Indonesia) atas keunggulan akademik dan potensi kepemimpinan.'), 
    bullets: [
      pair('Awarded the highly competitive Paragon Scholarship (top 1% of Indonesian students) for academic excellence and leadership potential.', 'Meraih beasiswa Paragon yang sangat kompetitif (top 1% mahasiswa Indonesia) atas keunggulan akademik dan potensi kepemimpinan.'),
      pair('Participated in 10+ leadership training and community development programs.', 'Berpartisipasi dalam 10+ pelatihan kepemimpinan dan program pengembangan masyarakat.')
    ] 
  },
  { 
    meta: pair('2024', '2024'), 
    date: pair('25-28 April 2024', '25-28 April 2024'), 
    title: pair('Gold Medal Indonesia Mathematics Olympiad (OMI) 2024', 'Medali Emas Olimpiade Matematika Indonesia (OMI) 2024'), 
    category: pair('Competition', 'Kompetisi'), 
    org: pair('INDONESIA SCIENTIFIC SOCIETY (ISS)', 'INDONESIA SCIENTIFIC SOCIETY (ISS)'), 
    desc: pair('Secured the Gold Medal in a prestigious national mathematics competition, demonstrating advanced analytical and problem-solving capabilities.', 'Meraih Medali Emas dalam kompetisi matematika nasional bergengsi, menunjukkan kemampuan analitis dan pemecahan masalah tingkat lanjut.'), 
    bullets: [
      pair('Secured the Gold Medal in a prestigious national mathematics competition, demonstrating advanced analytical and problem-solving capabilities.', 'Meraih Medali Emas dalam kompetisi matematika nasional bergengsi, menunjukkan kemampuan analitis dan pemecahan masalah tingkat lanjut.'),
      pair('Competed against top students nationwide and successfully mastered complex mathematical concepts under tight time constraints.', 'Bersaing dengan siswa-siswi terbaik nasional dan berhasil menguasai konsep matematika kompleks di bawah batasan waktu yang ketat.')
    ] 
  },
  { 
    meta: pair('2024', '2024'), 
    date: pair('06-09 November 2024', '06-09 November 2024'), 
    title: pair('Finalist of Lomba Seni Bermatematika Tingkat SMA - Pekan Seni Bermatematika XXI se-INDONESIA', 'Finalis Lomba Seni Bermatematika Tingkat SMA - Pekan Seni Bermatematika XXI se-INDONESIA'), 
    category: pair('Competition', 'Kompetisi'), 
    org: pair('HIMATIKA FMIPA Universitas Andalas', 'HIMATIKA FMIPA Universitas Andalas'), 
    desc: pair('Competed nationally as a finalist in the Mathematics Art Competition (PSB XXI) organized by HIMATIKA FMIPA Universitas Andalas.', 'Berkompetisi di tingkat nasional sebagai finalis Lomba Seni Bermatematika (PSB XXI) yang diselenggarakan oleh HIMATIKA FMIPA Universitas Andalas.'), 
    bullets: [
      pair('Competed nationally as a finalist in the Mathematics Art Competition (PSB XXI) organized by HIMATIKA FMIPA Universitas Andalas.', 'Berkompetisi di tingkat nasional sebagai finalis Lomba Seni Bermatematika (PSB XXI) yang diselenggarakan oleh HIMATIKA FMIPA Universitas Andalas.'),
      pair('Demonstrated mathematical proficiency and creative problem-solving skills in a competitive national event.', 'Menunjukkan kemampuan matematika dan keterampilan pemecahan masalah yang kreatif dalam ajang kompetisi nasional.')
    ] 
  },
  { 
    meta: pair('2025', '2025'), 
    date: pair('5-12 January 2025', '5-12 Januari 2025'), 
    title: pair('2nd Highest Try Out Score - SITOPLASMA XVII 2025', 'Skor Try Out Tertinggi Kedua - SITOPLASMA XVII 2025'), 
    category: pair('Competition', 'Kompetisi'), 
    org: pair('BEM KM Fakultas Kedokteran Universitas Andalas', 'BEM KM Fakultas Kedokteran Universitas Andalas'), 
    desc: pair('Achieved the second highest try out score in the regional cluster (Rumpun Regio) at SITOPLASMA XVII 2025 held by FK Universitas Andalas.', 'Mencapai skor try out tertinggi kedua di rumpun regio pada ajang SITOPLASMA XVII 2025 yang diadakan oleh FK Universitas Andalas.'), 
    bullets: [
      pair('Achieved the second highest try out score in the regional cluster (Rumpun Regio) at SITOPLASMA XVII 2025 held by FK Universitas Andalas.', 'Mencapai skor try out tertinggi kedua di rumpun regio pada ajang SITOPLASMA XVII 2025 yang diadakan oleh FK Universitas Andalas.'),
      pair('Demonstrated academic excellence and strong preparation performance in SNBT 2025 preparation try out assessments.', 'Menunjukkan keunggulan akademik dan performa persiapan yang kuat dalam penilaian try out kompetitif persiapan SNBT 2025')
    ] 
  },
  { 
    meta: pair('2023', '2023'), 
    date: pair('1, 2 September and 26 September 2023', '1, 2 September dan 26 September 2023'), 
    title: pair('Finalist of 3rd Math Competition West Sumatra', 'Finalis 3rd Math Competition West Sumatra'), 
    category: pair('Competition', 'Kompetisi'), 
    org: pair('MGMP Matematika SMA / SMK Provinsi Sumatera Barat & Dinas Pendidikan Prov. Sumbar with Casio Education Indonesia', 'MGMP Matematika SMA / SMK Provinsi Sumatera Barat & Dinas Pendidikan Prov. Sumbar bersama Casio Education Indonesia'), 
    desc: pair('Competed as a finalist in the 3rd Math Competition West Sumatra organized by MGMP Matematika SMA/SMK Provinsi Sumatera Barat and the Education Office in collaboration with Casio Education Indonesia.', 'Berkompetisi sebagai finalis dalam 3rd Math Competition West Sumatra yang diselenggarakan oleh MGMP Matematika SMA/SMK Provinsi Sumatera Barat dan Dinas Pendidikan bekerja sama dengan Casio Education Indonesia.'), 
    bullets: [
      pair('Competed as a finalist in the 3rd Math Competition West Sumatra organized by MGMP Matematika SMA/SMK Provinsi Sumatera Barat and the Education Office in collaboration with Casio Education Indonesia.', 'Berkompetisi sebagai finalis dalam 3rd Math Competition West Sumatra yang diselenggarakan oleh MGMP Matematika SMA/SMK Provinsi Sumatera Barat dan Dinas Pendidikan bekerja sama dengan Casio Education Indonesia.'),
      pair('Demonstrated mathematical competency and applied technological skills using Classwiz in a regional competitive setting.', 'Menunjukkan kompetensi matematika dan mengaplikasikan keterampilan teknologi menggunakan Classwiz dalam ajang kompetisi regional.')
    ] 
  },
  { 
    meta: pair('2023', '2023'), 
    date: pair('21, 28, and 29 October 2023', '21, 28, dan 29 Oktober 2023'), 
    title: pair('Semifinalist of UNP Mathematics Challenge Tingkat SMA Ke-XXXV Se-Indonesia', 'Semifinalis UNP Mathematics Challenge Tingkat SMA Ke-XXXV Se-Indonesia'), 
    category: pair('Competition', 'Kompetisi'), 
    org: pair('Departemen Matematika FMIPA Universitas Negeri Padang (UNP)', 'Departemen Matematika FMIPA Universitas Negeri Padang (UNP)'), 
    desc: pair('Achieved semifinalist standing in the 35th national-level UNP Mathematics Challenge organized by the Mathematics Department of FMIPA Universitas Negeri Padang.', 'Mencapai tahap semifinalis dalam ajang UNP Mathematics Challenge Tingkat SMA Ke-XXXV se-Indonesia yang diselenggarakan oleh Departemen Matematika FMIPA Universitas Negeri Padang.'), 
    bullets: [
      pair('Achieved semifinalist standing in the 35th national-level UNP Mathematics Challenge organized by the Mathematics Department of FMIPA Universitas Negeri Padang.', 'Mencapai tahap semifinalis dalam ajang UNP Mathematics Challenge Tingkat SMA Ke-XXXV se-Indonesia yang diselenggarakan oleh Departemen Matematika FMIPA Universitas Negeri Padang.'),
      pair('Demonstrated critical, superior, and prominent mathematical problem-solving skills in a competitive national arena.', 'Menunjukkan kemampuan pemecahan masalah matematika yang kritis, unggul, dan menonjol di arena kompetisi tingkat nasional.')
    ] 
  }
]

export const certificates: Certificate[] = [
  { meta: pair('Badan Pengembangan dan Pembinaan Bahasa, 2025', 'Badan Pengembangan dan Pembinaan Bahasa, 2025'), title: pair('Uji Kemahiran Berbahasa Indonesia (UKBI)', 'Uji Kemahiran Berbahasa Indonesia (UKBI)'), desc: pair('Achieved an "Istimewa" (Special) proficiency rank with a score of 729, demonstrating flawless communication skills in Indonesian for personal, social, professional, and academic purposes.', 'Mencapai peringkat kemahiran "Istimewa" dengan skor 729, menunjukkan kemampuan komunikasi berbahasa Indonesia yang sempurna untuk keperluan personal, sosial, keprofesian, dan keilmiahan.'), image: '/ukbi.jpg' },
  { meta: pair('STEI-K ITB, 2025', 'STEI-K ITB, 2025'), title: pair('Mathematics Tutor - IMPACT 6.0', 'Tutor Matematika - IMPACT 6.0'), desc: pair('Served as a Mathematics Tutor for IMPACT 6.0 organized by the Student Batch Board of STEI-K (School of Electrical Engineering and Informatics - Computation), mentoring participants in high school mathematics.', 'Berperan sebagai Tutor Matematika untuk IMPACT 6.0 yang diselenggarakan oleh Badan Pengurus Angkatan STEI-K (Sekolah Teknik Elektro dan Informatika - Komputasi), membimbing peserta dalam bidang matematika tingkat SMA.'), image: '/tutor.jpg' },
  { meta: pair('SNPMB / BPPP, 2025', 'SNPMB / BPPP, 2025'), title: pair('UTBK SNBT 2025', 'UTBK SNBT 2025'), desc: pair('Successfully completed the UTBK-SNBT 2025 examination with an average score of 777.56, achieving top scores including 898.45 in Mathematical Reasoning and 830.25 in Quantitative Knowledge.', 'Berhasil menyelesaikan ujian UTBK-SNBT 2025 dengan rata-rata skor 777,56, serta meraih skor tertinggi di antaranya 898,45 pada Penalaran Matematika dan 830,25 pada Pengetahuan Kuantitatif.'), image: '/utbk.jpg' },
]

export const news: NewsItem[] = [
  //{ meta: pair('Oct 2026', 'Okt 2026'), title: pair('Designing my portfolio in Figma', 'Merancang portofolio di Figma'), desc: pair('Notes on the sitemap, design tokens, and what I would change.', 'Catatan tentang peta situs, token desain, dan hal yang ingin kuubah.') },
  //{ meta: pair('Sep 2026', 'Sep 2026'), title: pair('Wrapping up a team project', 'Menuntaskan proyek tim'), desc: pair('What worked, what slipped, and what I learned.', 'Hal yang berjalan baik, yang tertunda, dan pelajaran yang kudapat.') },
]

export const design: Project[] = [
  //{ title: pair('Portfolio UI', 'UI Portofolio'), desc: pair('Design system, wireframes, and hi-fi screens.', 'Sistem desain, wireframe, dan rancangan antarmuka berfidelitas tinggi.'), tags: ['Figma', pair('Design system', 'Sistem desain')], links: ['https://www.figma.com/design/WfhnKPbIsFHr6SrHxXXu3X/Untitled?node-id=0-1&t=j3K9wj5MYUkHKbZA-1'] },
]

export const writing: Project[] = [
  // { title: pair('Use case and scenario document', 'Dokumen use case dan skenario'), desc: pair('How I describe features so a team can build them.', 'Cara menjelaskan fitur agar dapat diwujudkan oleh tim.'), tags: [pair('Documentation', 'Dokumentasi')], links: [pair('Read', 'Baca')] },
]

/** Life motto shown on the About page (kept in its original wording for both languages). */
export const motto = 'Do the best and let God do the rest'

export const about: [Pair, Localized][] = [
  [pair('University', 'Universitas'), pair('Bandung Institute of Technology', 'Institut Teknologi Bandung')],
  [pair('Major', 'Program studi'), pair('Informatics Engineering', 'Teknik Informatika')],
  [pair('Location', 'Lokasi'), pair('Bandung, Indonesia', 'Bandung, Indonesia')],
  [pair('Email', 'Email'), 'ghnaemeliayantes@gmail.com'],
]

export const skills: SkillGroup[] = [
  { title: pair('Languages', 'Bahasa pemrograman'), items: ['Python', 'JavaScript', 'TypeScript', 'Java', 'C', 'SQL', 'HTML', 'CSS', 'Assembly', 'Prolog'] },
  { title: pair('Frameworks', 'Framework'), items: ['React', 'Next.js', 'Tailwind', 'JavaFX'] },
  { title: pair('Tools', 'Tools'), items: ['Git', 'GitHub', 'Figma', 'Maven'] },
  { title: pair('Working with people', 'Kolaborasi'), items: [pair('Event planning', 'Perencanaan acara'), pair('Public speaking', 'Berbicara di depan umum'), pair('Documentation', 'Dokumentasi'), pair('Leadership', 'Kepemimpinan')] },
]

/**
 * Work experience entries — replace the placeholder values with your real data.
 * Each entry supports bilingual content (Pair = { en: string, id: string }).
 */
export const work: WorkExperience[] = [
  {
    role: pair('Technology Development Intern', 'Intern Technology Development'), logo: '/logos/hmif.png',
    company: pair("Executive Department HMIF ITB 'Prisma'", "Departemen Eksekutif HMIF ITB 'Prisma'"),
    when: pair('Sep 2026 – Present', 'Sep 2026 – Sekarang'),
    location: pair('Bandung, Indonesia', 'Bandung, Indonesia'),
    desc: pair(
      "Contributing to frontend development in HMIF super app initiatives within Executive Department HMIF ITB 'Prisma', focusing on building and refining user-facing web interfaces. Collaborating with the technology development team to translate requirements into functional, responsive, and maintainable interfaces while continuing to develop practical software engineering skills.",
      "Berkontribusi dalam pengembangan frontend HMIF super app di Departemen Eksekutif HMIF ITB 'Prisma', dengan fokus pada pembuatan dan penyempurnaan antarmuka web yang digunakan oleh pengguna. Berkolaborasi dengan tim pengembangan teknologi untuk menerjemahkan kebutuhan menjadi antarmuka yang fungsional, responsif, dan mudah dipelihara, sekaligus mengembangkan keterampilan praktis di bidang rekayasa perangkat lunak.",
    ),
    highlights: [
      pair('Developing and refining responsive frontend components for web interfaces.', 'Mengembangkan dan menyempurnakan komponen frontend yang responsif untuk antarmuka web.'),
      pair('Translating design concepts and requirements into functional user experiences.', 'Menerjemahkan konsep desain dan kebutuhan pengguna menjadi antarmuka yang fungsional dan nyaman digunakan.'),
      pair('Collaborating with team members to implement features and maintain code quality.', 'Berkolaborasi dengan anggota tim untuk mengimplementasikan fitur serta menjaga kualitas kode.'),
    ],
    tech: ['React', 'TypeScript'],
    current: true,
    mono: 'HMIF',
  },

  {
    role: pair('Computational Thinking Teaching Assistant', 'Asisten Praktikum Berpikir Komputasional'), logo: '/logos/itb.png',
    company: pair('Institut Teknologi Bandung', 'Institut Teknologi Bandung'),
    when: pair('Sep 2026 – Present', 'Sep 2026 – Sekarang'),
    location: pair('Bandung, Indonesia', 'Bandung, Indonesia'),
    desc: pair(
      "Serve as a Teaching Assistant for the Computational Thinking practicum at Institut Teknologi Bandung, supporting students in understanding course materials and applying computational thinking concepts to problem-solving exercises. Facilitate online practical sessions, provide guidance while maintaining academic integrity, and evaluate student submissions using standardized assessment criteria.",
      "Bertugas sebagai Asisten Praktikum Berpikir Komputasional di Institut Teknologi Bandung, membantu mahasiswa memahami materi perkuliahan dan menerapkan konsep berpikir komputasional dalam latihan pemecahan masalah. Memfasilitasi sesi praktikum daring, memberikan bimbingan dengan tetap menjaga integritas akademik, serta mengevaluasi tugas mahasiswa berdasarkan kriteria penilaian yang terstandar."
    ),
    highlights: [
      pair('Guiding students in applying computational thinking concepts to problem-solving exercises without providing direct answers to assignments.', 'Membimbing mahasiswa dalam menerapkan konsep berpikir komputasional untuk menyelesaikan masalah tanpa memberikan jawaban langsung atas tugas.'),
      pair('Evaluating student assignments objectively using standardized rubrics and providing timely feedback.', 'Menilai tugas mahasiswa secara objektif menggunakan rubrik terstandar dan memberikan umpan balik tepat waktu.'),
      pair('Monitoring academic integrity and reporting violations in accordance with practicum procedures.', 'Memantau integritas akademik dan melaporkan pelanggaran sesuai prosedur praktikum.'),
      pair('Collaborating with fellow teaching assistants and the practicum team to ensure consistent assessments and smooth session delivery.', 'Berkolaborasi dengan sesama asisten praktikum dan tim pengelola untuk menjaga konsistensi penilaian dan kelancaran pelaksanaan praktikum.')
    ],
    tech: [],
    current: true,
    mono: 'ITB',
  }

]
