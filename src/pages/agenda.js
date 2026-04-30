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

        <!-- Layout -->
        <div style="display:grid;grid-template-columns:320px 1fr;gap:24px;align-items:start;">
          <!-- Left: Mini Calendar -->
          <div class="card" id="miniCalendarContainer" style="padding:0;">
            <!-- Rendered via JS -->
          </div>

          <!-- Right: Agenda Content -->
          <div>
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

  let eventsHtml = '';
  if (appointments.length === 0) {
    eventsHtml = `
      <div class="empty-state" style="padding:60px 20px;">
        <i class="fas fa-calendar" style="font-size:3rem; color:var(--border-color-light);"></i>
        <p style="margin-top:16px; color:var(--text-muted); font-weight:500;">Aucun patient prévu pour ce jour.</p>
      </div>
    `;
  } else {
    eventsHtml = '<div style="display:flex; flex-direction:column; gap:12px; padding:20px;">';
    appointments.forEach(appt => {
      eventsHtml += `
        <div class="card agenda-event-card" data-appt-id="${appt.id}"
             style="border-left:4px solid ${appt.color || 'var(--primary)'}; padding:16px 20px; cursor:pointer; transition:all 0.2s ease;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start;">
            <div>
              <div style="font-weight:700; font-size:1.15rem; color:var(--text-dark);">${escHtml(appt.patientName)}</div>
              <div style="color:var(--text-muted); font-size:0.9rem; margin-top:6px; display:flex; align-items:center; gap:6px;">
                <i class="fas fa-stethoscope"></i> ${escHtml(appt.motif)}
              </div>
            </div>
            <div style="width:40px; height:40px; border-radius:50%; background:var(--bg-body); display:flex; align-items:center; justify-content:center; color:var(--primary);">
              <i class="fas fa-chevron-right"></i>
            </div>
          </div>
        </div>
      `;
    });
    eventsHtml += '</div>';
  }

  return `
    <div style="background:white; border-radius:var(--border-radius); box-shadow:var(--shadow-card); min-height:400px;">
      ${eventsHtml}
    </div>
    <p class="text-muted text-sm mt-2" style="text-align:right;">${appointments.length} rendez-vous</p>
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

function generateMiniCalendar(year, month, selectedDateStr) {
  const monthNames = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
  const dayNames = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const prevLastDay = new Date(year, month, 0);
  
  let firstDayOfWeek = firstDay.getDay(); 
  firstDayOfWeek = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1; 
  
  let html = `
    <div style="padding:20px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:20px;">
        <button class="btn btn-ghost btn-sm" id="mcPrevBtn" style="color:var(--text-muted);"><i class="fas fa-chevron-left"></i></button>
        <span style="font-weight:600;font-size:0.95rem;">${monthNames[month]} ${year}</span>
        <button class="btn btn-ghost btn-sm" id="mcNextBtn" style="color:var(--text-muted);"><i class="fas fa-chevron-right"></i></button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(7, 1fr);gap:4px;text-align:center;margin-bottom:12px;">
        ${dayNames.map(d => `<div style="font-size:0.8rem;font-weight:600;color:var(--text-muted);">${d}</div>`).join('')}
      </div>
      <div style="display:grid;grid-template-columns:repeat(7, 1fr);gap:4px;text-align:center;row-gap:8px;">
  `;
  
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const d = prevLastDay.getDate() - i;
    html += `<div style="padding:8px 0;font-size:0.85rem;color:var(--border-color-light);">${d}</div>`;
  }
  
  const todayStr = new Date().toISOString().split('T')[0];
  const allAppts = getAppointments();
  
  for (let i = 1; i <= lastDay.getDate(); i++) {
    const dateStr = `${year}-${String(month+1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
    const isSelected = dateStr === selectedDateStr;
    const isTodayFlag = dateStr === todayStr;
    const hasAppt = allAppts.some(a => a.date === dateStr);
    
    let baseStyle = "padding:8px 0;font-size:0.9rem;border-radius:6px;cursor:pointer;position:relative;transition:all 0.2s;";
    if (isSelected) {
      baseStyle += "background:var(--primary);color:white;font-weight:600;";
    } else if (isTodayFlag) {
      baseStyle += "color:var(--primary);font-weight:700;";
    } else {
      baseStyle += "color:var(--text-dark);";
    }
    
    html += `
      <div class="mc-day" data-date="${dateStr}" style="${baseStyle}">
        ${i}
        ${hasAppt && !isSelected ? `<div style="width:4px;height:4px;background:var(--success);border-radius:50%;position:absolute;bottom:2px;left:50%;transform:translateX(-50%);"></div>` : ''}
        ${hasAppt && isSelected ? `<div style="width:4px;height:4px;background:white;border-radius:50%;position:absolute;bottom:2px;left:50%;transform:translateX(-50%);"></div>` : ''}
      </div>
    `;
  }
  
  const totalCells = firstDayOfWeek + lastDay.getDate();
  const nextDaysToDisplay = (totalCells % 7 === 0) ? 0 : 7 - (totalCells % 7);
  for (let i = 1; i <= nextDaysToDisplay; i++) {
    html += `<div style="padding:8px 0;font-size:0.85rem;color:var(--border-color-light);">${i}</div>`;
  }
  
  html += `
      </div>
      <div style="margin-top:20px;padding-top:16px;border-top:1px solid var(--border-color-light);">
        <button class="btn btn-primary btn-sm w-100" id="mcTodayBtn" style="background:rgba(13,148,136,0.1);color:var(--primary);border:none;font-weight:600;">Aujourd'hui</button>
      </div>
    </div>
  `;
  return html;
}

