// Dr.Khalid.MED - Main Entry Point (Router + App Shell)
import './style.css';
import { isLoggedIn, getTheme, setTheme, canAccess } from './utils/store.js';
import { ROUTE_PERMISSIONS } from './utils/permissions.js';
import { renderNavbar, initNavbar } from './components/navbar.js';
import { renderLogin, initLogin } from './pages/login.js';
import { renderPatients, initPatients } from './pages/patients.js';
import { renderPatientDetail, initPatientDetail } from './pages/patient-detail.js';
import { renderQueue, initQueue } from './pages/queue.js';
import { renderConsultations, initConsultations } from './pages/consultations.js';
import { renderAgenda, initAgenda } from './pages/agenda.js';
import { renderCompta, initCompta } from './pages/compta.js';
import { renderSettings, initSettings } from './pages/settings.js';
import { renderChatWidget, initChatWidget } from './components/chat.js';
import { renderTools, initTools } from './pages/tools.js';
import { renderStats, initStats } from './pages/stats.js';
import { showToast } from './components/modal.js';

const app = document.getElementById('app');

// Initialize theme on load
setTheme(getTheme());

// --- Router ---
async function navigate(route) {
  const current = window.location.hash.slice(1) || '';
  // After login, fetch fresh data from API
  if (current === 'login' && route !== 'login' && isLoggedIn()) {
    await fetchPatients();
    await fetchAppointments();
    await fetchPayments();
  }
  if (current === route) {
    render();
  } else {
    window.location.hash = route;
  }
}

function getRoute() {
  const hash = window.location.hash.slice(1) || '';
  if (!hash || hash === 'login') return 'login';
  return hash;
}

// Check if user has permission for a route
function hasRoutePermission(route) {
  if (ROUTE_PERMISSIONS[route]) {
    return canAccess(ROUTE_PERMISSIONS[route]);
  }
  for (const [routePrefix, permission] of Object.entries(ROUTE_PERMISSIONS)) {
    if (routePrefix.endsWith('/') && route.startsWith(routePrefix)) {
      return canAccess(permission);
    }
  }
  return true;
}

function render() {
  const route = getRoute();

  // Auth guard
  if (route !== 'login' && !isLoggedIn()) { navigate('login'); return; }
  if (route === 'login' && isLoggedIn()) { navigate('patients'); return; }

  // Permission guard
  if (route !== 'login' && !hasRoutePermission(route)) {
    showToast('Accès non autorisé — permission insuffisante', 'danger');
    navigate('patients');
    return;
  }

  let html = '';
  let currentPage = '';

  if (route === 'login') {
    html = renderLogin();
  } else if (route === 'patients') {
    currentPage = 'patients';
    html = renderNavbar(currentPage) + renderPatients();
  } else if (route.startsWith('patient/')) {
    currentPage = 'patients';
    const patientId = route.split('/')[1];
    html = renderNavbar(currentPage) + renderPatientDetail(patientId);
  } else if (route === 'queue') {
    currentPage = 'queue';
    html = renderNavbar(currentPage) + renderQueue();
  } else if (route === 'consultations') {
    currentPage = 'consultations';
    html = renderNavbar(currentPage) + renderConsultations();
  } else if (route === 'agenda') {
    currentPage = 'agenda';
    html = renderNavbar(currentPage) + renderAgenda();
  } else if (route === 'compta') {
    currentPage = 'compta';
    html = renderNavbar(currentPage) + renderCompta();
  } else if (route === 'tools') {
    currentPage = 'tools';
    html = renderNavbar(currentPage) + renderTools();
  } else if (route === 'stats') {
    currentPage = 'stats';
    html = renderNavbar(currentPage) + renderStats();
  } else if (route === 'settings') {
    currentPage = 'settings';
    html = renderNavbar(currentPage) + renderSettings();
  } else {
    navigate('patients');
    return;
  }

  if (route !== 'login') {
    html += renderChatWidget();
  }

  app.innerHTML = html;

  // Initialize page-specific logic
  if (route === 'login') {
    initLogin(navigate);
  } else {
    initNavbar(navigate);

    if (route === 'patients') initPatients(navigate);
    else if (route.startsWith('patient/')) initPatientDetail(route.split('/')[1], navigate);
    else if (route === 'queue') initQueue(navigate);
    else if (route === 'consultations') initConsultations(navigate);
    else if (route === 'agenda') initAgenda(navigate);
    else if (route === 'compta') initCompta(navigate);
    else if (route === 'tools') initTools(navigate);
    else if (route === 'stats') initStats(navigate);
    else if (route === 'settings') initSettings(navigate);

    initChatWidget();
  }
}

import { fetchPatients, fetchAppointments, fetchPayments } from './utils/store.js';

async function boot() {
  if (isLoggedIn()) {
    try {
      await fetchPatients();
      await fetchAppointments();
      await fetchPayments();
    } catch (e) {
      console.error('Boot: API not available yet, rendering anyway', e);
    }
  }
  render();
}

window.addEventListener('hashchange', render);
boot();
