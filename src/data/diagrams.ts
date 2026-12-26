import { pair as p, type Localized } from './nav'

export type DiagramIcon = 'browser' | 'terminal' | 'server' | 'database' | 'python' | 'java' | 'react' | 'camera' | 'cpu' | 'disk' | 'keyboard' | 'file' | 'lock' | 'chart' | 'users' | 'phone' | 'docker' | 'search' | 'math' | 'layers' | 'cards' | 'elevator'
export type DiagramCard = { tag: Localized; icon?: DiagramIcon; title: Localized; sub?: Localized; lines?: Localized[]; note?: Localized; warn?: boolean }
export type DiagramSteps = { tag: Localized; steps: { title: Localized; main: Localized; sub?: Localized }[] }
export type DiagramPoints = { tag: Localized; points: { title: Localized; text: Localized }[] }
export type DiagramBlock = DiagramCard | DiagramSteps | DiagramPoints
/** `span` = columns out of 12; `next` = arrow to the following group in the row. */
export type DiagramGroup = { id: string; name: Localized; span: number; accent?: boolean; twoColumns?: boolean; next?: 'solid' | 'dashed'; blocks: DiagramBlock[]; foot?: Localized }
/** Arrow from a top group down to a bottom one; `fromAt`/`toAt` are 0–1 across the group. */
export type DiagramLink = { from: string; to: string; label: Localized; dashed?: boolean; fromAt?: number; toAt?: number }
export type Diagram = { subtitle: Localized; top: DiagramGroup[]; links: DiagramLink[]; bottom: DiagramGroup[]; footer: Localized }

