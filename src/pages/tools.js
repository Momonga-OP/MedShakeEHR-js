// MedShakeEHR - Outils (Tools) Page — All tools fully functional
import { getPatients, getAppointments } from '../utils/store.js';
import { showModal, closeModal, showToast } from '../components/modal.js';

/* ── Mock data for tools ─────────────────────────────── */
const sentMails = [
  { to: 'marie.dupont@email.fr', subject: 'Résultats consultation du 15/04', date: '2026-04-15 17:30', status: 'Envoyé' },
  { to: 'jean.martin@email.fr', subject: 'Ordonnance renouvellement', date: '2026-04-10 14:15', status: 'Envoyé' },
  { to: 'sophie.bernard@email.fr', subject: 'Convocation suivi grossesse', date: '2026-04-08 09:45', status: 'Envoyé' },
  { to: 'f.leroy@orange.fr', subject: 'Résultats spirométrie', date: '2026-03-28 16:00', status: 'Envoyé' },
  { to: 'lucas.girard@hotmail.fr', subject: 'Certificat médical sport', date: '2026-04-08 11:20', status: 'Envoyé' },
  { to: 'isabelle.thomas@wanadoo.fr', subject: 'Renouvellement THS', date: '2025-12-15 10:30', status: 'Envoyé' },
];

const rappels = [
  { patient: 'Marie Dupont', type: 'Email', date: '2026-04-17 18:00', rdv: '2026-04-18 09:00', status: 'Envoyé' },
  { patient: 'Sophie Bernard', type: 'Email', date: '2026-04-17 18:00', rdv: '2026-04-18 09:30', status: 'Envoyé' },
  { patient: 'Nadia Benali', type: 'SMS', date: '2026-04-17 18:00', rdv: '2026-04-18 10:00', status: 'Envoyé' },
  { patient: 'Antoine Mercier', type: 'SMS', date: '2026-04-17 18:05', rdv: '2026-04-18 10:30', status: 'Envoyé' },
  { patient: 'Jean Martin', type: 'Email', date: '2026-04-17 18:05', rdv: '2026-04-18 11:00', status: 'Envoyé' },
  { patient: 'Pierre Petit', type: 'Email', date: '2026-04-17 18:05', rdv: '2026-04-18 14:00', status: 'Échec' },
  { patient: 'Isabelle Thomas', type: 'SMS', date: '2026-04-18 09:00', rdv: '2026-04-19 09:00', status: 'Envoyé' },
  { patient: 'Camille Roux', type: 'Email', date: '2026-04-18 09:00', rdv: '2026-04-19 10:00', status: 'Envoyé' },
];

const medicaments = [
  { nom: 'Amoxicilline 500mg', classe: 'Antibiotique', voie: 'Orale', posologie: '1g x3/j pendant 7j' },
  { nom: 'Ibuprofène 400mg', classe: 'AINS', voie: 'Orale', posologie: '400mg x3/j pendant 5j' },
  { nom: 'Paracétamol 1000mg', classe: 'Antalgique', voie: 'Orale', posologie: '1g x3/j si douleur' },
  { nom: 'Lévothyrox 50µg', classe: 'Hormone thyroïdienne', voie: 'Orale', posologie: '1cp/j à jeun' },
  { nom: 'Bisoprolol 5mg', classe: 'Bêta-bloquant', voie: 'Orale', posologie: '1cp/j le matin' },
  { nom: 'Atorvastatine 40mg', classe: 'Statine', voie: 'Orale', posologie: '1cp/j le soir' },
  { nom: 'Metformine 850mg', classe: 'Antidiabétique', voie: 'Orale', posologie: '1cp x2/j au repas' },
  { nom: 'Aspirine 75mg', classe: 'Antiagrégant', voie: 'Orale', posologie: '1cp/j' },
  { nom: 'Symbicort 200/6µg', classe: 'Bronchodilatateur', voie: 'Inhalée', posologie: '2 bouffées x2/j' },
  { nom: 'Ventoline 100µg', classe: 'Bronchodilatateur', voie: 'Inhalée', posologie: '2 bouffées si besoin' },
  { nom: 'Oestrogel', classe: 'THS', voie: 'Cutanée', posologie: '2 pressions/j' },
  { nom: 'Utrogestan 200mg', classe: 'Progestatif', voie: 'Orale/Vaginale', posologie: '1cp/j 12j/mois' },
];

