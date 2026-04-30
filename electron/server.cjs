const express = require('express');
const cors = require('cors');
const { db } = require('./database.cjs');

const app = express();
app.use(cors());
app.use(express.json());

// --- AUTO-MIGRATE: Add columns that may be missing from older DB ---
const migrations = [
  "ALTER TABLE patients ADD COLUMN poids REAL",
  "ALTER TABLE patients ADD COLUMN taille REAL",
  "ALTER TABLE patients ADD COLUMN tension TEXT",
  "ALTER TABLE patients ADD COLUMN ald TEXT",
  "ALTER TABLE patients ADD COLUMN atcd TEXT",
  "ALTER TABLE consultations ADD COLUMN type TEXT DEFAULT 'Consultation'",
  "ALTER TABLE payments ADD COLUMN patient_name TEXT",
  "ALTER TABLE payments ADD COLUMN code TEXT",
  "ALTER TABLE payments ADD COLUMN base REAL DEFAULT 0",
  "ALTER TABLE payments ADD COLUMN depassement REAL DEFAULT 0",
];
for (const sql of migrations) {
  try { db.exec(sql); } catch(e) { /* column already exists */ }
}

// --- PATIENTS API ---

function mapPatient(row) {
  // Parse allergies: could be JSON array or comma string
  let allergies = [];
  if (row.allergies) {
    try { allergies = JSON.parse(row.allergies); } catch(e) {
      allergies = row.allergies.split(',').map(s => s.trim()).filter(Boolean);
    }
  }
  // Parse atcd
  let atcd = [];
  if (row.atcd) {
    try { atcd = JSON.parse(row.atcd); } catch(e) {
      atcd = row.atcd.split(',').map(s => s.trim()).filter(Boolean);
    }
  }

  return {
    id: row.id,
    firstname: row.firstname || '',
    lastname: row.lastname || '',
    birthname: '',
    birthdate: row.birthdate || '1990-01-01',
    administrativeGenderCode: row.gender === 'Femme' || row.gender === 'F' ? 'F' : 'M',
    cin: row.cin || '',
    profession: '',
    personalEmail: row.email || '',
    homePhone: '',
    mobilePhone: row.phone || '',
    streetNumber: '',
    street: row.address || '',
    postalCodePerso: '',
    city: '',
    mutuelle: row.mutuelle || '',
    numAdherent: '',
    groupeSanguin: row.blood_type || '',
    notes: row.notes || '',
    allergies: allergies,
    atcd: atcd,
    poids: row.poids || null,
    taille: row.taille || null,
    tension: row.tension || '',
    ald: row.ald || '',
    consultations: [],
    reglements: [],
    createdAt: row.created_at || new Date().toISOString().split('T')[0]
  };
}

// Enrich patient with consultations from the consultations table
function enrichPatient(mapped, patientId) {
  try {
    const consultations = db.prepare('SELECT * FROM consultations WHERE patient_id = ? ORDER BY date DESC').all(patientId);
    mapped.consultations = consultations.map(c => ({
      id: c.id,
      date: c.date,
      titre: c.titre || '',
      contenu: c.contenu || '',
      type: c.type || 'Consultation',
      status: c.status || 'brouillon',
    }));
  } catch(e) { mapped.consultations = []; }
  try {
    const payments = db.prepare('SELECT * FROM payments WHERE patient_id = ? ORDER BY date DESC').all(patientId);
    mapped.reglements = payments.map(p => ({
      id: p.id,
      date: p.date,
      acte: p.acte || '',
      montant: p.total || 0,
      mode: p.mode || '',
      statut: p.status || 'Payé',
    }));
  } catch(e) { mapped.reglements = []; }
  return mapped;
}

app.get('/api/patients', (req, res) => {
  const stmt = db.prepare('SELECT * FROM patients ORDER BY created_at DESC');
  res.json(stmt.all().map(row => {
    const mapped = mapPatient(row);
    return enrichPatient(mapped, row.id);
  }));
});

app.get('/api/patients/:id', (req, res) => {
  const stmt = db.prepare('SELECT * FROM patients WHERE id = ?');
  const patient = stmt.get(req.params.id);
  if (!patient) return res.status(404).json({ error: 'Not found' });
  const mapped = mapPatient(patient);
  res.json(enrichPatient(mapped, patient.id));
});

