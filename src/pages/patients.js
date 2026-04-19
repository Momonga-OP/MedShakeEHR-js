// Dr.Khalid.MED - Patients Page (TabibDoc Identical)
import { getPatients, searchPatients, addPatient, deletePatient, getAppointmentsByDate, canAccess } from '../utils/store.js';
import { showModal, closeModal, showToast } from '../components/modal.js';

function calcAge(birthdate) {
  const today = new Date();
  const birth = new Date(birthdate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function escHtml(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

export function renderPatients() {
  const patients = getPatients();
  const todayStr = new Date().toISOString().split('T')[0];
  const todayAppts = getAppointmentsByDate(todayStr);
  const withMutuelle = patients.filter(p => p.mutuelle).length;
  const uniqueMutuelles = [...new Set(patients.map(p => p.mutuelle).filter(Boolean))].length;
  const canCreate = canAccess('patients.create');

  return `
    <div class="main-content">
      <div class="container page-enter">
        <!-- TabibDoc Banner -->
        <div class="page-banner">
          <div>
            <h1>Gestion des Patients</h1>
            <p class="page-banner-sub">${patients.length} patients dans votre base</p>
          </div>
          <div class="page-banner-actions" style="gap:8px;">
            ${canCreate ? `
              <button class="btn btn-ghost" id="importPatientsBtn" style="border:1px solid rgba(255,255,255,0.3);color:white;"><i class="fas fa-upload"></i> Importer</button>
              <button class="btn btn-ghost" id="exportPatientsBtn" style="border:1px solid rgba(255,255,255,0.3);color:white;"><i class="fas fa-download"></i> Exporter</button>
              <button class="btn btn-new" id="newPatientBtn"><i class="fas fa-plus"></i> Nouveau Patient</button>
            ` : ''}
          </div>
        </div>

        <!-- Stats -->
        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-info">
              <div class="stat-label">TOTAL PATIENTS</div>
              <div class="stat-value" id="statPatients">${patients.length}</div>
            </div>
            <div class="stat-icon" style="background: var(--primary-glow); color: var(--primary);"><i class="fas fa-users"></i></div>
          </div>
          <div class="stat-card accent-green">
            <div class="stat-info">
              <div class="stat-label">CETTE SEMAINE</div>
              <div class="stat-value">${patients.length}</div>
            </div>
            <div class="stat-icon" style="background: rgba(16,185,129,0.1); color: var(--success);"><i class="fas fa-user-plus"></i></div>
          </div>
          <div class="stat-card accent-blue">
            <div class="stat-info">
              <div class="stat-label">AVEC MUTUELLE</div>
              <div class="stat-value">${withMutuelle}</div>
            </div>
            <div class="stat-icon" style="background: rgba(6,182,212,0.1); color: var(--info);"><i class="fas fa-id-card"></i></div>
          </div>
          <div class="stat-card accent-purple">
            <div class="stat-info">
              <div class="stat-label">MUTUELLES ACTIVES</div>
              <div class="stat-value">${uniqueMutuelles}</div>
            </div>
            <div class="stat-icon" style="background: rgba(139,92,246,0.1); color: var(--purple);"><i class="fas fa-chart-line"></i></div>
          </div>
        </div>

        <!-- Search + Filters -->
        <div class="card search-card">
          <div class="search-fields">
            <div class="form-group" style="flex:2;">
              <input type="text" class="form-control" id="searchGlobal" placeholder="Rechercher par nom ou CIN..." autocomplete="off" />
            </div>
            <div class="form-group" style="flex:0;min-width:120px;">
              <select class="form-control" id="filterMutuelle">
                <option value="">Mutuelle</option>
                ${[...new Set(patients.map(p => p.mutuelle).filter(Boolean))].sort().map(m => `<option value="${m}">${m}</option>`).join('')}
              </select>
            </div>
            <div class="form-group" style="flex:0;min-width:100px;">
              <select class="form-control" id="filterGender">
                <option value="">Genre</option>
                <option value="M">Masculin</option>
                <option value="F">Féminin</option>
              </select>
            </div>
            <div class="form-group" style="flex:0;min-width:100px;">
              <select class="form-control" id="filterBlood">
                <option value="">Groupe</option>
                <option>A+</option><option>A-</option><option>B+</option><option>B-</option>
                <option>AB+</option><option>AB-</option><option>O+</option><option>O-</option>
              </select>
            </div>
            <div class="form-group" style="flex:0;position:relative;">
              <button class="btn btn-outline btn-sm" id="colonnesToggle" title="Colonnes"><i class="fas fa-sliders-h"></i> Colonnes <span class="badge" style="background:var(--primary);color:white;font-size:0.6rem;margin-left:2px;" id="colonnesCount">7</span></button>
              <div class="colonnes-panel" id="colonnesPanel">
                <div class="colonnes-panel-header">
                  <strong>Colonnes affichées</strong>
                  <button class="btn btn-ghost btn-sm" id="colonnesDefault" style="font-size:0.75rem;"><i class="fas fa-undo"></i> Par défaut</button>
                </div>
                <div class="colonnes-panel-body">
                  <label class="colonnes-item disabled"><input type="checkbox" checked disabled data-col="patient" /> <span>Patient</span> <em>(triable)</em> <small>défaut</small></label>
                  <label class="colonnes-item"><input type="checkbox" checked data-col="age" /> <span>Âge</span> <em>(triable)</em> <small>défaut</small></label>
                  <label class="colonnes-item"><input type="checkbox" checked data-col="telephone" /> <span>Téléphone</span> <em>(triable)</em> <small>défaut</small></label>
                  <label class="colonnes-item"><input type="checkbox" data-col="cin" /> <span>CIN</span></label>
                  <label class="colonnes-item"><input type="checkbox" checked data-col="mutuelle" /> <span>Mutuelle</span> <em>(triable)</em> <small>défaut</small></label>
                  <label class="colonnes-item"><input type="checkbox" data-col="groupe" /> <span>Groupe</span></label>
                  <label class="colonnes-item"><input type="checkbox" checked data-col="derniereVisite" /> <span>Dernière visite</span> <em>(triable)</em></label>
                </div>
                <div class="colonnes-panel-footer">La colonne "Patient" est toujours visible</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Results Table -->
        <div class="table-wrapper">
          <table id="patientsTable">
            <thead>
              <tr>
                <th style="width:30px;"><input type="checkbox" id="selectAllPatients" /></th>
                <th>PATIENT</th>
                <th>ÂGE</th>
                <th>TÉLÉPHONE</th>
                <th>MUTUELLE</th>
                <th>DERNIÈRE VISITE</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody id="patientsTableBody">
              ${renderPatientRows(patients)}
            </tbody>
          </table>
        </div>

        <p class="text-muted text-sm mt-1" id="patientsCount">${patients.length} patient(s) trouvé(s)</p>
      </div>
    </div>
  `;
}

function renderPatientRows(patients) {
  if (patients.length === 0) {
    return `<tr><td colspan="7" class="text-center text-muted" style="padding:40px;">
      <i class="fas fa-search" style="font-size:1.5rem;display:block;margin-bottom:8px;opacity:0.3;"></i>
      Aucun patient trouvé
    </td></tr>`;
  }

  const canEdit = canAccess('patients.edit');
  const canDelete = canAccess('patients.delete');

  return patients.map(p => {
    const initials = `${(p.firstname[0] || '').toUpperCase()}${(p.lastname[0] || '').toUpperCase()}`;
    const lastConsult = p.consultations && p.consultations.length > 0 ? p.consultations[0].date : null;
    const avatarClass = p.administrativeGenderCode === 'F' ? 'female' : 'male';
    const genderIcon = p.administrativeGenderCode === 'F' ? '<i class="fas fa-venus" style="color:#ec4899;font-size:0.65rem;"></i>' : '<i class="fas fa-mars" style="color:#3b82f6;font-size:0.65rem;"></i>';

    return `
    <tr data-patient-id="${p.id}">
      <td><input type="checkbox" class="patient-check" data-id="${p.id}" /></td>
      <td>
        <div class="d-flex align-center gap-1">
          <div class="patient-avatar ${avatarClass}" style="width:36px;height:36px;font-size:0.75rem;">${initials}</div>
          <div>
            <strong>${escHtml(p.firstname)} ${escHtml(p.lastname)}</strong>
            <div class="text-muted text-sm">${genderIcon}${p.birthname ? ` ${escHtml(p.birthname)}` : ''}</div>
          </div>
        </div>
      </td>
      <td>${calcAge(p.birthdate)} ans<br><span class="text-muted text-sm">${p.administrativeGenderCode === 'F' ? '♀' : '♂'}</span></td>
      <td>${escHtml(p.mobilePhone || p.homePhone || '—')}</td>
      <td>${p.mutuelle ? `<span class="badge badge-primary">${escHtml(p.mutuelle)}</span>` : '<span class="text-muted">—</span>'}</td>
      <td class="text-sm">${lastConsult ? formatDate(lastConsult) : '—'}</td>
      <td>
        <div class="d-flex align-center gap-1" style="position:relative;">
          <button class="btn btn-ghost btn-sm patient-view-btn" data-id="${p.id}" title="Voir détails"><i class="fas fa-eye"></i></button>
          ${canEdit ? `<button class="btn btn-ghost btn-sm patient-edit-btn" data-id="${p.id}" title="Modifier"><i class="fas fa-pen"></i></button>` : ''}
          <button class="btn btn-ghost btn-sm patient-menu-btn" data-id="${p.id}" title="Plus d'actions"><i class="fas fa-ellipsis-v"></i></button>
          <div class="patient-action-menu" id="patientMenu_${p.id}">
            <button class="dropdown-item" data-action="view" data-id="${p.id}"><i class="fas fa-eye"></i> Voir détails</button>
            ${canEdit ? `<button class="dropdown-item" data-action="edit" data-id="${p.id}"><i class="fas fa-pen"></i> Modifier</button>` : ''}
            <button class="dropdown-item" data-action="queue" data-id="${p.id}"><i class="fas fa-clipboard-list"></i> Ajouter à la file</button>
            <button class="dropdown-item" data-action="rdv" data-id="${p.id}"><i class="fas fa-calendar-plus"></i> Prendre RDV</button>
            <button class="dropdown-item" data-action="consult" data-id="${p.id}"><i class="fas fa-stethoscope"></i> Nouvelle consultation</button>
            <button class="dropdown-item" data-action="qr" data-id="${p.id}"><i class="fas fa-qrcode"></i> QR Code</button>
            ${canDelete ? `<div class="dropdown-divider"></div><button class="dropdown-item" data-action="delete" data-id="${p.id}" style="color:var(--danger);"><i class="fas fa-trash"></i> Supprimer</button>` : ''}
          </div>
        </div>
      </td>
    </tr>
  `;
  }).join('');
}

export function initPatients(navigateFn) {
  const tableBody = document.getElementById('patientsTableBody');
  const countEl = document.getElementById('patientsCount');

  // View button click
  document.querySelectorAll('.patient-view-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      navigateFn('patient/' + btn.dataset.id);
    });
  });

  // Edit button click
  document.querySelectorAll('.patient-edit-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      navigateFn('patient/' + btn.dataset.id);
    });
  });

  // 3-dot menu toggle
  document.querySelectorAll('.patient-menu-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      // Close all other menus
      document.querySelectorAll('.patient-action-menu.show').forEach(m => m.classList.remove('show'));
      const menu = document.getElementById('patientMenu_' + btn.dataset.id);
      if (menu) menu.classList.toggle('show');
    });
  });

  // Close menus on outside click
  document.addEventListener('click', () => {
    document.querySelectorAll('.patient-action-menu.show').forEach(m => m.classList.remove('show'));
  });

  // Menu action handlers
  document.querySelectorAll('.patient-action-menu .dropdown-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      const action = item.dataset.action;
      const id = item.dataset.id;
      document.querySelectorAll('.patient-action-menu.show').forEach(m => m.classList.remove('show'));

      switch(action) {
        case 'view': navigateFn('patient/' + id); break;
        case 'edit': navigateFn('patient/' + id); break;
        case 'queue': showToast('Patient ajouté à la file d\'attente', 'success'); break;
        case 'rdv': navigateFn('agenda'); break;
        case 'consult': navigateFn('patient/' + id); break;
        case 'qr': 
          showModal({
            title: 'QR Code Patient',
            body: `<div style="text-align:center;padding:20px;"><div style="width:200px;height:200px;margin:0 auto;background:white;border:4px solid var(--primary);border-radius:12px;display:flex;align-items:center;justify-content:center;"><i class="fas fa-qrcode" style="font-size:6rem;color:var(--primary);"></i></div><p style="margin-top:16px;font-weight:600;font-size:1.1rem;">Code Patient : #${id.toString().padStart(6, '0')}</p><p class="text-muted text-sm">Scannez ce code pour accéder rapidement au dossier.</p></div>`,
            footer: `<button class="btn btn-primary" id="closeQrBtn">Fermer</button>`
          });
          document.getElementById('closeQrBtn')?.addEventListener('click', closeModal);
          break;
        case 'delete':
          if (confirm('Êtes-vous sûr de vouloir supprimer définitivement ce patient ?')) {
            deletePatient(parseInt(id, 10));
            showToast('Patient supprimé avec succès', 'success');
            navigateFn('patients');
          }
          break;
      }
    });
  });

  // Search + filters
  const searchGlobal = document.getElementById('searchGlobal');
  const filterMutuelle = document.getElementById('filterMutuelle');
  const filterGender = document.getElementById('filterGender');
  const filterBlood = document.getElementById('filterBlood');

  [searchGlobal, filterMutuelle, filterGender, filterBlood].forEach(el => {
    if (el) el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => doSearch(navigateFn));
  });

  // Colonnes panel toggle
  const colonnesToggle = document.getElementById('colonnesToggle');
  const colonnesPanel = document.getElementById('colonnesPanel');
  if (colonnesToggle && colonnesPanel) {
    colonnesToggle.addEventListener('click', (e) => { e.stopPropagation(); colonnesPanel.classList.toggle('show'); });
    document.addEventListener('click', (ev) => { if (!colonnesPanel.contains(ev.target) && ev.target !== colonnesToggle) colonnesPanel.classList.remove('show'); });
    colonnesPanel.querySelectorAll('input[data-col]').forEach(cb => {
      cb.addEventListener('change', () => {
        const col = cb.dataset.col;
        const table = document.getElementById('patientsTable');
        if (!table) return;
        const colMap = { patient: 1, age: 2, telephone: 3, cin: -1, mutuelle: 4, groupe: -1, derniereVisite: 5 };
        const idx = colMap[col];
        if (idx > 0) {
          table.querySelectorAll(`tr`).forEach(row => { const cell = row.children[idx + 1]; if (cell) cell.style.display = cb.checked ? '' : 'none'; });
        }
        // Update count
        const count = colonnesPanel.querySelectorAll('input[data-col]:checked').length;
        document.getElementById('colonnesCount').textContent = count;
      });
    });
    document.getElementById('colonnesDefault')?.addEventListener('click', () => {
      colonnesPanel.querySelectorAll('input[data-col]').forEach(cb => {
        const defaults = ['patient','age','telephone','mutuelle','derniereVisite'];
        cb.checked = defaults.includes(cb.dataset.col) || cb.disabled;
        cb.dispatchEvent(new Event('change'));
      });
    });
  }

  // Import modal (TabibDoc style)
  document.getElementById('importPatientsBtn')?.addEventListener('click', () => {
    showModal({
      title: '<div style="display:flex;align-items:center;gap:10px;"><div style="width:36px;height:36px;border-radius:8px;background:var(--primary-glow);display:flex;align-items:center;justify-content:center;"><i class="fas fa-file-excel" style="color:var(--primary);"></i></div><div><strong style="font-size:1.05rem;">Importer des patients</strong><p style="font-size:0.8rem;color:var(--text-muted);margin:0;">Importez vos patients depuis un fichier Excel</p></div></div>',
      body: `
        <div style="border:1px solid var(--primary);border-radius:12px;padding:14px 16px;background:var(--primary-glow);margin-bottom:20px;">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;"><i class="fas fa-download" style="color:var(--primary);"></i> <span style="font-size:0.85rem;">Téléchargez le modèle Excel avec les colonnes attendues</span></div>
          <a href="#" id="downloadTemplateLink" style="color:var(--primary);font-size:0.85rem;font-weight:500;">Télécharger le modèle</a>
        </div>
        <div id="importDropZone" style="border:2px dashed var(--border-color);border-radius:12px;padding:40px 20px;text-align:center;cursor:pointer;transition:all 0.2s;">
          <i class="fas fa-cloud-upload-alt" style="font-size:2.5rem;color:var(--text-muted);display:block;margin-bottom:12px;"></i>
          <p style="color:var(--text-secondary);margin-bottom:12px;">Glissez-déposez votre fichier Excel ici</p>
          <p class="text-muted text-sm">ou cliquez pour sélectionner un fichier</p>
          <button class="btn btn-primary btn-sm" style="margin-top:12px;"><i class="fas fa-upload"></i> Choisir un fichier</button>
          <input type="file" id="importFileInput" accept=".xlsx,.xls,.csv" style="display:none;" />
        </div>
        <div id="importFileInfo" style="display:none;margin-top:12px;padding:12px;border:1px solid var(--success);border-radius:8px;background:rgba(16,185,129,0.05);">
          <div class="d-flex align-center gap-1"><i class="fas fa-file-excel" style="color:var(--success);font-size:1.2rem;"></i><div><strong id="importFileName">fichier.xlsx</strong><p class="text-muted text-sm" id="importFileSize" style="margin:0;">0 Ko</p></div><button class="btn btn-ghost btn-sm" id="importFileRemove" style="margin-left:auto;color:var(--danger);"><i class="fas fa-times"></i></button></div>
        </div>
      `,
      footer: `<button class="btn btn-ghost" id="importCancelBtn">Annuler</button><button class="btn btn-primary" id="importSaveBtn" disabled><i class="fas fa-upload"></i> Importer 0 patient(s)</button>`,
    });

    const dropZone = document.getElementById('importDropZone');
    const fileInput = document.getElementById('importFileInput');
    const fileInfo = document.getElementById('importFileInfo');

    dropZone?.addEventListener('click', () => fileInput?.click());
    dropZone?.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.style.borderColor = 'var(--primary)'; dropZone.style.background = 'var(--primary-glow)'; });
    dropZone?.addEventListener('dragleave', () => { dropZone.style.borderColor = 'var(--border-color)'; dropZone.style.background = ''; });
    dropZone?.addEventListener('drop', (e) => { e.preventDefault(); handleImportFile(e.dataTransfer.files[0]); });
    fileInput?.addEventListener('change', () => { if (fileInput.files[0]) handleImportFile(fileInput.files[0]); });

    function handleImportFile(file) {
      if (!file) return;
      dropZone.style.display = 'none';
      fileInfo.style.display = 'block';
      document.getElementById('importFileName').textContent = file.name;
      document.getElementById('importFileSize').textContent = (file.size / 1024).toFixed(1) + ' Ko';
      const saveBtn = document.getElementById('importSaveBtn');
      if (saveBtn) { saveBtn.disabled = false; saveBtn.innerHTML = '<i class="fas fa-upload"></i> Importer patient(s)'; }
    }

    document.getElementById('importFileRemove')?.addEventListener('click', () => {
      fileInfo.style.display = 'none';
      dropZone.style.display = 'block';
      dropZone.style.borderColor = 'var(--border-color)'; dropZone.style.background = '';
      const saveBtn = document.getElementById('importSaveBtn');
      if (saveBtn) { saveBtn.disabled = true; saveBtn.innerHTML = '<i class="fas fa-upload"></i> Importer 0 patient(s)'; }
    });

    document.getElementById('downloadTemplateLink')?.addEventListener('click', (e) => {
      e.preventDefault();
      const csvTemplate = 'Prénom,Nom,Date de naissance,Genre,CIN,Téléphone,Adresse,Ville,Mutuelle,N° adhérent,Groupe sanguin,Profession\n';
      const blob = new Blob([csvTemplate], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = 'modele_import_patients.csv'; link.click();
      URL.revokeObjectURL(url);
      showToast('Modèle téléchargé', 'success');
    });

    document.getElementById('importCancelBtn')?.addEventListener('click', closeModal);
    document.getElementById('importSaveBtn')?.addEventListener('click', () => { closeModal(); showToast('Import de patients en cours de traitement...', 'info'); });
  });
  document.getElementById('exportPatientsBtn')?.addEventListener('click', () => {
    const patients = getPatients();
    const csv = ['Prénom,Nom,Date de naissance,Genre,Téléphone,Mutuelle,Ville'].concat(
      patients.map(p => `${p.firstname},${p.lastname},${p.birthdate},${p.administrativeGenderCode},${p.mobilePhone||''},${p.mutuelle||''},${p.city||''}`)
    ).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `drkhalid_patients_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Export CSV téléchargé', 'success');
  });

  // Select all
  document.getElementById('selectAllPatients')?.addEventListener('change', (e) => {
    document.querySelectorAll('.patient-check').forEach(cb => cb.checked = e.target.checked);
  });

  // New patient
  document.getElementById('newPatientBtn')?.addEventListener('click', () => openNewPatientModal(navigateFn));

  function doSearch(nav) {
    const query = (searchGlobal?.value || '').toLowerCase();
    const mutFilter = filterMutuelle?.value || '';
    const genFilter = filterGender?.value || '';
    const bloodFilter = filterBlood?.value || '';

    let patients = getPatients();

    if (query) {
      patients = patients.filter(p =>
        p.lastname.toLowerCase().includes(query) ||
        p.firstname.toLowerCase().includes(query) ||
        (p.birthname && p.birthname.toLowerCase().includes(query)) ||
        (p.mobilePhone && p.mobilePhone.includes(query)) ||
        (p.cin && p.cin.toLowerCase().includes(query)) ||
        p.city.toLowerCase().includes(query)
      );
    }
    if (mutFilter) patients = patients.filter(p => p.mutuelle === mutFilter);
    if (genFilter) patients = patients.filter(p => p.administrativeGenderCode === genFilter);
    if (bloodFilter) patients = patients.filter(p => p.groupeSanguin === bloodFilter);

    if (tableBody) tableBody.innerHTML = renderPatientRows(patients);
    if (countEl) countEl.textContent = `${patients.length} patient(s) trouvé(s)`;

    // Rebind view/edit/menu
    bindRowActions(nav);
  }
}

function bindRowActions(navigateFn) {
  document.querySelectorAll('.patient-view-btn').forEach(btn => {
    btn.addEventListener('click', (e) => { e.stopPropagation(); navigateFn('patient/' + btn.dataset.id); });
  });
  document.querySelectorAll('.patient-edit-btn').forEach(btn => {
    btn.addEventListener('click', (e) => { e.stopPropagation(); navigateFn('patient/' + btn.dataset.id); });
  });
  document.querySelectorAll('.patient-menu-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      document.querySelectorAll('.patient-action-menu.show').forEach(m => m.classList.remove('show'));
      const menu = document.getElementById('patientMenu_' + btn.dataset.id);
      if (menu) menu.classList.toggle('show');
    });
  });
  document.querySelectorAll('.patient-action-menu .dropdown-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      document.querySelectorAll('.patient-action-menu.show').forEach(m => m.classList.remove('show'));
      const action = item.dataset.action;
      const id = item.dataset.id;
      switch(action) {
        case 'view': case 'edit': case 'consult': navigateFn('patient/' + id); break;
        case 'rdv': navigateFn('agenda'); break;
        case 'queue': showToast("Patient ajouté à la file d'attente", 'success'); break;
        case 'qr': 
          showModal({
            title: 'QR Code Patient',
            body: `<div style="text-align:center;padding:20px;"><div style="width:200px;height:200px;margin:0 auto;background:white;border:4px solid var(--primary);border-radius:12px;display:flex;align-items:center;justify-content:center;"><i class="fas fa-qrcode" style="font-size:6rem;color:var(--primary);"></i></div><p style="margin-top:16px;font-weight:600;font-size:1.1rem;">Code Patient : #${id.toString().padStart(6, '0')}</p><p class="text-muted text-sm">Scannez ce code pour accéder rapidement au dossier.</p></div>`,
            footer: `<button class="btn btn-primary" id="closeQrBtn2">Fermer</button>`
          });
          document.getElementById('closeQrBtn2')?.addEventListener('click', closeModal);
          break;
        case 'delete':
          if (confirm('Êtes-vous sûr de vouloir supprimer définitivement ce patient ?')) {
            deletePatient(parseInt(id, 10));
            showToast('Patient supprimé avec succès', 'success');
            navigateFn('patients');
          }
          break;
      }
    });
  });
}