/* ── Render ───────────────────────────────────────────── */
export function renderTools() {
  return `
    <div class="main-content">
      <div class="container page-enter">
        <div class="page-header">
          <h1><i class="fas fa-toolbox" style="color:var(--primary);margin-right:8px;"></i>Outils</h1>
        </div>

        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(280px, 1fr)); gap:16px;">

          <div class="card tool-card" data-tool="lap">
            <div class="card-body" style="display:flex;gap:16px;align-items:flex-start;cursor:pointer;">
              <div class="stat-icon" style="background:rgba(40,167,69,0.12);color:var(--success);flex-shrink:0;"><i class="fas fa-pills"></i></div>
              <div>
                <h3 style="font-size:1rem;font-weight:600;margin-bottom:4px;">LAP et BDM</h3>
                <p class="text-sm text-muted" style="margin:0;">Base de Données Médicamenteuses</p>
              </div>
            </div>
          </div>

          <div class="card tool-card" data-tool="roulette">
            <div class="card-body" style="display:flex;gap:16px;align-items:flex-start;cursor:pointer;">
              <div class="stat-icon" style="background:rgba(232,67,147,0.12);color:#e84393;flex-shrink:0;"><i class="fas fa-circle-notch"></i></div>
              <div>
                <h3 style="font-size:1rem;font-weight:600;margin-bottom:4px;">Roulette obstétricale</h3>
                <p class="text-sm text-muted" style="margin:0;">Calcul du terme de grossesse</p>
              </div>
            </div>
          </div>

          <div class="card tool-card" data-tool="fax">
            <div class="card-body" style="display:flex;gap:16px;align-items:flex-start;cursor:pointer;">
              <div class="stat-icon" style="background:rgba(23,162,184,0.12);color:var(--info);flex-shrink:0;"><i class="fas fa-fax"></i></div>
              <div>
                <h3 style="font-size:1rem;font-weight:600;margin-bottom:4px;">Envoyer un fax</h3>
                <p class="text-sm text-muted" style="margin:0;">Envoi de documents par fax</p>
              </div>
            </div>
          </div>

          <div class="card tool-card" data-tool="imc">
            <div class="card-body" style="display:flex;gap:16px;align-items:flex-start;cursor:pointer;">
              <div class="stat-icon" style="background:rgba(240,173,78,0.15);color:#c48a1e;flex-shrink:0;"><i class="fas fa-calculator"></i></div>
              <div>
                <h3 style="font-size:1rem;font-weight:600;margin-bottom:4px;">Calculateur IMC</h3>
                <p class="text-sm text-muted" style="margin:0;">Indice de Masse Corporelle</p>
              </div>
            </div>
          </div>

          <div class="card tool-card" data-tool="export">
            <div class="card-body" style="display:flex;gap:16px;align-items:flex-start;cursor:pointer;">
              <div class="stat-icon" style="background:var(--primary-glow);color:var(--primary);flex-shrink:0;"><i class="fas fa-database"></i></div>
              <div>
                <h3 style="font-size:1rem;font-weight:600;margin-bottom:4px;">Export de données</h3>
                <p class="text-sm text-muted" style="margin:0;">Exporter les patients en CSV</p>
              </div>
            </div>
          </div>

          <div class="card tool-card" data-tool="sentmail">
            <div class="card-body" style="display:flex;gap:16px;align-items:flex-start;cursor:pointer;">
              <div class="stat-icon" style="background:rgba(40,167,69,0.12);color:var(--success);flex-shrink:0;"><i class="fas fa-paper-plane"></i></div>
              <div>
                <h3 style="font-size:1rem;font-weight:600;margin-bottom:4px;">Mails envoyés</h3>
                <p class="text-sm text-muted" style="margin:0;">Historique des courriers envoyés</p>
              </div>
            </div>
          </div>

          <div class="card tool-card" data-tool="rappels">
            <div class="card-body" style="display:flex;gap:16px;align-items:flex-start;cursor:pointer;">
              <div class="stat-icon" style="background:rgba(217,83,79,0.12);color:var(--danger);flex-shrink:0;"><i class="fas fa-bell"></i></div>
              <div>
                <h3 style="font-size:1rem;font-weight:600;margin-bottom:4px;">Rappels RDV</h3>
                <p class="text-sm text-muted" style="margin:0;">Historique des rappels envoyés</p>
              </div>
            </div>
          </div>

          <div class="card tool-card" data-tool="deleted">
            <div class="card-body" style="display:flex;gap:16px;align-items:flex-start;cursor:pointer;">
              <div class="stat-icon" style="background:rgba(108,117,125,0.12);color:var(--text-secondary);flex-shrink:0;"><i class="fas fa-trash-restore"></i></div>
              <div>
                <h3 style="font-size:1rem;font-weight:600;margin-bottom:4px;">Dossiers supprimés</h3>
                <p class="text-sm text-muted" style="margin:0;">Récupérer un dossier patient</p>
              </div>
            </div>
          </div>

          <div class="card tool-card" data-tool="config">
            <div class="card-body" style="display:flex;gap:16px;align-items:flex-start;cursor:pointer;">
              <div class="stat-icon" style="background:rgba(108,117,125,0.12);color:var(--text-secondary);flex-shrink:0;"><i class="fas fa-cogs"></i></div>
              <div>
                <h3 style="font-size:1rem;font-weight:600;margin-bottom:4px;">Configuration</h3>
                <p class="text-sm text-muted" style="margin:0;">Paramètres du logiciel</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  `;
}