app.post('/api/patients', (req, res) => {
  const { firstname, lastname, birthdate, gender, phone, email, cin, address, mutuelle, blood_type, allergies, notes } = req.body;
  const allergiesStr = Array.isArray(allergies) ? JSON.stringify(allergies) : (allergies || '');
  const stmt = db.prepare(`
    INSERT INTO patients (firstname, lastname, birthdate, gender, phone, email, cin, address, mutuelle, blood_type, allergies, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const info = stmt.run(firstname, lastname, birthdate, gender, phone, email, cin, address, mutuelle, blood_type, allergiesStr, notes);
  const newRow = db.prepare('SELECT * FROM patients WHERE id = ?').get(info.lastInsertRowid);
  res.json(enrichPatient(mapPatient(newRow), newRow.id));
});

app.put('/api/patients/:id', (req, res) => {
  try {
    const id = req.params.id;
    const allowedFields = ['firstname', 'lastname', 'birthdate', 'gender', 'phone', 'email', 'cin', 'address', 'mutuelle', 'blood_type', 'allergies', 'notes', 'poids', 'taille', 'tension', 'ald', 'atcd'];
    const updates = [];
    const values = [];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        let val = req.body[field];
        // Serialize arrays to JSON
        if (Array.isArray(val)) val = JSON.stringify(val);
        updates.push(`${field} = ?`);
        values.push(val);
      }
    }
    if (updates.length > 0) {
      values.push(id);
      const stmt = db.prepare(`UPDATE patients SET ${updates.join(', ')} WHERE id = ?`);
      stmt.run(...values);
    }
    const updated = db.prepare('SELECT * FROM patients WHERE id = ?').get(id);
    res.json(updated ? enrichPatient(mapPatient(updated), updated.id) : { id: parseInt(id), ...req.body });
  } catch (err) {
    console.error('PUT /api/patients error:', err.message);
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/patients/:id', (req, res) => {
  db.prepare('DELETE FROM consultations WHERE patient_id = ?').run(req.params.id);
  db.prepare('DELETE FROM payments WHERE patient_id = ?').run(req.params.id);
  db.prepare('DELETE FROM patients WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- CONSULTATIONS API ---

app.get('/api/consultations', (req, res) => {
  const patientId = req.query.patient_id;
  if (patientId) {
    res.json(db.prepare('SELECT * FROM consultations WHERE patient_id = ? ORDER BY date DESC').all(patientId));
  } else {
    res.json(db.prepare('SELECT * FROM consultations ORDER BY date DESC').all());
  }
});

app.post('/api/consultations', (req, res) => {
  const { patient_id, date, titre, contenu, type, status } = req.body;
  const stmt = db.prepare('INSERT INTO consultations (patient_id, date, titre, contenu, type, status) VALUES (?, ?, ?, ?, ?, ?)');
  const info = stmt.run(patient_id, date || new Date().toISOString().split('T')[0], titre, contenu, type || 'Consultation', status || 'finalisee');
  res.json({ id: info.lastInsertRowid, ...req.body });
});

// --- PAYMENTS / FACTURATION API ---

app.get('/api/payments', (req, res) => {
  res.json(db.prepare('SELECT * FROM payments ORDER BY date DESC').all());
});

app.post('/api/payments', (req, res) => {
  const { patient_id, patient_name, date, acte, code, base, depassement, total, mode, status } = req.body;
  const stmt = db.prepare('INSERT INTO payments (patient_id, patient_name, date, acte, code, base, depassement, total, mode, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  const info = stmt.run(patient_id, patient_name, date || new Date().toISOString().split('T')[0], acte, code, base || 0, depassement || 0, total, mode, status || 'Payé');
  res.json({ id: info.lastInsertRowid, ...req.body });
});

// --- APPOINTMENTS API ---

function mapAppointment(row) {
  return {
    id: row.id,
    patientId: row.patient_id,
    patientName: row.patient_name || 'Patient',
    date: row.date,
    heure: row.time || '',
    duree: row.duration || 30,
    type: row.type || 'Consultation',
    motif: row.motif || 'Consultation',
    color: row.color || '#0d9488',
    status: row.status || 'scheduled',
  };
}

app.get('/api/appointments', (req, res) => {
  const stmt = db.prepare(`
    SELECT a.*, COALESCE(p.firstname || ' ' || p.lastname, 'Patient') as patient_name
    FROM appointments a
    LEFT JOIN patients p ON a.patient_id = p.id
    ORDER BY a.date, a.time
  `);
  res.json(stmt.all().map(mapAppointment));
});

app.post('/api/appointments', (req, res) => {
  const { patient_id, date, time, duration, type, motif, color } = req.body;
  const stmt = db.prepare(`
    INSERT INTO appointments (patient_id, date, time, duration, type, motif, color)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const info = stmt.run(patient_id, date, time, duration, type, motif, color);
  const pStmt = db.prepare('SELECT firstname, lastname FROM patients WHERE id = ?');
  const patient = pStmt.get(patient_id);
  const patientName = patient ? `${patient.firstname} ${patient.lastname}` : 'Patient';
  res.json(mapAppointment({ id: info.lastInsertRowid, patient_id, date, time, duration, type, motif, color, patient_name: patientName }));
});

app.delete('/api/appointments/:id', (req, res) => {
  db.prepare('DELETE FROM appointments WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// --- CHAT API ---
app.get('/api/chat', (req, res) => {
  const stmt = db.prepare('SELECT * FROM chat_messages ORDER BY timestamp ASC');
  res.json(stmt.all());
});

app.post('/api/chat', (req, res) => {
  const { sender, text } = req.body;
  const stmt = db.prepare('INSERT INTO chat_messages (sender, text) VALUES (?, ?)');
  const info = stmt.run(sender, text);
  res.json({ id: info.lastInsertRowid, sender, text });
});

app.delete('/api/chat', (req, res) => {
  db.prepare('DELETE FROM chat_messages').run();
  res.json({ success: true });
});

function startServer(port = 3000) {
  return new Promise((resolve) => {
    app.listen(port, '0.0.0.0', () => {
      console.log('Backend API running on http://0.0.0.0:' + port);
      resolve(port);
    });
  });
}

module.exports = { startServer };
