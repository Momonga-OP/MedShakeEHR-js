CREATE TABLE IF NOT EXISTS patients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  firstname TEXT NOT NULL,
  lastname TEXT NOT NULL,
  birthdate TEXT,
  gender TEXT,
  phone TEXT,
  email TEXT,
  cin TEXT,
  address TEXT,
  mutuelle TEXT,
  blood_type TEXT,
  allergies TEXT,
  notes TEXT,
  poids REAL,
  taille REAL,
  tension TEXT,
  ald TEXT,
  atcd TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS appointments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER REFERENCES patients(id),
  date TEXT NOT NULL,
  time TEXT,
  duration INTEGER DEFAULT 30,
  type TEXT,
  motif TEXT,
  status TEXT DEFAULT 'scheduled',
  color TEXT DEFAULT '#0ea5e9',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS consultations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER REFERENCES patients(id),
  date TEXT NOT NULL,
  titre TEXT,
  contenu TEXT,
  type TEXT DEFAULT 'Consultation',
  status TEXT DEFAULT 'brouillon',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  patient_id INTEGER REFERENCES patients(id),
  patient_name TEXT,
  date TEXT NOT NULL,
  acte TEXT,
  code TEXT,
  base REAL DEFAULT 0,
  depassement REAL DEFAULT 0,
  total REAL,
  mode TEXT,
  status TEXT DEFAULT 'Payé',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sender TEXT NOT NULL,
  text TEXT NOT NULL,
  timestamp TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT
);
