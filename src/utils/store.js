// Dr.Khalid.MED - localStorage Store
// Persistence layer — all data lives in the browser

import { defaultPatients, defaultAppointments, doctorUser, assistantUser } from '../data/mock-data.js';
import { ROLES, DEFAULT_PERMISSIONS } from './permissions.js';

const API_HOST = window.location.hostname || 'localhost';
const API_BASE = `http://${API_HOST}:3000/api`;

const KEYS = {
  PATIENTS: 'drkhalid_patients',
  APPOINTMENTS: 'drkhalid_appointments',
  AUTH: 'drkhalid_auth',
  THEME: 'drkhalid_theme',
  PERMISSIONS: 'drkhalid_assistant_permissions',
  CHAT: 'drkhalid_chat_history',
};

function init() {
  if (!localStorage.getItem(KEYS.PATIENTS)) {
    localStorage.setItem(KEYS.PATIENTS, JSON.stringify(defaultPatients));
  }
  if (!localStorage.getItem(KEYS.APPOINTMENTS)) {
    localStorage.setItem(KEYS.APPOINTMENTS, JSON.stringify(defaultAppointments));
  }
  if (!localStorage.getItem(KEYS.PERMISSIONS)) {
    localStorage.setItem(KEYS.PERMISSIONS, JSON.stringify(DEFAULT_PERMISSIONS[ROLES.ASSISTANTE]));
  }
  if (!localStorage.getItem(KEYS.CHAT)) {
    localStorage.setItem(KEYS.CHAT, JSON.stringify([]));
  }
}

// --- Auth Credentials (local only) ---
const USERS = [
  { username: 'Drkhalid', password: 'eniripsa', role: 'docteur', prenom: 'Khalid', nom: 'Dr.', email: 'dr.khalid@cabinet.ma', specialite: 'Médecine Générale', rpps: '10000000001' },
  { username: 'helper1', password: 'helper1', role: 'assistante', prenom: 'Fatima', nom: 'Alaoui', email: 'f.alaoui@cabinet.ma', specialite: 'Secrétaire médicale', rpps: '' },
  { username: 'latif', password: 'superpower', role: 'admin', prenom: 'Latif', nom: 'Admin', email: 'admin@cabinet.ma', specialite: 'Administrateur système', rpps: '' },
];

// --- Auth ---
export function loginWithCredentials(username, password) {
  const user = USERS.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
  if (!user) return { success: false, error: 'Identifiant ou mot de passe incorrect' };
  const authData = { id: USERS.indexOf(user) + 1, prenom: user.prenom, nom: user.nom, role: user.role, email: user.email, specialite: user.specialite, rpps: user.rpps, loggedIn: true };
  localStorage.setItem(KEYS.AUTH, JSON.stringify(authData));
  return { success: true, user: authData };
}

export function loginAsDoctor() {
  return loginWithCredentials('Drkhalid', 'eniripsa');
}

export function loginAsAssistant() {
  return loginWithCredentials('helper1', 'helper1');
}

export function logout() {
  localStorage.removeItem(KEYS.AUTH);
}

export function getAuth() {
  const auth = localStorage.getItem(KEYS.AUTH);
  return auth ? JSON.parse(auth) : null;
}

export function isLoggedIn() {
  const auth = getAuth();
  return auth && auth.loggedIn;
}

export function getUserRole() {
  const auth = getAuth();
  return auth ? auth.role : null;
}

export function isDoctor() {
  const role = getUserRole();
  return role === ROLES.DOCTEUR || role === 'admin';
}

export function isAssistant() {
  return getUserRole() === ROLES.ASSISTANTE;
}

export function isAdmin() {
  return getUserRole() === 'admin';
}

// --- Permissions ---
export function getAssistantPermissions() {
  init();
  return JSON.parse(localStorage.getItem(KEYS.PERMISSIONS) || '[]');
}

export function updateAssistantPermissions(permissions) {
  localStorage.setItem(KEYS.PERMISSIONS, JSON.stringify(permissions));
}

export function canAccess(permissionKey) {
  if (isDoctor()) return true;
  const perms = getAssistantPermissions();
  return perms.includes(permissionKey);
}

export function canEdit(feature) {
  return canAccess(feature);
}

// --- Settings ---
export function getSettings() {
  return JSON.parse(localStorage.getItem('drkhalid_settings') || '{}');
}
export function updateSettings(s) {
  localStorage.setItem('drkhalid_settings', JSON.stringify(s));
}

