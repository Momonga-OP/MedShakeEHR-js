// Dr.Khalid.MED - Patient Detail Page
import { getPatient, getPatients, updatePatient, addConsultation, deletePatient, canAccess, isDoctor } from '../utils/store.js';
import { showModal, closeModal, showToast } from '../components/modal.js';

function calcAge(bd) { const t = new Date(), b = new Date(bd); let a = t.getFullYear()-b.getFullYear(); if (t.getMonth()<b.getMonth()||(t.getMonth()===b.getMonth()&&t.getDate()<b.getDate())) a--; return a; }
function fmtDate(s) { if(!s) return ''; return new Date(s).toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit',year:'numeric'}); }
function ageDetail(bd) { const t=new Date(),b=new Date(bd); let y=t.getFullYear()-b.getFullYear(),m=t.getMonth()-b.getMonth(),d=t.getDate()-b.getDate(); if(d<0){m--;d+=30;}if(m<0){y--;m+=12;} return `${y}A ${m}M ${d}J`; }
function esc(s) { if(!s)return''; const d=document.createElement('div'); d.textContent=s; return d.innerHTML; }

export function renderPatientDetail(patientId) {
  const p = getPatient(patientId);
  if (!p) {
    return `<div class="main-content"><div class="container page-enter"><div class="empty-state"><i class="fas fa-user-slash"></i><p>Patient introuvable</p><button class="btn btn-primary" data-navigate="patients"><i class="fas fa-arrow-left"></i> Retour</button></div></div></div>`;
  }

  const isFemale = p.administrativeGenderCode === 'F';
  const initials = (p.firstname[0]||'')+(p.lastname[0]||'');
  const age = calcAge(p.birthdate);
  const birthNameDisp = p.birthname && p.lastname !== p.birthname ? `(né${isFemale?'e':''} ${esc(p.birthname)})` : '';
  const today = new Date(), birth = new Date(p.birthdate);
  const isBirthday = today.getMonth()===birth.getMonth() && today.getDate()===birth.getDate();
  return `
    <div class="main-content">
      <div class="container page-enter">
        <div style="margin-bottom:12px;">
          <a class="btn btn-ghost" data-navigate="patients" style="cursor:pointer;"><i class="fas fa-arrow-left"></i> Retour aux patients</a>
        </div>

        <!-- Patient Banner (TabibDoc style) -->
        <div class="page-banner" style="padding:24px 32px;align-items:flex-start;">
          <div class="d-flex align-center gap-1" style="flex:1;">
            <div class="patient-avatar ${isFemale?'female':'male'}" style="width:56px;height:56px;font-size:1.2rem;">${initials}</div>
            <div>
              <h1 style="font-size:1.5rem;margin:0;">| ${esc(p.firstname)} ${esc(p.lastname)}</h1>
              <div class="d-flex gap-1 flex-wrap" style="margin-top:4px;font-size:0.85rem;opacity:0.9;">
                <span><i class="fas fa-id-card"></i> ${p.cin ? esc(p.cin) : 'Sans CIN'}</span>
                <span><i class="fas fa-calendar"></i> ${age} ans</span>
                <span>${isFemale?'<i class="fas fa-venus"></i>':'<i class="fas fa-mars"></i>'}</span>
                ${p.profession ? `<span><i class="fas fa-briefcase"></i> ${esc(p.profession)}</span>` : ''}
              </div>
              <div class="d-flex gap-1 mt-1">
                <button class="btn btn-sm" id="addToQueueBtn" style="background:rgba(255,255,255,0.2);color:white;border:1px solid rgba(255,255,255,0.3);"><i class="fas fa-clipboard-list"></i> Ajouter à la file</button>
                ${isDoctor() ? `<button class="btn btn-sm" id="newConsultationBtn" style="background:white;color:var(--primary);border:none;font-weight:600;"><i class="fas fa-stethoscope"></i> Nouvelle consultation</button>` : ''}
              </div>
            </div>
          </div>
        </div>

        <!-- Tabs (TabibDoc style) -->
        <div class="tabs" id="patientTabs" style="margin-bottom:0;">
          <button class="tab-btn active" data-tab="informations"><i class="fas fa-info-circle"></i> Informations</button>
          <button class="tab-btn" data-tab="atcd"><i class="fas fa-notes-medical"></i> Antécédents</button>
          <button class="tab-btn" data-tab="biometrie"><i class="fas fa-heartbeat"></i> Signes Vitaux</button>
          <button class="tab-btn" data-tab="historique"><i class="fas fa-stethoscope"></i> Consultations</button>
          <button class="tab-btn" data-tab="documents"><i class="fas fa-folder-open"></i> Documents</button>
          <button class="tab-btn" data-tab="ordonnances"><i class="fas fa-pills"></i> Ordonnances</button>
          <button class="tab-btn" data-tab="courriers"><i class="fas fa-file-signature"></i> Certificats</button>
          <button class="tab-btn" data-tab="reglements"><i class="fas fa-print"></i> Impr.</button>
        </div>

        <!-- Tab: Informations (TabibDoc 4-section grid) -->
        <div class="tab-content active" id="tab-informations">
          <div class="patient-info-grid">
            <div class="patient-info-section">
              <h3><i class="fas fa-phone"></i> Contact</h3>
              <div class="info-row"><span class="info-label">Téléphone</span><span class="info-value">${esc(p.mobilePhone || p.homePhone || '—')}</span></div>
              <div class="info-row"><span class="info-label">Adresse</span><span class="info-value">${esc(p.street ? `${p.streetNumber||''} ${p.street}, ${p.city||''}` : p.city || '—')}</span></div>
              <div class="info-row"><span class="info-label">Profession</span><span class="info-value">${esc(p.profession || '—')}</span></div>
            </div>
            <div class="patient-info-section">
              <h3><i class="fas fa-heart"></i> Couverture médicale</h3>
              <div class="info-row"><span class="info-label">Mutuelle</span><span class="info-value">${p.mutuelle ? `<span class="badge badge-primary">${esc(p.mutuelle)}</span>` : '—'}</span></div>
              <div class="info-row"><span class="info-label">N° d'adhérent</span><span class="info-value">${esc(p.numAdherent || '—')}</span></div>
            </div>
            <div class="patient-info-section">
              <h3><i class="fas fa-heartbeat"></i> Informations médicales</h3>
              <div class="info-row"><span class="info-label">Groupe sanguin</span><span class="info-value">${p.groupeSanguin ? `<span class="badge badge-danger">${esc(p.groupeSanguin)}</span>` : '—'}</span></div>
              <div class="info-row"><span class="info-label">Allergies</span><span class="info-value">${p.allergies && p.allergies.length > 0 ? p.allergies.map(a => `<span class="badge badge-warning" style="font-size:0.7rem;">${esc(a)}</span>`).join(' ') : '—'}</span></div>
              <div class="info-row"><span class="info-label">ALD</span><span class="info-value">${p.ald ? `<span class="badge badge-orange">${esc(p.ald)}</span>` : '—'}</span></div>
              <p class="text-muted text-sm mt-1"><i class="fas fa-info-circle"></i> Voir l'onglet "Antécédents" pour les allergies, conditions chroniques et historique médical</p>
            </div>
            <div class="patient-info-section">
              <h3><i class="fas fa-phone-volume"></i> Contact d'urgence</h3>
              <div class="info-row"><span class="info-label">Nom</span><span class="info-value">${esc(p.emergencyContact || '—')}</span></div>
              <div class="info-row"><span class="info-label">Téléphone</span><span class="info-value">${esc(p.emergencyPhone || '—')}</span></div>
            </div>
          </div>
        </div>

        <!-- Tab: Historique (Consultations) -->
        <div class="tab-content" id="tab-historique">
          ${p.consultations && p.consultations.length > 0 ? `
          <div class="timeline">
            ${p.consultations.map(c => `
              <div class="timeline-item" data-consult-id="${c.id}">
                <div class="d-flex align-center gap-1">
                  <span class="badge badge-${c.type==='Consultation'?'primary':c.type==='Ordonnance'?'success':c.type==='Courrier'?'warning':'info'}">${esc(c.type)}</span>
                  <span class="timeline-date">${fmtDate(c.date)}</span>
                  <span class="ml-auto">
                    <button class="btn btn-ghost btn-sm timeline-print" title="Imprimer"><i class="fas fa-print"></i></button>
                  </span>
                </div>
                <div class="timeline-title">${esc(c.titre)}</div>
                <div class="timeline-content">${esc(c.contenu)}</div>
              </div>`).join('')}
          </div>` : `<div class="empty-state"><i class="fas fa-stethoscope"></i><p>Aucune consultation enregistrée</p></div>`}
        </div>

        <!-- Tab: ATCD / ALD -->
        <div class="tab-content" id="tab-atcd">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
            <div class="card">
              <div class="card-header"><i class="fas fa-notes-medical text-muted mr-1"></i> Antécédents</div>
              <div class="card-body">
                ${p.atcd && p.atcd.length > 0 ? `<ul style="list-style:none;padding:0;">${p.atcd.map(a => `<li style="padding:8px 0;border-bottom:1px solid var(--border-color-light);display:flex;align-items:center;gap:8px;"><i class="fas fa-circle" style="font-size:0.4rem;color:var(--primary);"></i>${esc(a)}</li>`).join('')}</ul>` : '<p class="text-muted text-sm">Aucun antécédent</p>'}
                <button class="btn btn-outline btn-sm mt-1" id="addAtcdBtn"><i class="fas fa-plus"></i> Ajouter ATCD</button>
              </div>
            </div>
            <div class="card">
              <div class="card-header"><i class="fas fa-file-medical text-muted mr-1"></i> ALD (Affection Longue Durée)</div>
              <div class="card-body">
                ${p.ald ? `<div class="badge badge-warning" style="font-size:0.85rem;padding:8px 14px;">${esc(p.ald)}</div>` : '<p class="text-muted text-sm">Aucune ALD déclarée</p>'}
                <button class="btn btn-outline btn-sm mt-1" id="addAldBtn"><i class="fas fa-plus"></i> Déclarer ALD</button>
              </div>
            </div>
          </div>
          <div class="card mt-2">
            <div class="card-header"><i class="fas fa-allergies text-muted mr-1"></i> Allergies</div>
            <div class="card-body">
              ${p.allergies && p.allergies.length > 0 ? `<div class="d-flex gap-1 flex-wrap">${p.allergies.map(a => `<span class="tag tag-danger"><i class="fas fa-exclamation-triangle"></i> ${esc(a)}</span>`).join('')}</div>` : '<p class="text-muted text-sm">Aucune allergie connue</p>'}
              <button class="btn btn-outline btn-sm mt-1" id="addAllergyBtn"><i class="fas fa-plus"></i> Ajouter allergie</button>
            </div>
          </div>
        </div>

        <!-- Tab: Biométrie -->
        <div class="tab-content" id="tab-biometrie">
          <div class="card">
            <div class="card-header"><i class="fas fa-heartbeat text-muted mr-1"></i> Données biométriques</div>
            <div class="card-body">
              <div class="stats-grid" style="margin-bottom:0;">
                <div class="stat-card"><div class="stat-icon" style="background:var(--primary-glow);color:var(--primary);"><i class="fas fa-weight"></i></div><div class="stat-value">${p.poids || '—'}</div><div class="stat-label">Poids (kg)</div></div>
                <div class="stat-card"><div class="stat-icon" style="background:rgba(40,167,69,0.12);color:var(--success);"><i class="fas fa-ruler-vertical"></i></div><div class="stat-value">${p.taille || '—'}</div><div class="stat-label">Taille (cm)</div></div>
                <div class="stat-card"><div class="stat-icon" style="background:rgba(240,173,78,0.15);color:#c48a1e;"><i class="fas fa-calculator"></i></div><div class="stat-value">${p.poids && p.taille ? (p.poids/Math.pow(p.taille/100,2)).toFixed(1) : '—'}</div><div class="stat-label">IMC</div></div>
                <div class="stat-card"><div class="stat-icon" style="background:rgba(217,83,79,0.12);color:var(--danger);"><i class="fas fa-tachometer-alt"></i></div><div class="stat-value">${p.tension || '—/—'}</div><div class="stat-label">Tension (mmHg)</div></div>
              </div>
              <button class="btn btn-outline btn-sm mt-2" id="editBioBtn"><i class="fas fa-pencil-alt"></i> Saisir mesures</button>
            </div>
          </div>
        </div>

        <!-- Tab: Ordonnances -->
        <div class="tab-content" id="tab-ordonnances">
          ${p.consultations && p.consultations.filter(c=>c.type==='Ordonnance').length > 0 ? `
          <div class="timeline">${p.consultations.filter(c=>c.type==='Ordonnance').map(c => `
            <div class="timeline-item">
              <div class="d-flex align-center gap-1">
                <span class="badge badge-success">Ordonnance</span>
                <span class="timeline-date">${fmtDate(c.date)}</span>
                <span class="ml-auto"><button class="btn btn-ghost btn-sm" title="Imprimer"><i class="fas fa-print"></i></button><button class="btn btn-ghost btn-sm" title="Rééditer"><i class="fas fa-redo"></i></button></span>
              </div>
              <div class="timeline-title">${esc(c.titre)}</div>
              <div class="timeline-content">${esc(c.contenu)}</div>
            </div>`).join('')}</div>` : `<div class="empty-state"><i class="fas fa-pills"></i><p>Aucune ordonnance</p></div>`}
        </div>

        <!-- Tab: Courriers -->
        <div class="tab-content" id="tab-courriers">
          ${p.consultations && p.consultations.filter(c=>c.type==='Courrier').length > 0 ? `
          <div class="timeline">${p.consultations.filter(c=>c.type==='Courrier').map(c => `
            <div class="timeline-item">
              <div class="d-flex align-center gap-1">
                <span class="badge badge-warning">Courrier</span>
                <span class="timeline-date">${fmtDate(c.date)}</span>
                <span class="ml-auto"><button class="btn btn-ghost btn-sm" title="Imprimer"><i class="fas fa-print"></i></button></span>
              </div>
              <div class="timeline-title">${esc(c.titre)}</div>
              <div class="timeline-content">${esc(c.contenu)}</div>
            </div>`).join('')}</div>` : `<div class="empty-state"><i class="fas fa-file-signature"></i><p>Aucun courrier ou certificat</p></div>`}
        </div>

        <!-- Tab: Documents -->
        <div class="tab-content" id="tab-documents">
          <div class="empty-state"><i class="fas fa-file-medical"></i><p>Aucun document importé</p><button class="btn btn-outline" id="importDocTab"><i class="fas fa-upload"></i> Importer un document</button></div>
        </div>

        <!-- Tab: Règlements -->
        <div class="tab-content" id="tab-reglements">
          ${p.reglements && p.reglements.length > 0 ? `
          <div class="table-wrapper"><table><thead><tr><th>Date</th><th>Acte</th><th>Montant</th><th>Mode</th><th>Statut</th></tr></thead><tbody>
          ${p.reglements.map(r => `<tr><td>${fmtDate(r.date)}</td><td>${esc(r.acte)}</td><td style="font-weight:600;">${r.montant} DH</td><td>${esc(r.mode)}</td><td><span class="badge badge-success">${esc(r.statut)}</span></td></tr>`).join('')}
          </tbody></table></div>` : `<div class="empty-state"><i class="fas fa-euro-sign"></i><p>Aucun règlement enregistré</p></div>`}
        </div>

      </div>
    </div>
  `;
}

export function initPatientDetail(patientId, navigateFn) {
  // Nav links
  document.querySelectorAll('[data-navigate]').forEach(el => {
    el.addEventListener('click', (e) => { e.preventDefault(); navigateFn(el.getAttribute('data-navigate')); });
  });

  // Tabs
  const tabBtns = document.querySelectorAll('#patientTabs .tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));
      document.getElementById('tab-'+btn.dataset.tab)?.classList.add('active');
    });
  });

  // Timeline expand
  document.querySelectorAll('.timeline-item').forEach(item => {
    item.addEventListener('click', (e) => { if (!e.target.closest('button')) item.classList.toggle('expanded'); });
  });

  // Timeline print buttons
  document.querySelectorAll('.timeline-print').forEach(btn => {
    btn.addEventListener('click', (e) => { e.stopPropagation(); showToast('Impression en cours…', 'info'); });
  });

  // Notes toggle
  const notesBtn = document.getElementById('notesBtn');
  const notesCard = document.getElementById('notesCard');
  if (notesBtn && notesCard) {
    notesBtn.addEventListener('click', () => { notesCard.style.display = notesCard.style.display === 'none' ? 'block' : 'none'; });
  }

  // Print synthèse
  document.getElementById('printSyntheseBtn')?.addEventListener('click', () => showToast('Impression de la synthèse…', 'info'));

  // Send mail
  const mailHandler = () => {
    const p = getPatient(patientId);
    showModal({
      title: 'Envoyer un mail au patient',
      body: `
        <div class="form-group"><label class="form-label">Destinataire</label><input type="email" class="form-control" value="${esc(p?.personalEmail||'')}" disabled /></div>
        <div class="form-group"><label class="form-label">Objet</label><input type="text" class="form-control" id="mailSubject" placeholder="Objet du mail" /></div>
        <div class="form-group"><label class="form-label">Message</label><textarea class="form-control" id="mailBody" rows="6" placeholder="Contenu du mail…"></textarea></div>
        <div class="form-group"><label class="form-label">Pièce jointe</label><input type="file" class="form-control" style="padding:8px;" /></div>
      `,
      footer: `<button class="btn btn-ghost" id="mailCancelBtn">Annuler</button><button class="btn btn-primary" id="mailSendBtn"><i class="fas fa-paper-plane"></i> Envoyer</button>`,
    });
    document.getElementById('mailCancelBtn')?.addEventListener('click', closeModal);
    document.getElementById('mailSendBtn')?.addEventListener('click', () => { closeModal(); showToast('Mail envoyé', 'success'); });
  };
  document.getElementById('sendMailBtn')?.addEventListener('click', mailHandler);
  document.getElementById('sendMailToolBtn')?.addEventListener('click', mailHandler);

  // Add to queue
  document.getElementById('addToQueueBtn')?.addEventListener('click', () => {
    showToast('Patient ajouté à la file d\'attente', 'success');
  });

  // ===== DOCTOR ACTIONS =====

  // New Ordonnance
  document.getElementById('newOrdoBtn')?.addEventListener('click', () => {
    showModal({
      title: 'Nouvelle ordonnance médicamenteuse',
      body: `
        <div class="form-row">
          <div class="form-group"><label class="form-label">Modèle impression</label>
            <select class="form-control"><option>Standard</option><option>ALD</option></select>
          </div>
          <div class="form-group"><label class="form-label">Nb lignes</label>
            <select class="form-control"><option>Oui</option><option>Non</option></select>
          </div>
        </div>
        <div id="ordoLines">
          <div class="form-group ordo-line">
            <label class="form-label">Ligne de prescription 1</label>
            <div class="form-row">
              <input type="text" class="form-control" placeholder="Médicament (ex: Amoxicilline 500mg)" style="flex:2;" />
              <input type="text" class="form-control" placeholder="Posologie (ex: 1g x3/j 7jrs)" style="flex:2;" />
              <button class="btn btn-ghost btn-sm remove-line" title="Supprimer"><i class="fas fa-times text-danger"></i></button>
            </div>
          </div>
        </div>
        <button class="btn btn-outline btn-sm" id="addOrdoLineBtn"><i class="fas fa-plus"></i> Ajouter une ligne</button>
      `,
      footer: `<button class="btn btn-ghost" id="ordoCancelBtn">Annuler</button><button class="btn btn-primary" id="ordoSaveBtn"><i class="fas fa-save"></i> Imprimer & Sauver</button>`,
      wide: true,
    });
    let lineCount = 1;
    document.getElementById('addOrdoLineBtn')?.addEventListener('click', () => {
      lineCount++;
      const div = document.createElement('div');
      div.className = 'form-group ordo-line';
      div.innerHTML = `<label class="form-label">Ligne de prescription ${lineCount}</label><div class="form-row"><input type="text" class="form-control" placeholder="Médicament" style="flex:2;" /><input type="text" class="form-control" placeholder="Posologie" style="flex:2;" /><button class="btn btn-ghost btn-sm remove-line" title="Supprimer"><i class="fas fa-times text-danger"></i></button></div>`;
      document.getElementById('ordoLines').appendChild(div);
      div.querySelector('.remove-line')?.addEventListener('click', () => div.remove());
    });
    document.getElementById('ordoCancelBtn')?.addEventListener('click', closeModal);
    document.getElementById('ordoSaveBtn')?.addEventListener('click', () => {
      const lines = document.querySelectorAll('.ordo-line');
      let titre = '';
      lines.forEach(l => { const inputs = l.querySelectorAll('input'); if(inputs[0]?.value) titre += inputs[0].value + ', '; });
      titre = titre.slice(0, -2) || 'Ordonnance';
      let contenu = '';
      lines.forEach(l => { const inputs = l.querySelectorAll('input'); if(inputs[0]?.value) contenu += `${inputs[0].value} — ${inputs[1]?.value||''}\n`; });
      addConsultation(patientId, { titre, contenu, type: 'Ordonnance' });
      closeModal();
      showToast('Ordonnance enregistrée et imprimée', 'success');
      navigateFn('patient/' + patientId);
    });
  });

  // Other prescriptions
  document.getElementById('newPrescriptionBtn')?.addEventListener('click', () => {
    showModal({
      title: 'Prescription (hors médicaments)',
      body: `
        <div class="form-group"><label class="form-label">Type</label>
          <select class="form-control" id="prescType"><option>Biologie</option><option>Radiologie</option><option>Kinésithérapie</option><option>Orthophonie</option><option>Podologie</option><option>Infirmière</option><option>Autre</option></select>
        </div>
        <div class="form-group"><label class="form-label">Prescription</label>
          <textarea class="form-control" id="prescContent" rows="5" placeholder="Contenu de la prescription…"></textarea>
        </div>
      `,
      footer: `<button class="btn btn-ghost" id="prescCancelBtn">Annuler</button><button class="btn btn-primary" id="prescSaveBtn"><i class="fas fa-save"></i> Imprimer & Sauver</button>`,
    });
    document.getElementById('prescCancelBtn')?.addEventListener('click', closeModal);
    document.getElementById('prescSaveBtn')?.addEventListener('click', () => {
      const type = document.getElementById('prescType').value;
      const contenu = document.getElementById('prescContent').value;
      addConsultation(patientId, { titre: `Prescription ${type}`, contenu, type: 'Ordonnance' });
      closeModal(); showToast(`Prescription ${type} enregistrée`, 'success'); navigateFn('patient/'+patientId);
    });
  });

  // Courrier / Certificat
  document.getElementById('newCourrierBtn')?.addEventListener('click', () => {
    showModal({
      title: 'Nouveau courrier / certificat',
      body: `
        <div class="form-group"><label class="form-label">Type</label>
          <select class="form-control" id="courrierType">
            <optgroup label="Certificats">
              <option>Certificat médical</option><option>Certificat de non contre-indication au sport</option>
              <option>Certificat d'aptitude</option><option>Certificat de décès</option>
            </optgroup>
            <optgroup label="Courriers">
              <option>Courrier confrère</option><option>Courrier spécialiste</option>
              <option>Courrier hospitalier</option><option>Lettre CPAM</option>
            </optgroup>
          </select>
        </div>
        <div class="form-group"><label class="form-label">Contenu</label>
          <textarea class="form-control" id="courrierContent" rows="8" placeholder="Rédigez le courrier ou certificat ici…"></textarea>
        </div>
      `,
      footer: `<button class="btn btn-ghost" id="courrierCancelBtn">Annuler</button><button class="btn btn-primary" id="courrierSaveBtn"><i class="fas fa-save"></i> Imprimer & Sauver</button>`,
      wide: true,
    });
    document.getElementById('courrierCancelBtn')?.addEventListener('click', closeModal);
    document.getElementById('courrierSaveBtn')?.addEventListener('click', () => {
      const type = document.getElementById('courrierType').value;
      const contenu = document.getElementById('courrierContent').value;
      addConsultation(patientId, { titre: type, contenu, type: 'Courrier' });
      closeModal(); showToast(`${type} enregistré et imprimé`, 'success'); navigateFn('patient/'+patientId);
    });
  });

  // Règlement
  document.getElementById('newReglementBtn')?.addEventListener('click', () => {
    showModal({
      title: 'Nouveau règlement',
      body: `
        <div class="form-row">
          <div class="form-group"><label class="form-label">Acte</label>
            <select class="form-control" id="reglActe"><option value="G(S)">Consultation G — 200 DH</option><option value="GS">Suivi grossesse — 300 DH</option><option value="COE">Enfant &lt; 6 ans — 200 DH</option><option value="VG">Visite domicile — 400 DH</option></select>
          </div>
          <div class="form-group"><label class="form-label">Mode de paiement</label>
            <select class="form-control" id="reglMode"><option>CB</option><option>Chèque</option><option>Espèces</option><option>Tiers payant</option></select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group"><label class="form-label">Montant (DH)</label><input type="number" class="form-control" id="reglMontant" value="200" step="10" /></div>
          <div class="form-group"><label class="form-label">Dépassement (DH)</label><input type="number" class="form-control" id="reglDep" value="0" step="10" /></div>
        </div>
      `,
      footer: `<button class="btn btn-ghost" id="reglCancelBtn">Annuler</button><button class="btn btn-primary" id="reglSaveBtn"><i class="fas fa-save"></i> Enregistrer</button>`,
    });
    document.getElementById('reglCancelBtn')?.addEventListener('click', closeModal);
    document.getElementById('reglSaveBtn')?.addEventListener('click', () => { closeModal(); showToast('Règlement enregistré', 'success'); });
  });

  // Import document
  const importHandler = () => {
    showModal({
      title: 'Importer un document',
      body: `
        <div class="form-group"><label class="form-label">Type de document</label>
          <select class="form-control"><option>Résultat biologie</option><option>Compte-rendu imagerie</option><option>Courrier reçu</option><option>Autre</option></select>
        </div>
        <div class="form-group"><label class="form-label">Fichier</label>
          <div style="border:2px dashed var(--border-color);border-radius:var(--border-radius);padding:40px;text-align:center;cursor:pointer;transition:all 0.2s ease;">
            <i class="fas fa-cloud-upload-alt" style="font-size:2rem;color:var(--text-muted);opacity:0.4;display:block;margin-bottom:8px;"></i>
            <p class="text-muted text-sm">Glissez un fichier ici ou cliquez pour parcourir</p>
            <input type="file" class="form-control" style="padding:8px;margin-top:12px;" />
          </div>
        </div>
        <div class="form-group"><label class="form-label">Commentaire</label><input type="text" class="form-control" placeholder="Description du document" /></div>
      `,
      footer: `<button class="btn btn-ghost" id="importCancelBtn">Annuler</button><button class="btn btn-primary" id="importSaveBtn"><i class="fas fa-upload"></i> Importer</button>`,
    });
    document.getElementById('importCancelBtn')?.addEventListener('click', closeModal);
    document.getElementById('importSaveBtn')?.addEventListener('click', () => { closeModal(); showToast('Document importé', 'success'); });
  };
  document.getElementById('importDocBtn')?.addEventListener('click', importHandler);
  document.getElementById('importDocTab')?.addEventListener('click', importHandler);

  // Edit patient
  document.getElementById('editPatientBtn')?.addEventListener('click', () => {
    const p = getPatient(patientId);
    showModal({
      title: 'Édition des données administratives',
      body: `
        <div class="form-row"><div class="form-group"><label class="form-label">Nom</label><input type="text" class="form-control" id="editLastname" value="${esc(p.lastname)}" /></div><div class="form-group"><label class="form-label">Prénom</label><input type="text" class="form-control" id="editFirstname" value="${esc(p.firstname)}" /></div></div>
        <div class="form-group"><label class="form-label">Email</label><input type="email" class="form-control" id="editEmail" value="${esc(p.personalEmail)}" /></div>
        <div class="form-row"><div class="form-group"><label class="form-label">Tél. fixe</label><input type="tel" class="form-control" id="editHomePhone" value="${esc(p.homePhone)}" /></div><div class="form-group"><label class="form-label">Tél. mobile</label><input type="tel" class="form-control" id="editMobilePhone" value="${esc(p.mobilePhone)}" /></div></div>
        <div class="form-group"><label class="form-label">Adresse</label><input type="text" class="form-control" id="editStreet" value="${esc((p.streetNumber||'')+' '+(p.street||''))}" /></div>
        <div class="form-row"><div class="form-group"><label class="form-label">Code postal</label><input type="text" class="form-control" id="editPostal" value="${esc(p.postalCodePerso)}" /></div><div class="form-group"><label class="form-label">Ville</label><input type="text" class="form-control" id="editCity" value="${esc(p.city)}" /></div></div>
        <div class="form-group"><label class="form-label">Notes</label><textarea class="form-control" id="editNotes">${esc(p.notes)}</textarea></div>
      `,
      footer: `<button class="btn btn-ghost" id="editCancelBtn">Annuler</button><button class="btn btn-primary" id="editSaveBtn"><i class="fas fa-save"></i> Enregistrer</button>`,
      wide: true,
    });
    document.getElementById('editCancelBtn')?.addEventListener('click', closeModal);
    document.getElementById('editSaveBtn')?.addEventListener('click', () => {
      updatePatient(patientId, { lastname:document.getElementById('editLastname').value.trim(), firstname:document.getElementById('editFirstname').value.trim(), personalEmail:document.getElementById('editEmail').value.trim(), homePhone:document.getElementById('editHomePhone').value.trim(), mobilePhone:document.getElementById('editMobilePhone').value.trim(), street:document.getElementById('editStreet').value.trim(), postalCodePerso:document.getElementById('editPostal').value.trim(), city:document.getElementById('editCity').value.trim(), notes:document.getElementById('editNotes').value.trim() });
      closeModal(); showToast('Patient mis à jour', 'success'); navigateFn('patient/'+patientId);
    });
  });

  // Delete patient
  document.getElementById('deletePatientBtn')?.addEventListener('click', () => {
    showModal({
      title: 'Supprimer le patient',
      body: '<p>Êtes-vous sûr de vouloir supprimer ce dossier ? Cette action est irréversible.</p>',
      footer: `<button class="btn btn-ghost" id="delCancelBtn">Annuler</button><button class="btn btn-danger" id="delConfirmBtn"><i class="fas fa-trash"></i> Supprimer</button>`,
    });
    document.getElementById('delCancelBtn')?.addEventListener('click', closeModal);
    document.getElementById('delConfirmBtn')?.addEventListener('click', () => { deletePatient(patientId); closeModal(); showToast('Patient supprimé','danger'); navigateFn('patients'); });
  });

  // New consultation
  document.getElementById('newConsultationBtn')?.addEventListener('click', () => {
    showModal({
      title: 'Nouvelle consultation',
      body: `
        <div class="form-group"><label class="form-label">Type</label><select class="form-control" id="consultType"><option>Consultation</option><option>Ordonnance</option><option>Biologie</option><option>Courrier</option></select></div>
        <div class="form-group"><label class="form-label">Titre</label><input type="text" class="form-control" id="consultTitle" placeholder="Motif de la consultation" /></div>
        <div class="form-group"><label class="form-label">Contenu</label><textarea class="form-control" id="consultContent" rows="6" placeholder="Notes…"></textarea></div>
      `,
      footer: `<button class="btn btn-ghost" id="consultCancelBtn">Annuler</button><button class="btn btn-primary" id="consultSaveBtn"><i class="fas fa-save"></i> Enregistrer</button>`,
    });
    document.getElementById('consultCancelBtn')?.addEventListener('click', closeModal);
    document.getElementById('consultSaveBtn')?.addEventListener('click', () => {
      const titre = document.getElementById('consultTitle').value.trim();
      if (!titre) { showToast('Le titre est obligatoire', 'warning'); return; }
      addConsultation(patientId, { titre, contenu: document.getElementById('consultContent').value.trim(), type: document.getElementById('consultType').value });
      closeModal(); showToast('Consultation enregistrée','success'); navigateFn('patient/'+patientId);
    });
  });

  // Biometrics edit
  document.getElementById('editBioBtn')?.addEventListener('click', () => {
    const p = getPatient(patientId);
    showModal({
      title: 'Saisir les mesures biométriques',
      body: `
        <div class="form-row"><div class="form-group"><label class="form-label">Poids (kg)</label><input type="number" class="form-control" id="bioPoids" value="${p.poids||''}" step="0.1" /></div><div class="form-group"><label class="form-label">Taille (cm)</label><input type="number" class="form-control" id="bioTaille" value="${p.taille||''}" /></div></div>
        <div class="form-group"><label class="form-label">Tension artérielle (ex: 12/8)</label><input type="text" class="form-control" id="bioTension" value="${p.tension||''}" placeholder="12/8" /></div>
      `,
      footer: `<button class="btn btn-ghost" id="bioCancelBtn">Annuler</button><button class="btn btn-primary" id="bioSaveBtn"><i class="fas fa-save"></i> Enregistrer</button>`,
    });
    document.getElementById('bioCancelBtn')?.addEventListener('click', closeModal);
    document.getElementById('bioSaveBtn')?.addEventListener('click', () => {
      updatePatient(patientId, { poids: parseFloat(document.getElementById('bioPoids').value)||null, taille: parseFloat(document.getElementById('bioTaille').value)||null, tension: document.getElementById('bioTension').value.trim()||null });
      closeModal(); showToast('Mesures enregistrées', 'success'); navigateFn('patient/'+patientId);
    });
  });

  // Add allergy
  document.getElementById('addAllergyBtn')?.addEventListener('click', () => {
    showModal({
      title: 'Ajouter une allergie',
      body: `<div class="form-group"><label class="form-label">Allergie</label><input type="text" class="form-control" id="newAllergy" placeholder="Ex: Pénicilline, Arachide…" /></div>`,
      footer: `<button class="btn btn-ghost" id="allergyCancelBtn">Annuler</button><button class="btn btn-primary" id="allergySaveBtn"><i class="fas fa-save"></i> Ajouter</button>`,
    });
    document.getElementById('allergyCancelBtn')?.addEventListener('click', closeModal);
    document.getElementById('allergySaveBtn')?.addEventListener('click', () => {
      const allergy = document.getElementById('newAllergy').value.trim();
      if (!allergy) return;
      const p = getPatient(patientId);
      const allergies = [...(p.allergies||[]), allergy];
      updatePatient(patientId, { allergies });
      closeModal(); showToast('Allergie ajoutée','success'); navigateFn('patient/'+patientId);
    });
  });

  // Add ATCD
  document.getElementById('addAtcdBtn')?.addEventListener('click', () => {
    showModal({
      title: 'Ajouter un antécédent',
      body: `<div class="form-group"><label class="form-label">Antécédent</label><input type="text" class="form-control" id="newAtcd" placeholder="Ex: Diabète type 2, Appendicectomie 2010…" /></div>`,
      footer: `<button class="btn btn-ghost" id="atcdCancelBtn">Annuler</button><button class="btn btn-primary" id="atcdSaveBtn"><i class="fas fa-save"></i> Ajouter</button>`,
    });
    document.getElementById('atcdCancelBtn')?.addEventListener('click', closeModal);
    document.getElementById('atcdSaveBtn')?.addEventListener('click', () => {
      const atcd = document.getElementById('newAtcd').value.trim();
      if (!atcd) return;
      const p = getPatient(patientId);
      const list = [...(p.atcd||[]), atcd];
      updatePatient(patientId, { atcd: list });
      closeModal(); showToast('Antécédent ajouté','success'); navigateFn('patient/'+patientId);
    });
  });

  // Add ALD
  document.getElementById('addAldBtn')?.addEventListener('click', () => {
    showModal({
      title: 'Déclarer une ALD',
      body: `<div class="form-group"><label class="form-label">ALD</label><select class="form-control" id="newAld"><option>ALD 1 - AVC invalidant</option><option>ALD 3 - Artériopathie</option><option>ALD 4 - Insuffisance cardiaque</option><option>ALD 8 - Diabète type 1 et 2</option><option>ALD 12 - HTA sévère</option><option>ALD 13 - Maladie coronaire</option><option>ALD 23 - Affection psychiatrique</option><option>ALD 30 - Tumeur maligne</option><option>ALD 31 - Hors liste</option></select></div>`,
      footer: `<button class="btn btn-ghost" id="aldCancelBtn">Annuler</button><button class="btn btn-primary" id="aldSaveBtn"><i class="fas fa-save"></i> Déclarer</button>`,
    });
    document.getElementById('aldCancelBtn')?.addEventListener('click', closeModal);
    document.getElementById('aldSaveBtn')?.addEventListener('click', () => {
      updatePatient(patientId, { ald: document.getElementById('newAld').value });
      closeModal(); showToast('ALD déclarée','success'); navigateFn('patient/'+patientId);
    });
  });
}
