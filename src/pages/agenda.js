// Dr.Khalid.MED - Agenda / RDV Page (TabibDoc Style)
import { getAppointments, getAppointmentsByDate, addAppointment, deleteAppointment, getPatients, canAccess } from '../utils/store.js';
import { showModal, closeModal, showToast } from '../components/modal.js';

function formatDateFr(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

function formatDateShort(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
}

function addDays(dateStr, days) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function isToday(dateStr) {
  return dateStr === new Date().toISOString().split('T')[0];
}

function getWeekRange(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  const dayOfWeek = d.getDay();
  const monday = new Date(d);
  monday.setDate(d.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  const fmt = (dt) => dt.toLocaleDateString('fr-FR', { day: 'numeric' });
  const fmtM = (dt) => dt.toLocaleDateString('fr-FR', { month: 'short' });
  return `${fmt(monday)} – ${fmt(sunday)} ${fmtM(sunday)} ${sunday.getFullYear()}`;
}

export function renderAgenda() {
  const todayStr = new Date().toISOString().split('T')[0];
  const todayAppts = getAppointmentsByDate(todayStr);
  const allAppts = getAppointments();
  const weekAppts = getWeekAppointments(todayStr);
  const canCreate = canAccess('agenda.create');

  return `
    <div class="main-content">
      <div class="container page-enter">
        <!-- TabibDoc Banner -->
        <div class="page-banner">
          <div>
            <h1>Rendez-vous</h1>
            <p class="page-banner-sub">Gérez vos rendez-vous et votre calendrier</p>
          </div>
          <div class="page-banner-actions">
            ${canCreate ? `
              <button class="btn btn-new" id="newAppointmentBtn">
                <i class="fas fa-plus"></i> Nouveau RDV
              </button>
            ` : ''}
          </div>
        </div>

        <!-- Navigation -->
        <div class="agenda-nav">
          <button class="btn btn-outline btn-sm" id="agendaPrev"><i class="fas fa-chevron-left"></i></button>
          <button class="btn btn-outline btn-sm" id="agendaToday">Aujourd'hui</button>
          <button class="btn btn-outline btn-sm" id="agendaNext"><i class="fas fa-chevron-right"></i></button>
          <div class="agenda-date" id="agendaDateLabel">${getWeekRange(todayStr)}</div>
          <div style="margin-left:auto;" class="d-flex gap-1">
            <button class="btn btn-outline btn-sm">Jour</button>
            <button class="btn btn-primary btn-sm">Semaine</button>
            <button class="btn btn-outline btn-sm">Mois</button>
          </div>
        </div>

        <!-- Stats -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-info">
              <div class="stat-label">AUJOURD'HUI</div>
              <div class="stat-value">${todayAppts.length}</div>
            </div>
            <div class="stat-icon" style="background:var(--primary-glow);color:var(--primary);"><i class="fas fa-calendar-day"></i></div>
          </div>
          <div class="stat-card accent-green">
            <div class="stat-info">
              <div class="stat-label">TERMINÉS</div>
              <div class="stat-value">0</div>
            </div>
            <div class="stat-icon" style="background:rgba(16,185,129,0.1);color:var(--success);"><i class="fas fa-check-circle"></i></div>
          </div>
          <div class="stat-card accent-red">
            <div class="stat-info">
              <div class="stat-label">ABSENTS</div>
              <div class="stat-value">0</div>
            </div>
            <div class="stat-icon" style="background:rgba(239,68,68,0.1);color:var(--danger);"><i class="fas fa-times-circle"></i></div>
          </div>
          <div class="stat-card accent-purple">
            <div class="stat-info">
              <div class="stat-label">CETTE SEMAINE</div>
              <div class="stat-value">${weekAppts}</div>
            </div>
            <div class="stat-icon" style="background:rgba(139,92,246,0.1);color:var(--purple);"><i class="fas fa-calendar-week"></i></div>
          </div>
        </div>

        <!-- Week tabs -->
        <div class="d-flex gap-1 mb-2" id="weekTabs" style="overflow-x:auto;">
          ${generateWeekTabs(todayStr)}
        </div>

        <!-- Grid -->
        <div id="agendaGridContainer">
          ${renderAgendaGrid(todayStr)}
        </div>
      </div>
    </div>
  `;
}

function getWeekAppointments(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  const dayOfWeek = d.getDay();
  const monday = new Date(d);
  monday.setDate(d.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
  let count = 0;
  for (let i = 0; i < 7; i++) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    count += getAppointmentsByDate(date.toISOString().split('T')[0]).length;
  }
  return count;
}

function generateWeekTabs(selectedDate) {
  const d = new Date(selectedDate + 'T00:00:00');
  const dayOfWeek = d.getDay();
  const monday = new Date(d);
  monday.setDate(d.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
  const dayNames = ['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM'];

  let html = '';
  for (let i = 0; i < 7; i++) {
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];
    const appts = getAppointmentsByDate(dateStr);
    const isActive = dateStr === selectedDate;
    const today = isToday(dateStr);

    html += `
      <button class="btn ${isActive ? 'btn-primary' : 'btn-outline'} btn-sm day-tab"
              data-date="${dateStr}" style="min-width:80px;flex-direction:column;${today && !isActive ? 'border-color:var(--primary);' : ''}">
        <span style="font-size:0.65rem;font-weight:600;letter-spacing:0.5px;opacity:0.7;">${dayNames[i]}</span>
        <span style="font-size:1.1rem;font-weight:700;">${date.getDate()}</span>
      </button>
    `;
  }
  return html;
}

function renderAgendaGrid(dateStr) {
  const appointments = getAppointmentsByDate(dateStr);
  const startHour = 8;
  const endHour = 19;
  const slotHeight = 60;

  let timeSlotsHtml = '';
  let contentSlotsHtml = '';

  for (let h = startHour; h < endHour; h++) {
    timeSlotsHtml += `<div class="agenda-time-slot">${String(h).padStart(2, '0')}:00</div>`;
    timeSlotsHtml += `<div class="agenda-time-slot" style="color:transparent;">:30</div>`;
    contentSlotsHtml += `<div class="agenda-slot" data-time="${String(h).padStart(2, '0')}:00"></div>`;
    contentSlotsHtml += `<div class="agenda-slot" data-time="${String(h).padStart(2, '0')}:30"></div>`;
  }

  let eventsHtml = '';
  appointments.forEach(appt => {
    const [hours, mins] = appt.heure.split(':').map(Number);
    const topSlots = (hours - startHour) * 2 + (mins >= 30 ? 1 : 0);
    const heightSlots = Math.ceil(appt.duree / 30);
    const top = topSlots * slotHeight;
    const height = heightSlots * slotHeight - 4;

    eventsHtml += `
      <div class="agenda-event" data-appt-id="${appt.id}"
           style="top:${top}px; height:${height}px; background:${appt.color || '#0d9488'};">
        <div class="event-time">${appt.heure} — ${addMinutes(appt.heure, appt.duree)}</div>
        <div class="event-name">${escHtml(appt.patientName)}</div>
        <div class="event-motif">${escHtml(appt.motif)}</div>
      </div>
    `;
  });

  return `
    <div class="agenda-grid">
      <div class="agenda-time-col">${timeSlotsHtml}</div>
      <div class="agenda-content-col" style="position:relative;">
        ${contentSlotsHtml}
        ${eventsHtml}
      </div>
    </div>
    <p class="text-muted text-sm mt-1">${appointments.length} rendez-vous</p>
  `;
}

function addMinutes(timeStr, minutes) {
  const [h, m] = timeStr.split(':').map(Number);
  const totalMins = h * 60 + m + minutes;
  return `${String(Math.floor(totalMins / 60)).padStart(2, '0')}:${String(totalMins % 60).padStart(2, '0')}`;
}

function escHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

export function initAgenda(navigateFn) {
  let currentDate = new Date().toISOString().split('T')[0];

  function refreshView(dateStr) {
    currentDate = dateStr;
    document.getElementById('agendaDateLabel').textContent = getWeekRange(dateStr);
    document.getElementById('agendaGridContainer').innerHTML = renderAgendaGrid(dateStr);
    document.getElementById('weekTabs').innerHTML = generateWeekTabs(dateStr);
    bindDayTabs();
    bindEvents();
  }

  function bindDayTabs() {
    document.querySelectorAll('.day-tab').forEach(tab => {
      tab.addEventListener('click', () => refreshView(tab.dataset.date));
    });
  }

  function bindEvents() {
    document.querySelectorAll('.agenda-event').forEach(ev => {
      ev.addEventListener('click', () => {
        const apptId = parseInt(ev.dataset.apptId);
        const appts = getAppointments();
        const appt = appts.find(a => a.id === apptId);
        if (appt && appt.patientId) navigateFn('patient/' + appt.patientId);
      });
    });
  }

  document.getElementById('agendaPrev')?.addEventListener('click', () => refreshView(addDays(currentDate, -7)));
  document.getElementById('agendaNext')?.addEventListener('click', () => refreshView(addDays(currentDate, 7)));
  document.getElementById('agendaToday')?.addEventListener('click', () => refreshView(new Date().toISOString().split('T')[0]));

  document.getElementById('newAppointmentBtn')?.addEventListener('click', () => {
    const patients = getPatients();
    const patientOptions = patients.map(p => `<option value="${p.id}">${p.firstname} ${p.lastname}</option>`).join('');

    showModal({
      title: 'Nouveau rendez-vous',
      body: `
        <div class="form-group">
          <label class="form-label">Patient</label>
          <select class="form-control" id="apptPatient">${patientOptions}</select>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Date</label>
            <input type="date" class="form-control" id="apptDate" value="${currentDate}" />
          </div>
          <div class="form-group">
            <label class="form-label">Heure</label>
            <input type="time" class="form-control" id="apptTime" value="09:00" />
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Durée (min)</label>
            <select class="form-control" id="apptDuration">
              <option value="15">15 min</option>
              <option value="20">20 min</option>
              <option value="30" selected>30 min</option>
              <option value="45">45 min</option>
              <option value="60">1 heure</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Motif</label>
            <input type="text" class="form-control" id="apptMotif" placeholder="Motif du rendez-vous" />
          </div>
        </div>
      `,
      footer: `
        <button class="btn btn-ghost" id="apptCancelBtn">Annuler</button>
        <button class="btn btn-primary" id="apptSaveBtn"><i class="fas fa-check"></i> Enregistrer</button>
      `,
    });

    document.getElementById('apptCancelBtn').addEventListener('click', closeModal);
    document.getElementById('apptSaveBtn').addEventListener('click', () => {
      const patientId = parseInt(document.getElementById('apptPatient').value);
      const patient = patients.find(p => p.id === patientId);
      const date = document.getElementById('apptDate').value;
      const heure = document.getElementById('apptTime').value;
      const duree = parseInt(document.getElementById('apptDuration').value);
      const motif = document.getElementById('apptMotif').value.trim();

      addAppointment({
        patientId,
        patientName: `${patient.firstname} ${patient.lastname}`,
        date, heure, duree,
        type: 'Consultation',
        motif: motif || 'Consultation',
        color: '#0d9488',
      });

      closeModal();
      showToast('Rendez-vous créé', 'success');
      refreshView(date);
    });
  });

  bindDayTabs();
  bindEvents();
}