function openNewPatientModal(navigateFn) {
  showModal({
    title: 'Nouveau patient',
    body: `
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:16px;color:var(--text-secondary);">
        <i class="fas fa-user-plus" style="color:var(--primary);"></i>
        <span style="font-weight:500;">Informations personnelles</span>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Prénom *</label>
          <input type="text" class="form-control" id="newFirstname" placeholder="Prénom" required />
        </div>
        <div class="form-group">
          <label class="form-label">Nom *</label>
          <input type="text" class="form-control" id="newLastname" placeholder="Nom" required />
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">CIN</label>
          <input type="text" class="form-control" id="newCIN" placeholder="AB123456" />
        </div>
        <div class="form-group">
          <label class="form-label">Date de naissance</label>
          <input type="date" class="form-control" id="newBirthdate" />
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Genre</label>
          <select class="form-control" id="newGender">
            <option value="">Sélectionner</option>
            <option value="M">Masculin</option>
            <option value="F">Féminin</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Groupe sanguin</label>
          <select class="form-control" id="newBloodGroup">
            <option value="">Sélectionner</option>
            <option>A+</option><option>A-</option><option>B+</option><option>B-</option>
            <option>AB+</option><option>AB-</option><option>O+</option><option>O-</option>
          </select>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Profession</label>
        <input type="text" class="form-control" id="newProfession" placeholder="Ex: Enseignant, Médecin, Artisan..." />
      </div>
      <div style="display:flex;align-items:center;gap:8px;margin:16px 0 12px;color:var(--text-secondary);">
        <i class="fas fa-phone" style="color:var(--primary);"></i>
        <span style="font-weight:500;">Contact</span>
      </div>
      <div class="form-group">
        <label class="form-label">Téléphone</label>
        <input type="tel" class="form-control" id="newPhone" placeholder="0612345678" />
      </div>
      <div class="form-group">
        <label class="form-label">Adresse</label>
        <input type="text" class="form-control" id="newStreet" placeholder="Adresse complète" />
      </div>
      <div style="display:flex;align-items:center;gap:8px;margin:16px 0 12px;color:var(--text-secondary);">
        <i class="fas fa-heart" style="color:var(--primary);"></i>
        <span style="font-weight:500;">Couverture médicale</span>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Mutuelle</label>
          <select class="form-control" id="newMutuelle">
            <option value="">Aucune</option>
            <option>CNOPS</option><option>CNSS</option><option>SAHAM</option>
            <option>RMA</option><option>AXA</option><option>WAFA</option>
            <option>ATLANTA</option><option>MCMA</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">N° d'adhérent</label>
          <input type="text" class="form-control" id="newAdherent" placeholder="Numéro d'adhérent" />
        </div>
      </div>
    `,
    footer: `
      <button class="btn btn-ghost" id="modalCancelBtn">Annuler</button>
      <button class="btn btn-primary" id="modalSaveBtn">
        <i class="fas fa-check"></i> Créer le patient
      </button>
    `,
  });

  document.getElementById('modalCancelBtn').addEventListener('click', closeModal);
  document.getElementById('modalSaveBtn').addEventListener('click', () => {
    const lastname = document.getElementById('newLastname').value.trim();
    const firstname = document.getElementById('newFirstname').value.trim();
    const birthdate = document.getElementById('newBirthdate').value;

    if (!lastname || !firstname) {
      showToast('Veuillez remplir le prénom et le nom', 'danger');
      return;
    }

    const patient = addPatient({
      firstname,
      lastname,
      birthname: '',
      birthdate: birthdate || '1990-01-01',
      administrativeGenderCode: document.getElementById('newGender').value || 'M',
      cin: document.getElementById('newCIN').value.trim(),
      profession: document.getElementById('newProfession').value.trim(),
      personalEmail: '',
      homePhone: '',
      mobilePhone: document.getElementById('newPhone').value.trim(),
      streetNumber: '',
      street: document.getElementById('newStreet').value.trim(),
      postalCodePerso: '',
      city: '',
      mutuelle: document.getElementById('newMutuelle').value,
      numAdherent: document.getElementById('newAdherent').value.trim(),
      groupeSanguin: document.getElementById('newBloodGroup').value,
      notes: '',
    });

    closeModal();
    showToast(`Patient ${firstname} ${lastname} créé avec succès`, 'success');
    navigateFn('patient/' + patient.id);
  });
}
