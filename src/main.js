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
import { renderStock, initStock } from './pages/stock.js';
import { renderSettings, initSettings } from './pages/settings.js';
import { renderInbox, initInbox } from './pages/inbox.js';
import { renderTools, initTools } from './pages/tools.js';
import { renderStats, initStats } from './pages/stats.js';
import { renderTransmissions, initTransmissions } from './pages/transmissions.js';
import { showToast } from './components/modal.js';

const app = document.getElementById('app');

// Initialize theme on load
setTheme(getTheme());

// --- Router ---
function navigate(route) {
  window.location.hash = route;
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
  } else if (route === 'stock') {
    currentPage = 'stock';
    html = renderNavbar(currentPage) + renderStock();
  } else if (route === 'inbox') {
    currentPage = 'inbox';
    html = renderNavbar(currentPage) + renderInbox();
  } else if (route === 'transmissions') {
    currentPage = 'transmissions';
    html = renderNavbar(currentPage) + renderTransmissions();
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
    else if (route === 'stock') initStock(navigate);
    else if (route === 'inbox') initInbox(navigate);
    else if (route === 'transmissions') initTransmissions(navigate);
    else if (route === 'tools') initTools(navigate);
    else if (route === 'stats') initStats(navigate);
    else if (route === 'settings') initSettings(navigate);
  }
}

window.addEventListener('hashchange', render);
render();