export function initAgenda(navigateFn) {
  let currentDate = new Date().toISOString().split('T')[0];

  let mcYear = new Date().getFullYear();
  let mcMonth = new Date().getMonth();

  function refreshMiniCalendar() {
    const container = document.getElementById('miniCalendarContainer');
    if (!container) return;
    container.innerHTML = generateMiniCalendar(mcYear, mcMonth, currentDate);
    
    document.getElementById('mcPrevBtn')?.addEventListener('click', () => {
      mcMonth--; if (mcMonth < 0) { mcMonth = 11; mcYear--; }
      refreshMiniCalendar();
    });
    document.getElementById('mcNextBtn')?.addEventListener('click', () => {
      mcMonth++; if (mcMonth > 11) { mcMonth = 0; mcYear++; }
      refreshMiniCalendar();
    });
    document.getElementById('mcTodayBtn')?.addEventListener('click', () => {
      mcYear = new Date().getFullYear();
      mcMonth = new Date().getMonth();
      refreshView(new Date().toISOString().split('T')[0]);
    });
    container.querySelectorAll('.mc-day').forEach(el => {
      el.addEventListener('click', () => {
        const d = new Date(el.dataset.date);
        mcYear = d.getFullYear();
        mcMonth = d.getMonth();
        refreshView(el.dataset.date);
      });
    });
  }

  function refreshView(dateStr) {
    currentDate = dateStr;
    const d = new Date(dateStr);
    mcYear = d.getFullYear();
    mcMonth = d.getMonth();
    document.getElementById('agendaDateLabel').textContent = getWeekRange(dateStr);
    document.getElementById('agendaGridContainer').innerHTML = renderAgendaGrid(dateStr);
    document.getElementById('weekTabs').innerHTML = generateWeekTabs(dateStr);
    bindDayTabs();
    bindEvents();
    refreshMiniCalendar();
  }

  function bindDayTabs() {
    document.querySelectorAll('.day-tab').forEach(tab => {
      tab.addEventListener('click', () => refreshView(tab.dataset.date));
    });
  }

  function bindEvents() {
    document.querySelectorAll('.agenda-event-card').forEach(ev => {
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
    document.getElementById('apptSaveBtn').addEventListener('click', async () => {
      const patientId = parseInt(document.getElementById('apptPatient').value);
      const patient = patients.find(p => p.id === patientId);
      const date = document.getElementById('apptDate').value;
      const heure = document.getElementById('apptTime').value;
      const duree = parseInt(document.getElementById('apptDuration').value);
      const motif = document.getElementById('apptMotif').value.trim();

      await addAppointment({
        patient_id: patientId,
        date,
        time: heure,
        duration: duree,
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
  refreshMiniCalendar();
}
