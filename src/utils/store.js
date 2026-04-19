// Dr.Khalid.MED - localStorage Store
// Persistence layer — all data lives in the browser

import { defaultPatients, defaultAppointments, doctorUser, assistantUser } from '../data/mock-data.js';
import { ROLES, DEFAULT_PERMISSIONS } from './permissions.js';

const KEYS = {
  PATIENTS: 'drkhalid_patients',
  APPOINTMENTS: 'drkhalid_appointments',
  AUTH: 'drkhalid_auth',
  THEME: 'drkhalid_theme',
  PERMISSIONS: 'drkhalid_assistant_permissions',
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
}

// --- Auth ---
export function loginAsDoctor() {
  localStorage.setItem(KEYS.AUTH, JSON.stringify({ ...doctorUser, role: ROLES.DOCTEUR, loggedIn: true }));
  return true;
}

export function loginAsAssistant() {
  localStorage.setItem(KEYS.AUTH, JSON.stringify({ ...assistantUser, role: ROLES.ASSISTANTE, loggedIn: true }));
  return true;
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
  return getUserRole() === ROLES.DOCTEUR;
}

export function isAssistant() {
  return getUserRole() === ROLES.ASSISTANTE;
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

// --- Patients ---
export function getPatients() {
  init();
  return JSON.parse(localStorage.getItem(KEYS.PATIENTS) || '[]');
}

export function getPatient(id) {
  const patients = getPatients();
  return patients.find(p => p.id === parseInt(id));
}

export function addPatient(patient) {
  const patients = getPatients();
  patient.id = patients.length > 0 ? Math.max(...patients.map(p => p.id)) + 1 : 1;
  patient.consultations = [];
  patient.allergies = patient.allergies || [];
  patient.atcd = patient.atcd || [];
  patient.createdAt = new Date().toISOString().split('T')[0];
  patients.push(patient);
  localStorage.setItem(KEYS.PATIENTS, JSON.stringify(patients));
  return patient;
}

export function updatePatient(id, updates) {
  const patients = getPatients();
  const idx = patients.findIndex(p => p.id === parseInt(id));
  if (idx !== -1) {
    patients[idx] = { ...patients[idx], ...updates };
    localStorage.setItem(KEYS.PATIENTS, JSON.stringify(patients));
    return patients[idx];
  }
  return null;
}

export function deletePatient(id) {
  const patients = getPatients().filter(p => p.id !== parseInt(id));
  localStorage.setItem(KEYS.PATIENTS, JSON.stringify(patients));
}

export function addConsultation(patientId, consultation) {
  const patients = getPatients();
  const idx = patients.findIndex(p => p.id === parseInt(patientId));
  if (idx !== -1) {
    consultation.id = Date.now();
    consultation.date = new Date().toISOString().split('T')[0];
    patients[idx].consultations.unshift(consultation);
    localStorage.setItem(KEYS.PATIENTS, JSON.stringify(patients));
    return consultation;
  }
  return null;
}

export function searchPatients(query) {
  const patients = getPatients();
  if (!query || query.trim() === '') return patients;
  const q = query.toLowerCase().trim();
  return patients.filter(p =>
    p.firstname.toLowerCase().includes(q) ||
    p.lastname.toLowerCase().includes(q) ||
    (p.birthname && p.birthname.toLowerCase().includes(q)) ||
    p.city.toLowerCase().includes(q) ||
    p.birthdate.includes(q)
  );
}

// --- Appointments ---
export function getAppointments() {
  init();
  return JSON.parse(localStorage.getItem(KEYS.APPOINTMENTS) || '[]');
}

export function getAppointmentsByDate(date) {
  return getAppointments().filter(a => a.date === date);
}

export function addAppointment(appointment) {
  const appointments = getAppointments();
  appointment.id = appointments.length > 0 ? Math.max(...appointments.map(a => a.id)) + 1 : 1;
  appointments.push(appointment);
  localStorage.setItem(KEYS.APPOINTMENTS, JSON.stringify(appointments));
  return appointment;
}

export function deleteAppointment(id) {
  const appointments = getAppointments().filter(a => a.id !== parseInt(id));
  localStorage.setItem(KEYS.APPOINTMENTS, JSON.stringify(appointments));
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
