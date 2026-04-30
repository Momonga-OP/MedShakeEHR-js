const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

// Determine DB path: use DB_PATH env var, or fallback to app directory
let dbPath;
if (process.env.DB_PATH) {
  dbPath = process.env.DB_PATH;
} else {
  // Default: store next to the executable / project root
  dbPath = path.join(__dirname, '..', 'drkhalid.db');
}

const db = new Database(dbPath, { verbose: console.log });

function initDB() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');
  db.exec(schema);

  // Check if default patients exist, if not seed it.
  const stmt = db.prepare('SELECT COUNT(*) as count FROM patients');
  const result = stmt.get();
  if (result.count === 0) {
    seedDatabase();
  }
}

function seedDatabase() {
  console.log("Seeding initial mock data...");
  const insertPatient = db.prepare(`
    INSERT INTO patients (firstname, lastname, birthdate, gender, phone, email, cin, address, mutuelle, blood_type, allergies, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const mockPatients = [
    { firstname: 'Ahmed', lastname: 'Benali', birthdate: '1985-04-12', gender: 'Homme', phone: '06 12 34 56 78', email: 'ahmed.benali@email.com', cin: 'AB123456', address: '123 Rue de la Liberté, Casablanca', mutuelle: 'CNOPS', blood_type: 'O+', allergies: 'Pénicilline', notes: 'Patient régulier, hypertension.' },
    { firstname: 'Fatima', lastname: 'Zahra', birthdate: '1990-08-25', gender: 'Femme', phone: '06 98 76 54 32', email: 'fatima.zahra@email.com', cin: 'CD987654', address: '45 Avenue Hassan II, Rabat', mutuelle: 'CNSS', blood_type: 'A+', allergies: 'Aucune', notes: 'Suivi grossesse.' }
  ];

  for (const p of mockPatients) {
    insertPatient.run(p.firstname, p.lastname, p.birthdate, p.gender, p.phone, p.email, p.cin, p.address, p.mutuelle, p.blood_type, p.allergies, p.notes);
  }
}

module.exports = {
  db,
  initDB
};