// --- Chat History ---
export async function getChatHistory() {
  const res = await fetch(`${API_BASE}/chat`);
  return await res.json();
}

export async function addChatMessage(sender, text) {
  const res = await fetch(`${API_BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sender, text })
  });
  return await res.json();
}

export async function clearChatHistory() {
  await fetch(`${API_BASE}/chat`, { method: 'DELETE' });
}

let memoryPatients = [];

export async function fetchPatients() {
  try {
    const res = await fetch(`${API_BASE}/patients`);
    memoryPatients = await res.json();
  } catch(e) {
    console.error('Failed to fetch patients', e);
  }
}

// Read is synchronous (returns from memory)
export function getPatients() {
  return memoryPatients;
}

export function getPatient(id) {
  return memoryPatients.find(p => p.id === parseInt(id));
}

// Writes are asynchronous (saves to API, updates memory)
export async function addPatient(patient) {
  try {
    const res = await fetch(`${API_BASE}/patients`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patient)
    });
    const saved = await res.json();
    memoryPatients.unshift(saved); // Add to top
    return saved;
  } catch (e) {
    console.error(e);
    return null;
  }
}

export async function updatePatient(id, updates) {
  try {
    const res = await fetch(`${API_BASE}/patients/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    const saved = await res.json();
    const idx = memoryPatients.findIndex(p => p.id === parseInt(id));
    if (idx !== -1) memoryPatients[idx] = saved;
    return saved;
  } catch(e) {
    console.error(e);
    return null;
  }
}

export async function deletePatient(id) {
  try {
    await fetch(`${API_BASE}/patients/${id}`, { method: 'DELETE' });
    memoryPatients = memoryPatients.filter(p => p.id !== parseInt(id));
  } catch(e) { console.error(e); }
}

export async function addConsultation(patientId, consultation) {
  try {
    const res = await fetch(`${API_BASE}/consultations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ patient_id: parseInt(patientId), ...consultation })
    });
    const saved = await res.json();
    // Refresh memory cache
    await fetchPatients();
    return saved;
  } catch(e) { console.error('addConsultation error', e); return null; }
}

// --- Payments ---
let memoryPayments = [];

export async function fetchPayments() {
  try {
    const res = await fetch(`${API_BASE}/payments`);
    memoryPayments = await res.json();
  } catch(e) { console.error('Failed to fetch payments', e); }
}

export function getPayments() {
  return memoryPayments;
}

export async function addPayment(payment) {
  try {
    const res = await fetch(`${API_BASE}/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payment)
    });
    const saved = await res.json();
    memoryPayments.unshift(saved);
    return saved;
  } catch(e) { console.error('addPayment error', e); return null; }
}

export function searchPatients(query) {
  if (!query || query.trim() === '') return memoryPatients;
  const q = query.toLowerCase().trim();
  return memoryPatients.filter(p =>
    p.firstname.toLowerCase().includes(q) ||
    p.lastname.toLowerCase().includes(q) ||
    (p.birthname && p.birthname.toLowerCase().includes(q)) ||
    (p.city && p.city.toLowerCase().includes(q)) ||
    (p.birthdate && p.birthdate.includes(q))
  );
}

let memoryAppointments = [];

export async function fetchAppointments() {
  try {
    const res = await fetch(`${API_BASE}/appointments`);
    memoryAppointments = await res.json();
  } catch(e) { console.error('Failed to fetch appointments', e); }
}

export function getAppointments() {
  return memoryAppointments;
}

export function getAppointmentsByDate(date) {
  return memoryAppointments.filter(a => a.date === date);
}

export async function addAppointment(appointment) {
  try {
    const res = await fetch(`${API_BASE}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(appointment)
    });
    const saved = await res.json();
    memoryAppointments.push(saved);
    return saved;
  } catch(e) { console.error(e); return null; }
}

export async function deleteAppointment(id) {
  try {
    await fetch(`${API_BASE}/appointments/${id}`, { method: 'DELETE' });
    memoryAppointments = memoryAppointments.filter(a => a.id !== parseInt(id));
  } catch(e) { console.error(e); }
}

// --- Theme ---
export function getTheme() {
  return localStorage.getItem(KEYS.THEME) || 'light';
}

export function setTheme(theme) {
  localStorage.setItem(KEYS.THEME, theme);
  document.documentElement.setAttribute('data-theme', theme);
}

export function toggleTheme() {
  const current = getTheme();
  const next = current === 'light' ? 'dark' : 'light';
  setTheme(next);
  return next;
}
