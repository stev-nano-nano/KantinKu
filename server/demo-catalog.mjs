// IDs are stable across installations. New photos use the same key as the menu or stall.
const meal = 'Makanan Berat'
const snack = 'Makanan Ringan'
const drink = 'Minuman'
const breakfast = 'Sarapan'
const combo = 'Paket Hemat'

function dish(id, name, category, price, stock, description, imagePath = id) {
  return { id, name, category, price, stock, description, imagePath }
}

export const demoStalls = [
  {
    id: 'dapur-sejahtera', name: 'Kantin Sejahtera', location: 'Area kantin · Stan 03',
    description: 'Nasi dan mi hangat untuk makan siang kampus.', hours: '08.00–16.00 WIB',
    seller: { id: 'stan-03', name: 'Penjual Sejahtera', email: 'penjual@kantinku.test', key: 'SEJAHTERA' },
    menu: [
      dish('ayam-geprek', 'Nasi Ayam Geprek', meal, 18000, 15, 'Ayam krispi, sambal bawang, nasi dan lalapan.', 'geprek'),
      dish('mie-ayam', 'Mie Ayam Jamur', meal, 15000, 8, 'Mi dengan tumis ayam kecap, jamur, dan sawi.', 'mie'),
      dish('nasi-goreng', 'Nasi Goreng Telur', meal, 15000, 16, 'Nasi goreng kecap dengan telur mata sapi, timun, dan kerupuk.'),
      dish('mi-goreng-ayam', 'Mi Goreng Ayam', meal, 14000, 4, 'Mi kuning tumis dengan ayam, kol, dan daun bawang.'),
      dish('nasi-ayam-kecap', 'Nasi Ayam Kecap', meal, 17000, 11, 'Potongan ayam berbumbu kecap manis dengan nasi dan timun.'),
      dish('nasi-dadar', 'Nasi Telur Dadar', meal, 10000, 0, 'Telur dadar daun bawang, nasi putih, timun, dan sambal.'),
      dish('nasi-tahu-tempe', 'Nasi Tahu Tempe', combo, 10000, 14, 'Nasi, tahu dan tempe goreng, kol segar, dan sambal.'),
      dish('soto-ayam', 'Soto Ayam Kuning', meal, 14000, 5, 'Kuah kunyit dengan ayam suwir, soun, dan telur rebus.'),
      dish('paket-krispi', 'Paket Ayam Krispi dan Es Teh', combo, 21000, 9, 'Ayam goreng tepung, nasi putih, sambal, dan es teh.'),
      dish('bubur-ayam', 'Bubur Ayam Kampus', breakfast, 11000, 7, 'Bubur nasi hangat dengan ayam suwir, bawang goreng, dan kerupuk.')
    ]
  },
  {
    id: 'kedai-segar', name: 'Kedai Segar', location: 'Area kantin · Stan 01',
    description: 'Teh dan minuman dingin untuk jeda kuliah.', hours: '08.00–16.00 WIB',
    seller: { id: 'penjual-minum', name: 'Penjual Segar', email: 'minuman@kantinku.test', key: 'SEGAR' },
    menu: [
      dish('es-teh', 'Es Teh Manis Jumbo', drink, 5000, 30, 'Teh melati manis dengan es batu.', 'teh'),
      dish('teh-tawar', 'Es Teh Tawar', drink, 4000, 0, 'Teh melati dingin tanpa gula.'),
      dish('es-jeruk', 'Es Jeruk Peras', drink, 7000, 18, 'Jeruk peras segar dengan potongan jeruk dan es batu.'),
      dish('jus-alpukat', 'Jus Alpukat Cokelat', drink, 12000, 3, 'Alpukat kental dengan sentuhan sirup cokelat.'),
      dish('jus-jambu', 'Jus Jambu Merah', drink, 9000, 12, 'Jambu merah diblender dan disaring hingga lembut.'),
      dish('jus-mangga', 'Jus Mangga', drink, 11000, 4, 'Mangga matang diblender dengan es dan potongan buah.'),
      dish('teh-lemon', 'Es Teh Lemon', drink, 8000, 20, 'Seduhan teh dingin dengan irisan lemon segar.'),
      dish('kopi-susu', 'Es Kopi Susu', drink, 12000, 16, 'Kopi pekat dengan susu segar dan es batu.'),
      dish('es-cendol', 'Es Cendol Gula Aren', drink, 9000, 8, 'Cendol pandan dengan santan dan gula aren cair.'),
      dish('susu-stroberi', 'Es Susu Stroberi', drink, 11000, 10, 'Susu dingin berpadu dengan stroberi segar.')
    ]
  },
  {
    id: 'dapur-pagi', name: 'Dapur Pagi', location: 'Area kantin · Stan 02',
    description: 'Sarapan rumahan, bubur manis, dan roti panggang sejak pagi.', hours: '06.30–13.00 WIB',
    seller: { id: 'penjual-pagi', name: 'Penjual Dapur Pagi', email: 'pagi@kantinku.test', key: 'PAGI' },
    menu: [
      dish('nasi-kuning', 'Nasi Kuning Komplet', breakfast, 13000, 12, 'Nasi kunyit dengan telur iris, kering tempe, dan timun.'),
      dish('nasi-uduk', 'Nasi Uduk Betawi', breakfast, 12000, 3, 'Nasi gurih bersantan dengan telur, kacang, dan sambal.'),
      dish('lontong-sayur', 'Lontong Sayur Telur', breakfast, 14000, 10, 'Potongan lontong dalam kuah sayur santan dengan telur rebus.'),
      dish('bubur-kacang', 'Bubur Kacang Hijau', breakfast, 7000, 9, 'Kacang hijau dimasak dengan gula merah dan santan.'),
      dish('ketan-hitam', 'Bubur Ketan Hitam', breakfast, 8000, 0, 'Ketan hitam lembut dengan siraman santan gurih.'),
      dish('roti-cokelat', 'Roti Bakar Cokelat Keju', breakfast, 10000, 13, 'Roti bakar berisi cokelat dan keju parut.'),
      dish('telur-ceplok', 'Telur Ceplok Duo', breakfast, 7000, 6, 'Dua telur mata sapi dengan sedikit garam.'),
      dish('telur-rebus', 'Telur Rebus Kecap', breakfast, 5000, 4, 'Telur rebus belah dengan kecap dan merica.'),
      dish('bihun-goreng', 'Bihun Goreng Sayur', breakfast, 10000, 11, 'Bihun kecap dengan irisan wortel, kol, dan telur.'),
      dish('kopi-hitam', 'Kopi Hitam Hangat', drink, 5000, 20, 'Kopi hitam seduh tanpa susu, disajikan hangat.')
    ]
  },
  {
    id: 'pojok-jajan', name: 'Pojok Jajan', location: 'Area kantin · Stan 04',
    description: 'Gorengan, kudapan manis, dan jajanan kukus untuk teman belajar.', hours: '08.00–17.00 WIB',
    seller: { id: 'penjual-jajan', name: 'Penjual Pojok Jajan', email: 'jajan@kantinku.test', key: 'JAJAN' },
    menu: [
      dish('risol-sayur', 'Risol Ragout Sayur', snack, 6000, 20, 'Risol berlapis tepung roti dengan isian ragout sayuran.'),
      dish('pastel-goreng', 'Pastel Goreng', snack, 4000, 15, 'Pastel renyah berisi tumis sayuran dengan cabai rawit.'),
      dish('cireng', 'Cireng Bumbu Rujak', snack, 8000, 4, 'Cireng garing dengan cocolan gula merah dan cabai.'),
      dish('tahu-isi', 'Tahu Isi Sayuran', snack, 4000, 13, 'Tahu goreng tepung berisi sayuran iris.'),
      dish('bakwan', 'Bakwan Sayur', snack, 3000, 24, 'Bakwan wortel dan kol dengan daun bawang.'),
      dish('pisang-keju', 'Pisang Goreng Cokelat Keju', snack, 10000, 8, 'Pisang goreng dengan saus cokelat dan keju parut.'),
      dish('dimsum', 'Dimsum Ayam', snack, 12000, 2, 'Pangsit kukus berisi ayam cincang dengan taburan wortel.'),
      dish('bola-ubi', 'Bola Ubi Ungu', snack, 8000, 0, 'Kudapan ubi ungu dengan kulit renyah dan bagian dalam lembut.'),
      dish('kentang-goreng', 'Kentang Goreng', snack, 10000, 10, 'Kentang goreng potong panjang dengan saus sambal.'),
      dish('siomay', 'Siomay Bumbu Kacang', snack, 13000, 7, 'Siomay ikan, kentang, dan telur dengan saus kacang.')
    ]
  },
  {
    id: 'mangkuk-hangat', name: 'Mangkuk Hangat', location: 'Area kantin · Stan 05',
    description: 'Bakso, aneka mi, dan sup berkuah hangat yang dimasak saat dipesan.', hours: '09.00–16.30 WIB',
    seller: { id: 'penjual-mangkuk', name: 'Penjual Mangkuk Hangat', email: 'mangkuk@kantinku.test', key: 'MANGKUK' },
    menu: [
      dish('bakso-sapi', 'Bakso Sapi Bihun', meal, 15000, 18, 'Bakso sapi, bihun, dan sawi dalam kuah kaldu bening.'),
      dish('pangsit-kuah', 'Pangsit Kuah Ayam', meal, 13000, 9, 'Pangsit isi ayam dalam kaldu dengan irisan daun bawang.'),
      dish('rawon', 'Rawon Daging', meal, 22000, 3, 'Potongan daging sapi dalam kuah kluwek dengan taoge pendek.'),
      dish('sop-iga', 'Sop Iga Sapi', meal, 28000, 0, 'Iga sapi dengan wortel dan kentang dalam kaldu bening.'),
      dish('mi-jawa', 'Mi Goreng Jawa', meal, 16000, 12, 'Mi goreng dengan udang, kol, dan irisan tomat.'),
      dish('mi-kuah', 'Mi Kuah Telur', meal, 12000, 17, 'Mi kuning berkuah dengan telur, sawi, dan tomat.'),
      dish('bihun-kuah', 'Bihun Kuah Ayam', meal, 14000, 5, 'Bihun kuah dengan ayam suwir dan sayuran hijau.'),
      dish('seblak', 'Seblak Sosis', meal, 14000, 14, 'Kerupuk lembut, sosis, telur, dan sayur dalam kuah pedas kencur.'),
      dish('gado-gado', 'Gado-Gado Telur', meal, 15000, 8, 'Sayur rebus, tahu, dan telur dengan saus kacang dan kerupuk.'),
      dish('pangsit-goreng', 'Pangsit Goreng', snack, 6000, 16, 'Pangsit renyah disajikan dengan saus cabai.')
    ]
  },
  {
    id: 'bekal-hemat', name: 'Bekal Hemat', location: 'Area kantin · Stan 06',
    description: 'Paket nasi dan lauk lengkap untuk makan siang di sela perkuliahan.', hours: '09.00–17.00 WIB',
    seller: { id: 'penjual-hemat', name: 'Penjual Bekal Hemat', email: 'hemat@kantinku.test', key: 'HEMAT' },
    menu: [
      dish('paket-ayam-goreng', 'Paket Ayam Goreng', combo, 20000, 15, 'Nasi putih, ayam goreng, sambal, lalapan, dan es teh.'),
      dish('paket-ayam-bakar', 'Paket Ayam Bakar', combo, 22000, 4, 'Ayam bakar kecap dengan nasi, timun, dan es teh.'),
      dish('paket-dadar', 'Paket Dadar Tempe', combo, 12000, 18, 'Nasi, telur dadar, tempe goreng, dan sambal.'),
      dish('paket-sate', 'Paket Sate Ayam', combo, 19000, 8, 'Sate ayam dengan bumbu kacang, bawang merah, dan nasi.'),
      dish('paket-balado', 'Paket Telur Balado', combo, 12000, 13, 'Nasi, telur balado, dan tumis kacang panjang.'),
      dish('paket-udang', 'Paket Udang Krispi', combo, 23000, 0, 'Nasi dan udang goreng tepung dengan timun dan mayones.'),
      dish('paket-lele', 'Paket Pecel Lele', combo, 17000, 11, 'Lele goreng, nasi putih, lalapan, dan sambal.'),
      dish('paket-katsu', 'Paket Chicken Katsu', combo, 18000, 10, 'Nasi, potongan ayam katsu, kol iris, dan saus katsu.'),
      dish('paket-teriyaki', 'Paket Sapi Teriyaki', combo, 24000, 2, 'Irisan sapi teriyaki dan bawang bombai di atas nasi putih.'),
      dish('paket-bayam', 'Paket Sayur Bayam', combo, 11000, 12, 'Nasi, tahu, dan tempe dengan semangkuk sayur bening bayam.')
    ]
  }
]

export const demoAccounts = [
  { id: 'mahasiswa-demo', role: 'student', name: 'Mahasiswa Demo', email: 'mahasiswa@kantinku.test', key: 'STUDENT' },
  ...demoStalls.map(({ seller }) => ({ ...seller, role: 'seller' })),
  { id: 'admin-demo', role: 'admin', name: 'Administrator Demo', email: 'admin@kantinku.test', key: 'ADMIN' }
]

export const demoImages = new Set(demoStalls.flatMap(stall => [stall.id, ...stall.menu.map(item => item.imagePath)]))