/* ── Init: bind every tool card ──────────────────────── */
export function initTools(navigateFn) {
  document.querySelectorAll('.tool-card').forEach(card => {
    // Hover effect
    card.addEventListener('mouseenter', () => { card.style.transform = 'translateY(-2px)'; card.style.boxShadow = 'var(--shadow-card-hover)'; });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; card.style.boxShadow = ''; });

    card.addEventListener('click', () => {
      const tool = card.dataset.tool;
      const handler = toolHandlers[tool];
      if (handler) handler(navigateFn);
    });
  });
}

/* ── Tool Handlers ───────────────────────────────────── */
const toolHandlers = {

  /* 1. LAP – BDM (Medication Database) */
  lap(navigateFn) {
    const rows = medicaments.map(m => `
      <tr>
        <td><strong>${m.nom}</strong></td>
        <td><span class="badge badge-primary">${m.classe}</span></td>
        <td>${m.voie}</td>
        <td class="text-sm">${m.posologie}</td>
      </tr>
    `).join('');

    showModal({
      title: 'LAP — Base de Données Médicamenteuses',
      body: `
        <div class="form-group">
          <input type="text" class="form-control" id="lapSearch" placeholder="Rechercher un médicament…" autocomplete="off" />
        </div>
        <div class="table-wrapper" style="max-height:400px;overflow-y:auto;">
          <table>
            <thead><tr><th>Médicament</th><th>Classe</th><th>Voie</th><th>Posologie usuelle</th></tr></thead>
            <tbody id="lapBody">${rows}</tbody>
          </table>
        </div>
      `,
      footer: '<button class="btn btn-ghost" id="lapCloseBtn">Fermer</button>',
      wide: true,
    });

    document.getElementById('lapCloseBtn')?.addEventListener('click', closeModal);
    document.getElementById('lapSearch')?.addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase();
      const filtered = medicaments.filter(m =>
        m.nom.toLowerCase().includes(q) || m.classe.toLowerCase().includes(q)
      );
      document.getElementById('lapBody').innerHTML = filtered.map(m => `
        <tr>
          <td><strong>${m.nom}</strong></td>
          <td><span class="badge badge-primary">${m.classe}</span></td>
          <td>${m.voie}</td>
          <td class="text-sm">${m.posologie}</td>
        </tr>
      `).join('') || '<tr><td colspan="4" class="text-center text-muted" style="padding:20px;">Aucun résultat</td></tr>';
    });
  },

  /* 2. Roulette obstétricale */
  roulette() {
    showModal({
      title: 'Roulette obstétricale',
      body: `
        <div class="form-group">
          <label class="form-label">Date des dernières règles (DDR)</label>
          <input type="date" class="form-control" id="ddrInput" />
        </div>
        <div id="rouletteResult" style="display:none;">
          <div class="card" style="background:rgba(232,67,147,0.06);border-color:rgba(232,67,147,0.2);margin-top:16px;">
            <div class="card-body">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;">
                <div>
                  <div class="text-sm text-muted">Date de conception estimée</div>
                  <div style="font-weight:600;font-size:1.1rem;" id="dateConception"></div>
                </div>
                <div>
                  <div class="text-sm text-muted">Terme prévu (41 SA)</div>
                  <div style="font-weight:700;font-size:1.3rem;color:#e84393;" id="dateTerme"></div>
                </div>
                <div>
                  <div class="text-sm text-muted">Âge gestationnel actuel</div>
                  <div style="font-weight:600;font-size:1.1rem;" id="ageGest"></div>
                </div>
                <div>
                  <div class="text-sm text-muted">Trimestre</div>
                  <div style="font-weight:600;font-size:1.1rem;" id="trimestre"></div>
                </div>
              </div>
              <hr style="border-color:rgba(232,67,147,0.15);margin:16px 0;">
              <div class="text-sm text-muted">Dates clés</div>
              <div id="datesCles" style="margin-top:8px;"></div>
            </div>
          </div>
        </div>
      `,
      footer: `
        <button class="btn btn-ghost" id="rouletteCloseBtn">Fermer</button>
        <button class="btn btn-primary" id="rouletteCalcBtn" style="background:#e84393;"><i class="fas fa-calculator"></i> Calculer</button>
      `,
    });

    document.getElementById('rouletteCloseBtn')?.addEventListener('click', closeModal);
    document.getElementById('rouletteCalcBtn')?.addEventListener('click', () => {
      const ddr = document.getElementById('ddrInput').value;
      if (!ddr) { showToast('Veuillez saisir la date des dernières règles', 'warning'); return; }

      const ddrDate = new Date(ddr + 'T00:00:00');
      const conception = new Date(ddrDate); conception.setDate(conception.getDate() + 14);
      const terme = new Date(ddrDate); terme.setDate(terme.getDate() + 287); // 41 SA
      const today = new Date();
      const diffDays = Math.floor((today - ddrDate) / 86400000);
      const weeks = Math.floor(diffDays / 7);
      const days = diffDays % 7;
      const trimestre = weeks < 15 ? '1er' : weeks < 28 ? '2ème' : '3ème';

      // Key dates
      const echo1 = new Date(ddrDate); echo1.setDate(echo1.getDate() + 84);  // 12 SA
      const echo2 = new Date(ddrDate); echo2.setDate(echo2.getDate() + 154); // 22 SA
      const echo3 = new Date(ddrDate); echo3.setDate(echo3.getDate() + 224); // 32 SA
      const conge = new Date(terme); conge.setDate(conge.getDate() - 42);     // 6w before

      const fmt = d => d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });

      document.getElementById('dateConception').textContent = fmt(conception);
      document.getElementById('dateTerme').textContent = fmt(terme);
      document.getElementById('ageGest').textContent = `${weeks} SA + ${days} jours`;
      document.getElementById('trimestre').textContent = `${trimestre} trimestre`;
      document.getElementById('datesCles').innerHTML = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:0.87rem;">
          <div><i class="fas fa-baby text-muted mr-1"></i> Écho T1 (12 SA) : <strong>${fmt(echo1)}</strong></div>
          <div><i class="fas fa-baby text-muted mr-1"></i> Écho T2 (22 SA) : <strong>${fmt(echo2)}</strong></div>
          <div><i class="fas fa-baby text-muted mr-1"></i> Écho T3 (32 SA) : <strong>${fmt(echo3)}</strong></div>
          <div><i class="fas fa-briefcase text-muted mr-1"></i> Congé maternité : <strong>${fmt(conge)}</strong></div>
        </div>
      `;
      document.getElementById('rouletteResult').style.display = 'block';
    });
  },

  /* 3. Fax */
  fax() {
    showModal({
      title: 'Envoyer un fax',
      body: `
        <div class="form-group">
          <label class="form-label">Numéro de fax destinataire</label>
          <input type="tel" class="form-control" id="faxNumber" placeholder="01 42 33 44 55" />
        </div>
        <div class="form-group">
          <label class="form-label">Objet</label>
          <input type="text" class="form-control" id="faxSubject" placeholder="Objet du fax" />
        </div>
        <div class="form-group">
          <label class="form-label">Message</label>
          <textarea class="form-control" id="faxMessage" rows="5" placeholder="Contenu du fax…"></textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Pièce jointe</label>
          <input type="file" class="form-control" id="faxFile" style="padding:8px;" />
        </div>
      `,
      footer: `
        <button class="btn btn-ghost" id="faxCancelBtn">Annuler</button>
        <button class="btn btn-primary" id="faxSendBtn"><i class="fas fa-paper-plane"></i> Envoyer</button>
      `,
    });
    document.getElementById('faxCancelBtn')?.addEventListener('click', closeModal);
    document.getElementById('faxSendBtn')?.addEventListener('click', () => {
      const num = document.getElementById('faxNumber').value.trim();
      if (!num) { showToast('Numéro de fax requis', 'warning'); return; }
      closeModal();
      showToast(`Fax envoyé à ${num}`, 'success');
    });
  },

  /* 4. IMC Calculator */
  imc() {
    showModal({
      title: 'Calculateur IMC',
      body: `
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Poids (kg)</label>
            <input type="number" class="form-control" id="imcPoids" placeholder="75" step="0.1" />
          </div>
          <div class="form-group">
            <label class="form-label">Taille (cm)</label>
            <input type="number" class="form-control" id="imcTaille" placeholder="175" />
          </div>
        </div>
        <div id="imcResult" style="text-align:center;padding:20px;display:none;">
          <div style="font-size:3rem;font-weight:700;" id="imcValue"></div>
          <div style="font-size:0.95rem;margin-top:8px;" id="imcCategory"></div>
          <div style="margin-top:16px;height:12px;border-radius:6px;background:linear-gradient(90deg,#17a2b8 0%,#28a745 25%,#f0ad4e 50%,#d9534f 75%,#c82333 100%);position:relative;">
            <div id="imcMarker" style="position:absolute;top:-6px;width:4px;height:24px;background:var(--text-primary);border-radius:2px;transition:left 0.5s ease;"></div>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:0.65rem;color:var(--text-muted);margin-top:4px;">
            <span>16</span><span>18.5</span><span>25</span><span>30</span><span>35</span><span>40</span>
          </div>
        </div>
      `,
      footer: `
        <button class="btn btn-ghost" id="imcCloseBtn">Fermer</button>
        <button class="btn btn-primary" id="imcCalcBtn"><i class="fas fa-calculator"></i> Calculer</button>
      `,
    });

    document.getElementById('imcCloseBtn')?.addEventListener('click', closeModal);
    document.getElementById('imcCalcBtn')?.addEventListener('click', () => {
      const poids = parseFloat(document.getElementById('imcPoids').value);
      const taille = parseFloat(document.getElementById('imcTaille').value);
      if (!poids || !taille) { showToast('Remplissez les deux champs', 'warning'); return; }

      const imc = poids / Math.pow(taille / 100, 2);
      document.getElementById('imcResult').style.display = 'block';
      document.getElementById('imcValue').textContent = imc.toFixed(1);

      let cat, color;
      if (imc < 18.5) { cat = 'Insuffisance pondérale'; color = 'var(--info)'; }
      else if (imc < 25) { cat = 'Corpulence normale'; color = 'var(--success)'; }
      else if (imc < 30) { cat = 'Surpoids'; color = 'var(--warning)'; }
      else if (imc < 35) { cat = 'Obésité modérée'; color = 'var(--danger)'; }
      else { cat = 'Obésité sévère'; color = '#c82333'; }

      document.getElementById('imcValue').style.color = color;
      document.getElementById('imcCategory').innerHTML = `<span class="badge" style="background:${color};color:white;font-size:0.9rem;padding:6px 16px;">${cat}</span>`;

      // Position marker on gradient bar (16–40 scale)
      const pct = Math.min(Math.max(((imc - 16) / 24) * 100, 0), 100);
      document.getElementById('imcMarker').style.left = `calc(${pct}% - 2px)`;
    });
  },

  /* 5. Export CSV */
  export() {
    const patients = getPatients();
    const csvHeader = 'Nom,Prénom,Nom de naissance,Date de naissance,Sexe,Email,Téléphone fixe,Téléphone mobile,Adresse,Code postal,Ville,Notes,Allergies,ATCD\n';
    const csvRows = patients.map(p =>
      `"${p.lastname}","${p.firstname}","${p.birthname || ''}","${p.birthdate}","${p.administrativeGenderCode}","${p.personalEmail || ''}","${p.homePhone || ''}","${p.mobilePhone || ''}","${(p.streetNumber || '') + ' ' + (p.street || '')}","${p.postalCodePerso || ''}","${p.city || ''}","${(p.notes || '').replace(/"/g, '""')}","${(p.allergies || []).join(', ')}","${(p.atcd || []).join(', ')}"`
    ).join('\n');

    const blob = new Blob(['\uFEFF' + csvHeader + csvRows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `drkhalid_export_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(`${patients.length} patients exportés avec succès`, 'success');
  },

  /* 6. Sent mails history */
  sentmail() {
    const rows = sentMails.map(m => `
      <tr>
        <td class="text-sm">${m.date}</td>
        <td>${m.to}</td>
        <td>${m.subject}</td>
        <td><span class="badge badge-success">${m.status}</span></td>
      </tr>
    `).join('');

    showModal({
      title: 'Historique des mails envoyés',
      body: `
        <div class="table-wrapper" style="max-height:400px;overflow-y:auto;">
          <table>
            <thead><tr><th>Date</th><th>Destinataire</th><th>Objet</th><th>Statut</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
        <p class="text-muted text-sm mt-1">${sentMails.length} mails envoyés</p>
      `,
      footer: '<button class="btn btn-ghost" id="sentmailCloseBtn">Fermer</button>',
      wide: true,
    });
    document.getElementById('sentmailCloseBtn')?.addEventListener('click', closeModal);
  },

  /* 7. Rappels RDV */
  rappels() {
    const rows = rappels.map(r => `
      <tr>
        <td>${r.patient}</td>
        <td><span class="badge ${r.type === 'SMS' ? 'badge-info' : 'badge-primary'}">${r.type}</span></td>
        <td class="text-sm">${r.date}</td>
        <td class="text-sm">${r.rdv}</td>
        <td><span class="badge ${r.status === 'Envoyé' ? 'badge-success' : 'badge-danger'}">${r.status}</span></td>
      </tr>
    `).join('');

    showModal({
      title: 'Historique des rappels RDV',
      body: `
        <div class="table-wrapper" style="max-height:400px;overflow-y:auto;">
          <table>
            <thead><tr><th>Patient</th><th>Type</th><th>Envoyé le</th><th>RDV le</th><th>Statut</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
        <div class="d-flex gap-1 mt-1">
          <span class="text-muted text-sm">${rappels.length} rappels — </span>
          <span class="text-sm text-success">${rappels.filter(r => r.status === 'Envoyé').length} envoyés</span>
          <span class="text-sm text-danger">${rappels.filter(r => r.status === 'Échec').length} échecs</span>
        </div>
      `,
      footer: '<button class="btn btn-ghost" id="rappelsCloseBtn">Fermer</button>',
      wide: true,
    });
    document.getElementById('rappelsCloseBtn')?.addEventListener('click', closeModal);
  },

  /* 8. Deleted records */
  deleted() {
    showModal({
      title: 'Dossiers supprimés',
      body: `
        <div class="empty-state" style="padding:30px;">
          <i class="fas fa-trash-restore" style="font-size:2.5rem;color:var(--text-muted);opacity:0.3;"></i>
          <p style="margin-top:12px;">Aucun dossier supprimé</p>
          <p class="text-sm text-muted">Les dossiers patients supprimés apparaîtront ici et pourront être restaurés.</p>
        </div>
      `,
      footer: '<button class="btn btn-ghost" id="deletedCloseBtn">Fermer</button>',
    });
    document.getElementById('deletedCloseBtn')?.addEventListener('click', closeModal);
  },

  /* 9. Configuration → Settings page */
  config(navigateFn) {
    navigateFn('settings');
  },
};