/** Architecture and flow of each project, by slug. Written from the repositories' source code and READMEs. */
export const diagrams: Record<string, Diagram> = {
  savebite: {
    subtitle: 'Next.js 16 · FastAPI · SQLite · Pydantic · bcrypt',
    top: [
      { id: 'users', name: p('Users', 'Pengguna'), span: 3, next: 'solid', blocks: [
        { tag: p('Buyer', 'Pembeli'), icon: 'users', title: p('Buys surplus food', 'Membeli makanan berlebih'), lines: [p('Browse, search, filter by price', 'Telusuri, cari, saring harga'), p('Cart and QRIS checkout', 'Keranjang dan checkout QRIS'), p('Points and coupons', 'Poin dan kupon')] },
        { tag: p('Seller', 'Penjual'), title: p('Manages a shop', 'Mengelola toko'), lines: [p('Listings, drafts, photos', 'Listing, draf, foto'), p('Confirms pickups', 'Konfirmasi pengambilan')] },
      ] },
      { id: 'web', name: p('Frontend · :3000', 'Frontend · :3000'), span: 4, accent: true, next: 'solid', blocks: [
        { tag: 'app/', icon: 'react', title: 'Next.js App Router', sub: 'React 19 · TypeScript · Tailwind 4', lines: ['/katalog · /cart · /pembayaran', '/reward · /penjual'] },
        { tag: 'middleware.ts', icon: 'lock', title: p('Role guard', 'Penjaga peran'), sub: p('Buyers and sellers only open their own pages', 'Pembeli dan penjual hanya membuka halamannya sendiri') },
      ], foot: p('/api/* is rewritten to the backend, so the cookie stays same-origin', '/api/* diteruskan ke backend, jadi cookie tetap same-origin') },
      { id: 'api', name: 'Backend · FastAPI :8000', span: 5, accent: true, twoColumns: true, blocks: [
        { tag: '/api/auth', title: p('Sign in', 'Login'), sub: p('bcrypt hash · session cookie', 'Hash bcrypt · cookie sesi') },
        { tag: '/api/katalog', title: p('Catalogue', 'Katalog'), sub: p('Only active, in-stock, unexpired food', 'Hanya makanan aktif, tersedia, belum kedaluwarsa') },
        { tag: '/api/listing', title: p('Listings', 'Listing'), sub: p('Create, edit, soft delete, photos', 'Tambah, ubah, soft delete, foto') },
        { tag: '/api/pembayaran', title: p('Payment', 'Pembayaran'), sub: p('Multi-item checkout, simulated QRIS', 'Checkout multi-item, QRIS simulasi') },
        { tag: '/api/reward', title: p('Rewards', 'Reward'), sub: p('Points and coupon claims', 'Poin dan klaim kupon') },
        { tag: '/api/penjualan', title: p('Orders', 'Pesanan'), sub: p('Paid orders and pickup', 'Pesanan lunas dan pengambilan') },
      ] },
    ],
    links: [{ from: 'web', to: 'flow', label: p('user journey', 'alur pengguna'), dashed: true, toAt: 0.65 }, { from: 'api', to: 'db', label: 'sqlite3 · SQL' }],
    bottom: [
      { id: 'flow', name: p('Order lifecycle', 'Alur pesanan'), span: 7, blocks: [
        { tag: p('From cart to pickup', 'Dari keranjang ke pengambilan'), steps: [
          { title: '1. Checkout', main: p('Stock is reduced', 'Stok dikurangi'), sub: 'MENUNGGU_BAYAR' },
          { title: p('2. Pay', '2. Bayar'), main: p('Simulated QRIS', 'QRIS simulasi'), sub: 'LUNAS' },
          { title: p('3. Code', '3. Kode'), main: p('Pickup code', 'Kode pengambilan'), sub: p('shown to the buyer', 'tampil ke pembeli') },
          { title: p('4. Pick up', '4. Ambil'), main: p('Seller confirms', 'Penjual konfirmasi'), sub: 'waktu_diambil' },
        ] },
        { tag: p('How it stays correct', 'Agar data tetap benar'), points: [
          { title: p('Atomic stock', 'Stok atomik'), text: p('Checkout reduces stock in one database transaction', 'Checkout mengurangi stok dalam satu transaksi basis data') },
          { title: p('Daily reward', 'Reward harian'), text: p('First login of the day adds 10 points; 100 points become a coupon', 'Login pertama tiap hari memberi 10 poin; 100 poin menjadi kupon') },
        ] },
      ] },
      { id: 'db', name: p('Data', 'Data'), span: 5, accent: true, twoColumns: true, blocks: [
        { tag: 'savebite.db', icon: 'database', title: 'SQLite', sub: p('Created on startup', 'Dibuat saat backend mulai'), lines: ['pengguna · penjual · pembeli', 'listing_makanan', 'transaksi · item_transaksi', 'reward_login · kupon'] },
        { tag: p('Tests', 'Pengujian'), title: 'pytest + Playwright', lines: [p('76 backend tests', '76 tes backend'), p('End-to-end tests in the browser', 'Tes end-to-end di browser')], note: 'GitHub Actions CI' },
      ] },
    ],
    footer: p('Client and server in two processes; every price and stock change is decided by the backend', 'Klien dan server berjalan terpisah; perubahan harga dan stok selalu diputuskan backend'),
  },

  'linear-algebra-calculator': {
    subtitle: 'Java 21 · JavaFX · Maven',
    top: [
      { id: 'in', name: 'Input', span: 3, next: 'solid', blocks: [
        { tag: p('Typed', 'Ketik langsung'), icon: 'keyboard', title: p('Matrix or points', 'Matriks atau titik'), lines: [p('Augmented matrix [A | b]', 'Matriks augmented [A | b]'), p('Data points (x, y)', 'Titik data (x, y)')] },
        { tag: '.txt', icon: 'file', title: 'IOUtils', sub: p('Reads input files', 'Membaca berkas masukan') },
      ] },
      { id: 'ui', name: p('Interface', 'Antarmuka'), span: 4, accent: true, next: 'solid', blocks: [
        { tag: 'GuiApp.java', icon: 'java', title: 'JavaFX GUI', sub: 'MatrixPage · CurvePage · PlotView', lines: [p('Side navigation per feature', 'Navigasi samping per fitur'), p('Curve plots and predictions', 'Grafik kurva dan prediksi')] },
        { tag: 'App.java', icon: 'terminal', title: p('Terminal menu', 'Menu terminal'), sub: p('Numbered CLI, same calculations', 'CLI bernomor, perhitungan sama') },
      ] },
      { id: 'core', name: p('Calculation core', 'Inti perhitungan'), span: 5, accent: true, twoColumns: true, blocks: [
        { tag: 'spl', title: p('Linear systems', 'Sistem persamaan'), sub: p('Gauss, Gauss-Jordan, inverse, Cramer', 'Gauss, Gauss-Jordan, balikan, Cramer') },
        { tag: 'determinant', title: p('Determinant', 'Determinan'), sub: p('Row reduction, cofactors', 'Reduksi baris, kofaktor') },
        { tag: 'inverse', title: p('Inverse', 'Matriks balikan'), sub: p('[A | I] or adjoint', '[A | I] atau adjoin') },
        { tag: 'interpolation', title: p('Polynomial', 'Polinomial'), sub: p('Passes through every point', 'Melalui semua titik') },
        { tag: 'spline', title: p('Natural cubic spline', 'Spline kubik natural'), sub: p('One cubic per segment', 'Satu kubik per segmen') },
        { tag: 'spline', title: p('Spline regression', 'Regresi spline'), sub: p('Least squares with knots', 'Kuadrat terkecil dengan knot') },
      ], foot: p('All of them work on the shared Matrix class', 'Semuanya memakai kelas Matrix yang sama') },
    ],
    links: [{ from: 'core', to: 'out', label: p('result + steps', 'hasil + langkah') }],
    bottom: [
      { id: 'flow', name: p('How a calculation runs', 'Cara perhitungan berjalan'), span: 7, blocks: [
        { tag: p('One calculation', 'Satu perhitungan'), steps: [
          { title: p('1. Choose', '1. Pilih'), main: p('Feature + method', 'Fitur + metode'), sub: 'GUI / CLI' },
          { title: p('2. Read', '2. Baca'), main: p('Matrix or points', 'Matriks atau titik'), sub: p('checked first', 'diperiksa dulu') },
          { title: p('3. Compute', '3. Hitung'), main: p('Row operations', 'Operasi baris'), sub: p('steps recorded', 'langkah dicatat') },
          { title: p('4. Show', '4. Tampilkan'), main: p('Answer + steps', 'Jawaban + langkah'), sub: p('plot for curves', 'grafik untuk kurva') },
        ] },
      ] },
      { id: 'out', name: 'Output', span: 5, accent: true, twoColumns: true, blocks: [
        { tag: p('Screen', 'Layar'), icon: 'chart', title: p('Result and curve', 'Hasil dan kurva'), sub: p('With an estimate at the chosen x', 'Dengan taksiran pada x pilihan') },
        { tag: '.txt', icon: 'file', title: p('Saved report', 'Laporan tersimpan'), sub: p('Result and working', 'Hasil dan langkahnya') },
      ] },
    ],
    footer: p('Two interfaces, one calculation core: the GUI and the CLI give the same answers', 'Dua antarmuka, satu inti perhitungan: GUI dan CLI memberi jawaban yang sama'),
  },

  sos: {
    subtitle: 'x86 32-bit · C · Assembly · GRUB · EXT2 · QEMU',
    top: [
      { id: 'user', name: p('User mode', 'User mode'), span: 4, next: 'solid', blocks: [
        { tag: 'user-shell.c', icon: 'terminal', title: 'Shell', sub: 'cd · ls · cat · cp · grep · ps · kill', lines: [p('Pipes with |, background with &', 'Pipe dengan |, latar belakang dengan &'), p('Tab completion, command history', 'Autocomplete Tab, riwayat perintah')] },
        { tag: p('Programs', 'Program'), title: 'clock · snake · badapple', sub: p('Executables loaded from disk', 'Program yang dimuat dari disk') },
      ] },
      { id: 'sys', name: p('Entry to the kernel', 'Pintu ke kernel'), span: 3, accent: true, next: 'solid', blocks: [
        { tag: 'int 0x30', icon: 'cpu', title: '20 system call', sub: p('Number in eax, arguments in ebx, ecx, edx', 'Nomor di eax, argumen di ebx, ecx, edx') },
        { tag: 'IDT + PIC', title: p('Interrupts', 'Interrupt'), lines: [p('Timer', 'Timer'), 'Keyboard', 'Page fault'] },
      ] },
      { id: 'kernel', name: 'Kernel · 0xC0000000', span: 5, accent: true, twoColumns: true, blocks: [
        { tag: 'scheduler', title: 'Round Robin 250 Hz', sub: p('Context switch in Assembly', 'Context switch dengan Assembly') },
        { tag: 'process', title: p('Up to 16 processes', 'Maksimal 16 process'), sub: p('PCB and page directory each', 'Masing-masing punya PCB dan page directory') },
        { tag: 'paging', title: 'Demand paging', sub: p('A page fault brings the page in', 'Page fault memuat halaman') },
        { tag: 'swap', title: p('Clock replacement', 'Penggantian Clock'), sub: p('4 MiB swap area', 'Area swap 4 MiB') },
        { tag: 'ext2', title: p('File system', 'File system'), sub: p('Read, write, delete, list', 'Baca, tulis, hapus, daftar') },
        { tag: 'driver', title: p('Drivers', 'Driver'), sub: 'ATA PIO · keyboard · CMOS · VGA' },
      ] },
    ],
    links: [{ from: 'user', to: 'flow', label: p('example: running clock &', 'contoh: menjalankan clock &'), dashed: true }, { from: 'kernel', to: 'hw', label: p('port I/O', 'port I/O') }],
    bottom: [
      { id: 'flow', name: p('From boot to program', 'Dari boot ke program'), span: 7, blocks: [
        { tag: 'Boot', steps: [
          { title: '1. GRUB', main: p('Loads the kernel', 'Memuat kernel'), sub: 'OS2025.iso' },
          { title: p('2. Set up', '2. Persiapan'), main: 'GDT · IDT · paging', sub: p('then EXT2', 'lalu EXT2') },
          { title: '3. Shell', main: p('First process', 'Process pertama'), sub: 'user mode' },
          { title: p('4. Schedule', '4. Penjadwalan'), main: p('Takes turns', 'Bergiliran'), sub: p('every timer tick', 'tiap detak timer') },
        ] },
        { tag: p('Running a program', 'Menjalankan program'), points: [
          { title: p('Create', 'Buat'), text: p('SYS_PROCESS_CREATE reads the executable from EXT2 and gives it its own memory', 'SYS_PROCESS_CREATE membaca program dari EXT2 dan memberinya memori sendiri') },
          { title: p('Wait or continue', 'Tunggu atau lanjut'), text: p('The shell waits for a foreground program; with & it carries on', 'Shell menunggu program foreground; dengan & shell tetap berjalan') },
        ] },
      ] },
      { id: 'hw', name: p('Hardware in QEMU', 'Perangkat keras di QEMU'), span: 5, accent: true, twoColumns: true, blocks: [
        { tag: 'storage.bin', icon: 'disk', title: p('8 MiB disk', 'Disk 8 MiB'), lines: ['4 MiB EXT2', '4 MiB swap'] },
        { tag: 'I/O', icon: 'keyboard', title: p('Screen and keys', 'Layar dan tombol'), lines: ['VGA text', 'Keyboard', 'CMOS RTC'] },
      ] },
    ],
    footer: p('Programs never touch the hardware directly: every request goes through a system call', 'Program tidak pernah menyentuh perangkat keras langsung: semua permintaan lewat system call'),
  },

  alproshell: {
    subtitle: 'C · Make · CSV',
    top: [
      { id: 'cli', name: p('Command line', 'Baris perintah'), span: 3, next: 'solid', blocks: [
        { tag: 'main.c', icon: 'terminal', title: p('Command loop', 'Loop perintah'), sub: p('22 commands', '22 perintah'), lines: ['open <url> · search', 'newtab · back · forward', 'download · save · load'] },
        { tag: 'regex.c', title: p('Domain check', 'Pemeriksaan domain'), sub: p('Invalid addresses are rejected', 'Alamat tidak valid ditolak'), warn: true },
      ] },
      { id: 'feature', name: p('Browser features', 'Fitur peramban'), span: 5, accent: true, twoColumns: true, next: 'solid', blocks: [
        { tag: 'openpage', title: p('Open a page', 'Buka halaman'), sub: p('Shows its text and linked pages', 'Menampilkan isi dan halaman tertaut') },
        { tag: 'search', title: 'Boyer-Moore', sub: p('Finds text in every page', 'Mencari teks di semua halaman') },
        { tag: 'tabs · history', title: p('Tabs', 'Tab'), sub: p('Each with its own back and forward', 'Masing-masing punya back dan forward') },
        { tag: 'download', title: p('Downloads', 'Unduhan'), sub: p('Progress moves on each tick', 'Progres maju setiap tick') },
        { tag: 'discover', title: 'Discover', sub: p('Random pages from an LCG', 'Halaman acak dari LCG') },
        { tag: 'pagemanagement', title: p('Manage pages', 'Kelola halaman'), sub: p('Add, edit, delete', 'Tambah, ubah, hapus') },
      ] },
      { id: 'adt', name: p('Data structures', 'Struktur data'), span: 4, accent: true, twoColumns: true, blocks: [
        { tag: 'Map', title: p('Page cache', 'Cache halaman'), sub: p('Drops the least recent', 'Membuang yang terlama') },
        { tag: 'Stack', title: 'Back / forward', sub: p('Two per tab', 'Dua per tab') },
        { tag: 'List', title: p('Tabs', 'Tab'), sub: p('Up to 10', 'Maksimal 10') },
        { tag: 'Queue', title: p('Downloads', 'Unduhan'), sub: p('Up to 5', 'Maksimal 5') },
        { tag: 'Set', title: p('Web pages', 'Halaman web'), sub: p('Unique addresses', 'Alamat unik') },
        { tag: 'Priority queue', title: p('All history', 'Riwayat global'), sub: p('Ordered by time', 'Urut waktu') },
      ] },
    ],
    links: [{ from: 'feature', to: 'flow', label: p('example: open', 'contoh: open'), dashed: true, fromAt: 0.3, toAt: 0.6 }, { from: 'adt', to: 'files', label: 'load / save' }],
    bottom: [
      { id: 'flow', name: p('What happens on open <url>', 'Yang terjadi saat open <url>'), span: 8, blocks: [
        { tag: p('Opening a page', 'Membuka halaman'), steps: [
          { title: p('1. Check', '1. Periksa'), main: p('Valid domain?', 'Domain valid?'), sub: 'isWebsiteValid' },
          { title: '2. Cache', main: p('Look in the map', 'Cari di map'), sub: p('else the page set', 'jika tidak ada, di set') },
          { title: p('3. Show', '3. Tampilkan'), main: p('Text + links', 'Isi + tautan'), sub: 'openlinked <x>' },
          { title: p('4. Remember', '4. Catat'), main: p('Tab + global history', 'Riwayat tab + global') },
        ] },
      ] },
      { id: 'files', name: 'config/', span: 4, accent: true, blocks: [
        { tag: p('Files', 'Berkas'), icon: 'file', title: p('Pages and session', 'Halaman dan sesi'), lines: ['web_pages.csv', 'linked_pages.csv', p('config.txt: tabs and history', 'config.txt: tab dan riwayat')] },
      ] },
    ],
    footer: p('A web browser without the web: pages, links, and sessions all come from local files', 'Peramban tanpa internet: halaman, tautan, dan sesi berasal dari berkas lokal'),
  },

  'uni-uno-card-game': {
    subtitle: p('GNU Prolog · facts and rules', 'GNU Prolog · fakta dan aturan'),
    top: [
      { id: 'players', name: p('Players', 'Pemain'), span: 3, next: 'solid', blocks: [
        { tag: p('Classic', 'Klasik'), icon: 'users', title: p('2–4 players', '2–4 pemain'), sub: p('Everyone for themselves', 'Bermain sendiri-sendiri') },
        { tag: p('Tournament', 'Turnamen'), title: '2 vs 2', sub: p('Random teams of two', 'Tim acak berisi dua orang'), note: 'swapKartu' },
      ] },
      { id: 'rules', name: p('Game rules · src/*.pl', 'Aturan permainan · src/*.pl'), span: 5, accent: true, twoColumns: true, next: 'solid', blocks: [
        { tag: 'mainkanKartu', title: p('Play a card', 'Mainkan kartu'), sub: p('Skip, Reverse, Draw Two, Wild', 'Skip, Reverse, Draw Two, Wild') },
        { tag: 'uni · tangkap', title: p('Call UNI', 'Seruan UNI'), sub: p('Forget it and get caught: +2', 'Lupa berarti ditangkap: +2') },
        { tag: 'tantang', title: p('Challenge', 'Tantang'), sub: p('Questions a Wild Draw Four', 'Menggugat Wild Draw Four') },
        { tag: 'godsHand', title: "God's Hand", sub: p('~15% chance to move cards', 'Peluang ~15% memindahkan kartu') },
        { tag: 'mimicCard', title: 'Mimic', sub: p('Copies the last action card', 'Meniru kartu aksi terakhir') },
        { tag: 'sembunyikanKartu', title: p('Hide a card', 'Sembunyikan kartu'), sub: p('Others cannot see it', 'Tidak terlihat pemain lain') },
      ] },
      { id: 'facts', name: p('Game state', 'Keadaan permainan'), span: 4, accent: true, blocks: [
        { tag: ':- dynamic', icon: 'database', title: p('Facts that change', 'Fakta yang berubah'), sub: p('Updated on every turn', 'Diperbarui setiap giliran'), lines: ['kartuTangan/2 · sisaDeck/1', 'kartuTeratas/1 · warnaAktif/1', 'giliranSekarang/1 · arahPermainan/1'] },
        { tag: 'kartu.pl', icon: 'cards', title: p('108 cards + 4 Mimic', '108 kartu + 4 Mimic'), sub: p('Shuffled each game, 7 per player', 'Diacak tiap permainan, 7 per pemain') },
      ] },
    ],
    links: [{ from: 'rules', to: 'flow', label: p('one turn', 'satu giliran'), dashed: true, fromAt: 0.4, toAt: 0.6 }, { from: 'facts', to: 'save', label: 'saveGame / loadGame', fromAt: 0.6, toAt: 0.6 }],
    bottom: [
      { id: 'flow', name: p('Turn flow', 'Alur giliran'), span: 8, blocks: [
        { tag: p('From start to winner', 'Dari mulai sampai menang'), steps: [
          { title: '1. start.', main: p('Mode + names', 'Mode + nama'), sub: p('deal 7 cards', 'bagikan 7 kartu') },
          { title: p('2. Act', '2. Aksi'), main: p('Play, draw, challenge', 'Main, ambil, tantang'), sub: p('one main action', 'satu aksi utama') },
          { title: p('3. Effect', '3. Efek'), main: p('Rules update facts', 'Aturan mengubah fakta'), sub: p('next player', 'pemain berikutnya') },
          { title: p('4. End', '4. Selesai'), main: p('A hand is empty', 'Kartu habis'), sub: 'endGame' },
        ] },
      ] },
      { id: 'save', name: p('Saved game', 'Simpanan permainan'), span: 4, accent: true, blocks: [
        { tag: '.txt', icon: 'file', title: p('Continue later', 'Lanjutkan nanti'), sub: p('Hands, deck, turn, and teams', 'Kartu, deck, giliran, dan tim') },
      ] },
    ],
    footer: p('Classic: first empty hand wins. Tournament: the team with the fewest points left wins', 'Klasik: kartu habis lebih dulu menang. Turnamen: tim dengan sisa poin terkecil menang'),
  },

  'consistent-hashing-ring': {
    subtitle: p('Python standard library · MD5 · binary search', 'Pustaka standar Python · MD5 · pencarian biner'),
    top: [
      { id: 'servers', name: p('Servers', 'Server'), span: 3, next: 'solid', blocks: [
        { tag: 'Server', icon: 'server', title: p('Different capacities', 'Kapasitas berbeda'), lines: ['S1 · 100 TB', 'S2 · 50 TB', 'S3 · 50 TB', 'S4 · 25 TB'] },
      ] },
      { id: 'vnodes', name: p('Virtual nodes', 'Node virtual'), span: 4, accent: true, next: 'solid', blocks: [
        { tag: 'compute_virtual_nodes', icon: 'math', title: p('Shares by capacity', 'Jatah menurut kapasitas'), sub: 'W = ⌊C / C_total × 150⌋', lines: ['S1 66 · S2 33 · S3 33 · S4 18'], note: p('A bigger server gets more places', 'Server besar mendapat lebih banyak tempat') },
        { tag: 'ring_hash', title: p('MD5 mod 65,536', 'MD5 mod 65.536'), sub: p('Turns any name into a position', 'Mengubah nama menjadi posisi') },
      ] },
      { id: 'ring', name: p('Hash ring', 'Hash ring'), span: 5, accent: true, blocks: [
        { tag: 'ConsistentHashRing', icon: 'layers', title: p('150 sorted positions', '150 posisi terurut'), sub: p('A key belongs to the first node clockwise', 'Kunci dimiliki node pertama searah jarum jam'), lines: [p('Lookup by binary search', 'Dicari dengan pencarian biner'), p('Wraps around after the last position', 'Kembali ke awal setelah posisi terakhir')] },
        { tag: p('Bounded loads', 'Batas beban'), title: 'L_max = ⌈(1 + ε) × load / N⌉', sub: p('ε = 0.25; a full server passes the key on', 'ε = 0,25; server penuh meneruskan kunci') },
      ] },
    ],
    links: [{ from: 'vnodes', to: 'flow', label: p('assign(key)', 'assign(key)'), dashed: true, fromAt: 0.4, toAt: 0.6 }, { from: 'ring', to: 'exp', label: p('measured by', 'diukur dengan') }],
    bottom: [
      { id: 'flow', name: p('Placing one key', 'Menempatkan satu kunci'), span: 7, blocks: [
        { tag: 'assign(key)', steps: [
          { title: '1. Hash', main: p('Key → position', 'Kunci → posisi'), sub: p('0 – 65,535', '0 – 65.535') },
          { title: p('2. Find', '2. Cari'), main: p('Next node', 'Node berikutnya'), sub: 'O(log n)' },
          { title: p('3. Check', '3. Periksa'), main: p('Load < L_max?', 'Beban < L_max?'), sub: p('else move on', 'jika tidak, lanjut') },
          { title: p('4. Assign', '4. Tetapkan'), main: p('Server takes it', 'Server menerima'), sub: 'load + 1' },
        ] },
      ] },
      { id: 'exp', name: p('Experiments', 'Eksperimen'), span: 5, accent: true, blocks: [
        { tag: p('Results, seed 42', 'Hasil, seed 42'), points: [
          { title: p('10,000 random keys', '10.000 kunci acak'), text: p('Busiest server carries 1.25× the average', 'Server tersibuk menanggung 1,25× rata-rata') },
          { title: p('1,000 requests to one key', '1.000 permintaan ke satu kunci'), text: p('Highest load stays at 1.20× the average', 'Beban tertinggi tetap 1,20× rata-rata') },
          { title: p('One server removed', 'Satu server dihapus'), text: p('31.2% of 5,000 keys move', '31,2% dari 5.000 kunci berpindah') },
        ] },
      ] },
    ],
    footer: p('Adding or removing a server only moves the keys near it on the ring', 'Menambah atau menghapus server hanya memindahkan kunci di dekatnya pada ring'),
  },

  'digital-canteen': {
    subtitle: p('Python · terminal · optional qrcode library', 'Python · terminal · pustaka qrcode opsional'),
    top: [
      { id: 'buyer', name: p('Customer', 'Pembeli'), span: 3, next: 'solid', blocks: [
        { tag: 'login_website', icon: 'terminal', title: 'KantinGKU2.com', sub: p('Typed to enter the canteen', 'Diketik untuk masuk ke kantin') },
        { tag: p('Input checks', 'Pemeriksaan input'), title: 'try / except', sub: p('Wrong input is asked again', 'Input salah diminta ulang'), warn: true },
      ] },
      { id: 'menu', name: p('Vendors and menu', 'Vendor dan menu'), span: 4, accent: true, next: 'solid', blocks: [
        { tag: 'DAFTAR_VENDOR', icon: 'database', title: p('10 vendors', '10 vendor'), sub: p('A list of dictionaries', 'List berisi dictionary') },
        { tag: 'randomize_ketersediaan', title: p('Random stock', 'Stok acak'), sub: p('Sold-out items are marked (HABIS)', 'Menu kosong diberi tanda (HABIS)') },
      ] },
      { id: 'order', name: p('Order and payment', 'Pesanan dan pembayaran'), span: 5, accent: true, twoColumns: true, blocks: [
        { tag: 'minta_input_pesanan', title: p('Cart', 'Keranjang'), sub: p('Several items plus a note', 'Beberapa menu dan catatan') },
        { tag: 'hitung_total_biaya', title: 'Total', sub: p('Confirmed before paying', 'Dikonfirmasi sebelum bayar') },
        { tag: 'Cash', title: p('Pay at the counter', 'Bayar di kasir'), sub: p('Simulated', 'Simulasi') },
        { tag: 'QRIS', title: p('Random code', 'Kode acak'), sub: p('QR in ASCII, or plain text', 'QR ASCII, atau teks biasa') },
      ] },
    ],
    links: [{ from: 'order', to: 'status', label: p('paid', 'lunas') }],
    bottom: [
      { id: 'flow', name: p('Program flow', 'Alur program'), span: 7, blocks: [
        { tag: 'main()', steps: [
          { title: p('1. Enter', '1. Masuk'), main: p('Pick a vendor', 'Pilih vendor'), sub: '1 – 10' },
          { title: p('2. Order', '2. Pesan'), main: p('Fill the cart', 'Isi keranjang'), sub: 'selesai / kembali' },
          { title: p('3. Pay', '3. Bayar'), main: 'Cash / QRIS', sub: p('after confirming', 'setelah konfirmasi') },
          { title: p('4. Wait', '4. Tunggu'), main: p('Order is ready', 'Pesanan siap'), sub: 'TING TUNG!' },
        ] },
      ] },
      { id: 'status', name: p('Order status', 'Status pesanan'), span: 5, accent: true, blocks: [
        { tag: 'tampilkan_status_pesanan', icon: 'chart', title: p('Live countdown', 'Hitung mundur langsung'), sub: p('15–60 seconds with time.sleep', '15–60 detik dengan time.sleep'), lines: [p('Randomly queued first or cooked at once', 'Acak: antre dulu atau langsung dimasak')] },
      ] },
    ],
    footer: p('Cancelling or leaving the cart empty returns to the vendor list', 'Membatalkan atau mengosongkan keranjang akan kembali ke daftar vendor'),
  },

  'elevator-simulation': {
    subtitle: p('Python · terminal simulation', 'Python · simulasi terminal'),
    top: [
      { id: 'setup', name: p('Setup', 'Pengaturan'), span: 3, next: 'solid', blocks: [
        { tag: 'input()', icon: 'keyboard', title: p('Building and lift', 'Gedung dan lift'), lines: [p('Number of floors', 'Jumlah lantai'), p('Starting floor', 'Lantai awal'), p('Weight limit (kg)', 'Batas berat (kg)')] },
        { tag: p('Passengers', 'Penumpang'), icon: 'users', title: p('Inside and waiting', 'Di dalam dan menunggu'), sub: p('65 kg each on average', 'Rata-rata 65 kg per orang') },
      ] },
      { id: 'state', name: p('State', 'Keadaan'), span: 4, accent: true, next: 'solid', blocks: [
        { tag: p('Per passenger', 'Per penumpang'), icon: 'database', title: p('Four parallel lists', 'Empat list paralel'), lines: [p('asal: where they wait', 'asal: lantai menunggu'), p('tujuan: where they go', 'tujuan: lantai tujuan'), p('sudah_naik · sudah_turun', 'sudah_naik · sudah_turun')] },
        { tag: 'Lift', icon: 'elevator', title: 'posisi · is_naik', sub: 'berat_sekarang' },
      ] },
      { id: 'loop', name: p('Simulation loop', 'Loop simulasi'), span: 5, accent: true, twoColumns: true, blocks: [
        { tag: p('Direction', 'Arah'), title: p('Keep going', 'Terus searah'), sub: p('Turns when nobody is left ahead', 'Berbalik jika tidak ada tujuan di depan') },
        { tag: p('Move', 'Gerak'), title: p('One floor a step', 'Satu lantai per langkah'), sub: p('0.8 second pause', 'Jeda 0,8 detik') },
        { tag: p('Leave', 'Keluar'), title: p('Off first', 'Turun lebih dulu'), sub: p('Frees up weight', 'Mengurangi beban') },
        { tag: p('Overload', 'Kelebihan beban'), title: p('Stays behind', 'Tidak bisa naik'), sub: p('Waits for the next visit', 'Menunggu lift kembali'), warn: true },
      ] },
    ],
    links: [{ from: 'loop', to: 'out', label: p('each step', 'tiap langkah') }],
    bottom: [
      { id: 'flow', name: p('One step of the lift', 'Satu langkah lift'), span: 7, blocks: [
        { tag: p('Until everyone arrives', 'Sampai semua tiba'), steps: [
          { title: p('1. Check', '1. Periksa'), main: p('Anyone left?', 'Masih ada orang?'), sub: p('else go to floor 1', 'jika tidak, ke lantai 1') },
          { title: p('2. Move', '2. Gerak'), main: p('Up or down', 'Naik atau turun'), sub: p('one floor', 'satu lantai') },
          { title: p('3. Drop off', '3. Turunkan'), main: 'tujuan = posisi', sub: '−65 kg' },
          { title: p('4. Pick up', '4. Naikkan'), main: 'asal = posisi', sub: p('+65 kg if it fits', '+65 kg jika muat') },
        ] },
      ] },
      { id: 'out', name: 'Output', span: 5, accent: true, blocks: [
        { tag: 'Terminal', icon: 'terminal', title: p('Step-by-step log', 'Catatan tiap langkah'), sub: p('Floor, doors, people on and off, weight', 'Lantai, pintu, orang naik dan turun, berat') },
      ] },
    ],
    footer: p('The lift finishes one direction before turning around, then rests on floor 1', 'Lift menyelesaikan satu arah sebelum berbalik, lalu berhenti di lantai 1'),
  },

  rotorvision: {
    subtitle: 'Python · OpenCV · NumPy · Flask · HTML/CSS/JS',
    top: [
      { id: 'camera', name: p('Capture', 'Kamera'), span: 3, next: 'solid', blocks: [
        { tag: 'camera.py', icon: 'camera', title: 'Webcam', sub: p('Colour frames through OpenCV', 'Gambar berwarna lewat OpenCV'), note: '1280 × 720' },
      ] },
      { id: 'detect', name: p('Edge detectors', 'Pendeteksi tepi'), span: 5, accent: true, twoColumns: true, next: 'solid', blocks: [
        { tag: 'rotor.py', icon: 'math', title: 'Rotor', sub: p('Colour as one 3D vector', 'Warna sebagai satu vektor 3D'), note: p('main method', 'metode utama') },
        { tag: 'rotor_gray.py', title: p('Rotor + brightness', 'Rotor + kecerahan'), sub: p('Largest value of the two', 'Nilai terbesar dari keduanya') },
        { tag: 'sobel_gray.py', title: 'Sobel grayscale', sub: p('Brightness only (baseline)', 'Kecerahan saja (baseline)') },
        { tag: 'sobel_channel.py', title: p('Sobel per channel', 'Sobel per kanal'), sub: p('R, G, and B separately', 'R, G, dan B terpisah') },
      ] },
      { id: 'shape', name: p('Shapes', 'Bentuk'), span: 4, accent: true, blocks: [
        { tag: 'shapes.py', icon: 'search', title: p('Contours', 'Kontur'), sub: p('Four convex corners make a quadrilateral', 'Empat sudut cembung berarti segi empat') },
        { tag: 'homography.py', title: 'DLT + SVD', sub: p('Straightens the largest one', 'Meluruskan yang terbesar'), note: 'A h = 0' },
      ] },
    ],
    links: [{ from: 'detect', to: 'flow', label: p('inside the rotor', 'di dalam rotor'), dashed: true, fromAt: 0.4, toAt: 0.6 }, { from: 'shape', to: 'web', label: p('JPEG stream', 'aliran JPEG'), fromAt: 0.75, toAt: 0.75 }],
    bottom: [
      { id: 'flow', name: p('How the rotor finds an edge', 'Cara rotor menemukan tepi'), span: 8, blocks: [
        { tag: p('For each pixel', 'Untuk setiap piksel'), steps: [
          { title: p('1. Vector', '1. Vektor'), main: 'c = (r, g, b)' },
          { title: p('2. Rotate', '2. Putar'), main: '+90° / −90°', sub: p('around the grey axis', 'di sumbu abu-abu') },
          { title: p('3. Add', '3. Jumlahkan'), main: p('3×3 mask', 'Mask 3×3'), sub: p('same colours cancel', 'warna sama saling hapus') },
          { title: p('4. Measure', '4. Ukur'), main: p('Colour left over', 'Sisa warna'), sub: p('= edge strength', '= kekuatan tepi') },
        ] },
        { tag: p('What the tests show', 'Hasil pengujian'), points: [
          { title: p('Same brightness, different colour', 'Kecerahan sama, warna berbeda'), text: p('Grayscale Sobel finds 0% of the edges, the rotor 100%', 'Sobel grayscale menemukan 0% tepi, rotor 100%') },
          { title: p('White paper on a brown desk', 'Kertas putih di meja cokelat'), text: p('The rotor alone misses it; the combined method does not', 'Rotor saja gagal; metode gabungan berhasil') },
        ] },
      ] },
      { id: 'web', name: p('Local web page · :8000', 'Halaman web lokal · :8000'), span: 4, accent: true, blocks: [
        { tag: 'web/', icon: 'browser', title: 'Flask', sub: p('Four live views', 'Empat tampilan langsung'), lines: [p('Camera with outlines', 'Kamera dengan garis batas'), p('Edge map', 'Peta tepi'), p('Rotor output', 'Hasil rotor'), p('Straightened paper', 'Kertas yang diluruskan')], note: p('Method and threshold can be changed', 'Metode dan ambang bisa diubah') },
      ] },
    ],
    footer: p('About 20 ms for each 1280×720 frame with the rotor, according to the README', 'Sekitar 20 ms per gambar 1280×720 dengan rotor, menurut README'),
  },

  notiown: {
    subtitle: 'C11 · Make · CSV · XTEA-CTR',
    top: [
      { id: 'cli', name: 'Terminal', span: 3, next: 'solid', blocks: [
        { tag: 'io/', icon: 'terminal', title: p('Commands', 'Perintah'), sub: p('One word ending in ;', 'Satu kata diakhiri ;'), lines: ['PAGEADD; · BLOCKADD;', 'LINK; · TAG; · SEARCH;', 'UNDO; · SAVE;'] },
        { tag: 'adt/mesin', title: p('Word machine', 'Mesin kata'), sub: p('Reads input and CSV by character', 'Membaca input dan CSV per karakter') },
      ] },
      { id: 'feature', name: p('Features · fitur/', 'Fitur · fitur/'), span: 4, accent: true, twoColumns: true, next: 'solid', blocks: [
        { tag: p('Pages', 'Halaman'), title: p('Nested pages', 'Halaman bertingkat') , sub: p('Move, delete, stats', 'Pindah, hapus, statistik') },
        { tag: p('Blocks', 'Blok'), title: p('Text, checklist', 'Teks, checklist'), sub: 'undo / redo' },
        { tag: p('Links', 'Link'), title: 'Backlink', sub: p('Shortest path', 'Jalur terpendek') },
        { tag: p('Search', 'Pencarian'), title: p('Titles, tags', 'Judul, tag'), sub: p('Keywords too', 'Juga kata kunci') },
      ] },
      { id: 'adt', name: p('Workspace · adt/', 'Workspace · adt/'), span: 5, accent: true, twoColumns: true, blocks: [
        { tag: 'Tree', icon: 'layers', title: p('Page hierarchy', 'Hierarki halaman'), sub: p('Rooted at P0', 'Berakar di P0') },
        { tag: 'Graph + Queue', title: p('Page links', 'Link halaman'), sub: p('Searched with BFS', 'Ditelusuri dengan BFS') },
        { tag: 'Multilist', title: p('Pages ↔ tags', 'Halaman ↔ tag'), sub: p('One node, two chains', 'Satu node, dua rantai') },
        { tag: 'Linked list', title: p('Block order', 'Urutan blok'), sub: p('One list per page', 'Satu list per halaman') },
        { tag: 'Stack ×2', title: 'Undo / redo', sub: p('Snapshots of blocks', 'Salinan keadaan blok') },
        { tag: 'Trie', title: p('Prefix search', 'Pencarian awalan'), sub: p('Built for each search', 'Dibuat setiap pencarian') },
      ] },
    ],
    links: [{ from: 'feature', to: 'flow', label: 'SAVE_ENCRYPTED;', dashed: true, toAt: 0.65 }, { from: 'adt', to: 'files', label: 'SAVE; / LOAD;' }],
    bottom: [
      { id: 'flow', name: p('Encrypted saving', 'Penyimpanan terenkripsi'), span: 7, blocks: [
        { tag: p('For each CSV', 'Untuk setiap CSV'), steps: [
          { title: p('1. Key', '1. Kunci'), main: '128-bit', sub: 'FNV-1a' },
          { title: p('2. Write', '2. Tulis'), main: p('CSV in memory', 'CSV di memori'), sub: p('no temporary file', 'tanpa berkas sementara') },
          { title: p('3. Encrypt', '3. Enkripsi'), main: 'XTEA-CTR', sub: p('new nonce per file', 'nonce baru per berkas') },
          { title: p('4. Store', '4. Simpan'), main: '.csv.enc', sub: '+ checksum' },
        ] },
        { tag: p('Loading safely', 'Pemuatan yang aman'), points: [
          { title: p('Wrong key or damaged file', 'Kunci salah atau berkas rusak'), text: p('The checksum differs, so loading is refused', 'Checksum berbeda, jadi pemuatan ditolak') },
          { title: p('Temporary workspace', 'Workspace sementara'), text: p('The open journal is only replaced once all six files load', 'Jurnal aktif baru diganti setelah keenam berkas termuat') },
        ] },
      ] },
      { id: 'files', name: p('Journal folder', 'Folder jurnal'), span: 5, accent: true, blocks: [
        { tag: p('6 CSV files', '6 berkas CSV'), icon: 'file', title: p('One table per file', 'Satu tabel per berkas'), lines: [p('workspace.csv: next IDs', 'workspace.csv: ID berikutnya'), 'pages.csv · blocks.csv', 'links.csv', 'tags.csv · page_tags.csv'], note: p('SAVE; writes plain CSV, SAVE_ENCRYPTED; writes .enc', 'SAVE; menulis CSV biasa, SAVE_ENCRYPTED; menulis .enc') },
      ] },
    ],
    footer: p('Each feature uses the data structure that fits it, all built from scratch', 'Setiap fitur memakai struktur data yang sesuai, semuanya dibuat dari nol'),
  },

  'eigentsar-ini-muka-siapa': {
    subtitle: 'React · TypeScript · Vite · FastAPI · NumPy · Docker · Nginx · Azure',
    top: [
      { id: 'web', name: p('Web app', 'Aplikasi web'), span: 3, next: 'solid', blocks: [
        { tag: 'src/frontend', icon: 'react', title: 'React + Vite', sub: 'TypeScript', lines: [p('Photo upload or camera', 'Unggah foto atau kamera'), p('Subject gallery', 'Galeri subjek'), p('Add new faces', 'Tambah wajah baru'), '/eigenfaces · /teori'] },
      ] },
      { id: 'api', name: 'API · FastAPI', span: 4, accent: true, next: 'solid', blocks: [
        { tag: 'main.py', icon: 'python', title: 'Endpoint', lines: [p('Recognise a face', 'Kenali wajah'), p('/api/subjects: registered faces', '/api/subjects: wajah terdaftar'), p('/api/dataset/images: new photos', '/api/dataset/images: foto baru'), p('/api/model/status: training progress', '/api/model/status: status pelatihan')] },
        { tag: p('File check', 'Pemeriksaan berkas'), title: p('Rejected', 'Ditolak'), sub: p('Not an image, or over 5 MB', 'Bukan gambar, atau lebih dari 5 MB'), warn: true },
      ] },
      { id: 'math', name: p('Linear algebra · linalg/', 'Aljabar linier · linalg/'), span: 5, accent: true, twoColumns: true, blocks: [
        { tag: 'preprocessing.py', title: '64 × 80 px', sub: p('Grayscale, 0–1, flattened', 'Grayscale, 0–1, menjadi vektor') },
        { tag: 'pca.py', icon: 'math', title: 'PCA', sub: p('Mean face, then centring', 'Wajah rata-rata, lalu pemusatan') },
        { tag: 'svd.py', title: 'SVD', sub: p('Through the Gram matrix', 'Lewat matriks Gram') },
        { tag: 'eigen.py', title: 'Jacobi', sub: p('Our own eigenvalue solver', 'Pencari nilai eigen buatan sendiri') },
      ], foot: p('k = 80 eigenfaces by default', 'Bawaan: k = 80 eigenfaces') },
    ],
    links: [{ from: 'api', to: 'flow', label: p('one query photo', 'satu foto kueri'), dashed: true, toAt: 0.65 }, { from: 'math', to: 'data', label: 'model.npz' }],
    bottom: [
      { id: 'flow', name: p('Recognising a face', 'Mengenali wajah'), span: 7, blocks: [
        { tag: p('Query', 'Kueri'), steps: [
          { title: p('1. Prepare', '1. Siapkan'), main: p('Photo → vector', 'Foto → vektor'), sub: p('5,120 numbers', '5.120 angka') },
          { title: p('2. Centre', '2. Pusatkan'), main: p('Minus mean face', 'Kurangi wajah rata-rata') },
          { title: p('3. Project', '3. Proyeksikan'), main: p('Into face space', 'Ke ruang wajah'), sub: p('80 numbers', '80 angka') },
          { title: p('4. Compare', '4. Bandingkan'), main: p('Smallest distance', 'Jarak terkecil'), sub: 'Euclidean' },
        ] },
        { tag: p('Learning a new face', 'Mempelajari wajah baru'), points: [
          { title: p('Photo saved to data/added', 'Foto disimpan ke data/added'), text: p('The model retrains in the background without a restart', 'Model dilatih ulang di latar belakang tanpa memulai ulang server') },
        ] },
      ] },
      { id: 'data', name: p('Data and deployment', 'Data dan deployment'), span: 5, accent: true, twoColumns: true, blocks: [
        { tag: 'data/', icon: 'disk', title: p('Faces and model', 'Wajah dan model'), lines: ['train/ · validation/', 'added/ · cache/'], note: 'Georgia Tech Face Database' },
        { tag: 'Docker Compose', icon: 'docker', title: 'Azure VM', lines: [p('Nginx serves the web app', 'Nginx menyajikan aplikasi web'), p('Caddy provides HTTPS', 'Caddy menyediakan HTTPS'), 'DuckDNS'] },
      ] },
    ],
    footer: p('A face becomes a point in space; the closest registered point is the answer', 'Wajah menjadi titik di ruang; titik terdaftar yang terdekat adalah jawabannya'),
  },

  group: {
    subtitle: 'Next.js 16 · Supabase · WhatsApp Cloud API · AI SDK 7 · Gemini · ONNX · Vercel',
    top: [
      { id: 'channels', name: p('Channels', 'Kanal'), span: 3, next: 'solid', blocks: [
        { tag: 'Website', icon: 'browser', title: p('Catalogue and dashboards', 'Katalog dan dashboard'), sub: p('Buyer, supplier, admin', 'Pembeli, grosir, admin') },
        { tag: 'WhatsApp', icon: 'phone', title: 'Cloud API', sub: p('Webhook with a checked signature', 'Webhook dengan signature terverifikasi') },
        { tag: '/simulator', title: p('WhatsApp simulator', 'Simulator WhatsApp'), sub: p('Same engine, no phone needed', 'Engine sama, tanpa ponsel') },
      ] },
      { id: 'app', name: 'Next.js · Vercel', span: 4, accent: true, next: 'solid', blocks: [
        { tag: 'proxy.ts', icon: 'lock', title: p('Session and role', 'Sesi dan peran'), sub: p('Each role has its own dashboard', 'Setiap peran punya dashboard sendiri') },
        { tag: 'app/', title: p('Pages, Server Actions, API', 'Halaman, Server Actions, API'), sub: p('Orders, batches, payments', 'Pesanan, batch, pembayaran') },
        { tag: 'lib/trust', icon: 'chart', title: p('Price and supplier checks', 'Cek harga dan supplier'), sub: p('Compared with official market prices', 'Dibanding harga pasar resmi') },
      ] },
      { id: 'agent', name: p('Chat agent · lib/agent', 'Agen chat · lib/agent'), span: 5, accent: true, blocks: [
        { tag: p('Three layers', 'Tiga lapis'), points: [
          { title: p('Fixed commands', 'Perintah baku'), text: p('MULAI, PESANAN, UBAH, BATAL: no AI', 'MULAI, PESANAN, UBAH, BATAL: tanpa AI') },
          { title: p('Local intent classifier', 'Classifier intent lokal'), text: p('IndoBERT-lite in ONNX; finishes 73.8% of test messages', 'IndoBERT-lite dalam ONNX; menyelesaikan 73,8% pesan uji') },
          { title: p('Gemini with read-only tools', 'Gemini dengan tools baca-saja'), text: p('Only for messages the classifier is unsure about', 'Hanya untuk pesan yang meragukan bagi classifier') },
        ] },
        { tag: p('Guardrail', 'Pengaman'), title: p('AI cannot change data', 'AI tidak bisa mengubah data'), sub: p('Every change needs a confirmation button', 'Setiap perubahan butuh tombol konfirmasi'), warn: true },
      ] },
    ],
    links: [{ from: 'app', to: 'flow', label: p('group order', 'patungan'), dashed: true, toAt: 0.65 }, { from: 'agent', to: 'data', label: p('orders + traces', 'pesanan + jejak agen') }],
    bottom: [
      { id: 'flow', name: p('Life of a batch', 'Perjalanan satu batch'), span: 7, blocks: [
        { tag: p('From opening to handover', 'Dari dibuka sampai diserahkan'), steps: [
          { title: p('1. Open', '1. Buka'), main: p('Tiers + minimum', 'Tier + minimum'), sub: p('by the supplier', 'oleh grosir') },
          { title: p('2. Join', '2. Ikut'), main: p('Orders add up', 'Pesanan terkumpul'), sub: p('price drops by tier', 'harga turun per tier') },
          { title: p('3. Close', '3. Tutup'), main: p('Price is fixed', 'Harga dibekukan'), sub: p('at the deadline', 'setelah deadline') },
          { title: p('4. Pay', '4. Bayar'), main: p('Then handover', 'Lalu diserahkan'), sub: p('recorded by admin', 'dicatat admin') },
        ] },
        { tag: p('Below the minimum', 'Di bawah minimum'), title: p('Batch fails, nobody pays', 'Batch gagal, tidak ada tagihan'), warn: true },
      ] },
      { id: 'data', name: p('Data', 'Data'), span: 5, accent: true, twoColumns: true, blocks: [
        { tag: 'Supabase', icon: 'database', title: 'PostgreSQL', sub: 'Auth · Storage · RLS', lines: [p('Batches, tiers, orders', 'Batch, tier, pesanan'), 'agent_traces'], note: p('Quota and price computed in SQL', 'Kuota dan harga dihitung di SQL') },
        { tag: 'ai/harga', icon: 'python', title: p('Market prices', 'Harga pasar'), sub: 'pandas · LightGBM', lines: [p('PIHPS data for Bandung', 'Data PIHPS Kota Bandung')], note: 'prediksi.json' },
      ] },
    ],
    footer: p('Website, WhatsApp, and simulator orders all land in the same batch', 'Pesanan dari website, WhatsApp, dan simulator masuk ke batch yang sama'),
  },
}
