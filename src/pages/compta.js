// Dr.Khalid.MED - Comptabilité / Facturation (DH Currency, TabibDoc Style)
import { getPatients, getAppointments, canAccess, getPayments, addPayment } from '../utils/store.js';
import { showModal, closeModal, showToast } from '../components/modal.js';

const memoTarifs = [
  { acte: 'Consultation générale', code: 'G(S)', prix: '200 DH' },
  { acte: 'Consultation spécialiste', code: 'CS', prix: '300 DH' },
  { acte: 'Suivi grossesse', code: 'GS', prix: '300 DH' },
  { acte: 'ECG', code: 'ECG', prix: '150 DH' },
  { acte: 'Consultation enfant', code: 'COE', prix: '200 DH' },
  { acte: 'Visite à domicile', code: 'VD', prix: '400 DH' },
  { acte: 'Certificat médical', code: 'CERT', prix: '100 DH' },
  { acte: 'Frottis cervical', code: 'FR', prix: '150 DH' },
];

export function renderCompta() {
  const payments = getPayments();
  const todayStr = new Date().toISOString().split('T')[0];
  const todayPayments = payments.filter(p => p.date === todayStr);
  const todayTotal = todayPayments.reduce((s, p) => s + (p.total || 0), 0);
  const allTotal = payments.reduce((s, p) => s + (p.total || 0), 0);
  const pending = payments.filter(p => p.status === 'En attente');
  const canCreate = canAccess('compta.create');

  return `
    <div class="main-content">
      <div class="container page-enter">
        <!-- TabibDoc Banner -->
        <div class="page-banner">
          <div>
            <h1>Facturation</h1>
            <p class="page-banner-sub">${payments.length} factures</p>
          </div>
          <div class="page-banner-actions" style="align-items:center;gap:20px;">
            <div style="text-align:center;">
              <div style="font-size:1.6rem;font-weight:700;">${payments.length}</div>
              <div style="font-size:0.75rem;opacity:0.8;">Avec solde</div>
            </div>
            <div style="text-align:center;">
              <div style="font-size:1.6rem;font-weight:700;">${allTotal.toLocaleString('fr-FR')} DH</div>
              <div style="font-size:0.75rem;opacity:0.8;">Reste à payer</div>
            </div>
            <button class="btn btn-ghost" style="border:1px solid rgba(255,255,255,0.3);color:white;">
              <i class="fas fa-download"></i> Exporter
            </button>
            ${canCreate ? `
              <button class="btn btn-new" id="newPaymentBtn">
                <i class="fas fa-plus"></i> Nouvelle facture
              </button>
            ` : ''}
          </div>
        </div>

        <!-- Rapport du jour -->
        <div class="card mb-3">
          <div class="card-body">
            <h3 style="font-size:1rem;font-weight:600;margin-bottom:4px;">
              <i class="fas fa-chart-line" style="color:var(--primary);margin-right:6px;"></i>
              Rapport du jour
            </h3>
            <p class="text-muted text-sm mb-2">${new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>

            <div class="stats-grid">
              <div class="stat-card">
                <div class="stat-info">
                  <div class="stat-label">TOTAL</div>
                  <div class="stat-value" style="color:var(--primary);">${todayTotal.toLocaleString('fr-FR')} DH</div>
                </div>
                <div class="stat-icon" style="background:var(--primary-glow);color:var(--primary);"><i class="fas fa-chart-line"></i></div>
              </div>
              <div class="stat-card accent-green">
                <div class="stat-info">
                  <div class="stat-label">ESPÈCES</div>
                  <div class="stat-value">${todayPayments.filter(p => p.mode === 'Espèces').reduce((s,p) => s + (p.total||0), 0).toLocaleString('fr-FR')} DH</div>
                </div>
                <div class="stat-icon" style="background:rgba(16,185,129,0.1);color:var(--success);"><i class="fas fa-coins"></i></div>
              </div>
              <div class="stat-card accent-blue">
                <div class="stat-info">
                  <div class="stat-label">CARTE</div>
                  <div class="stat-value">${todayPayments.filter(p => p.mode === 'CB').reduce((s,p) => s + (p.total||0), 0).toLocaleString('fr-FR')} DH</div>
                </div>
                <div class="stat-icon" style="background:rgba(6,182,212,0.1);color:var(--info);"><i class="fas fa-credit-card"></i></div>
              </div>
              <div class="stat-card accent-orange">
                <div class="stat-info">
                  <div class="stat-label">CONSULTATIONS</div>
                  <div class="stat-value">${todayPayments.length}</div>
                </div>
                <div class="stat-icon" style="background:rgba(249,115,22,0.1);color:var(--orange);"><i class="fas fa-stethoscope"></i></div>
              </div>
            </div>
          </div>
        </div>

        <!-- All payments -->
        <div class="card">
          <div class="card-header">
            <span><i class="fas fa-list text-muted mr-1"></i> Tous les règlements</span>
            <button class="btn btn-ghost btn-sm" id="memoTarifsBtn"><i class="fas fa-sticky-note"></i> Mémo tarifs</button>
          </div>
          <div class="card-body" style="padding:0;">
            ${renderPaymentsTable(payments, 'Aucun règlement enregistré')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderPaymentsTable(payments, emptyMsg) {
  if (payments.length === 0) {
    return `<div class="empty-state"><i class="fas fa-receipt"></i><p>${emptyMsg}</p></div>`;
  }

  return `
    <div class="table-wrapper" style="border:none;border-radius:0;">
      <table>
        <thead>
          <tr>
            <th>Patient</th>
            <th>Date</th>
            <th>Acte</th>
            <th style="text-align:right;">Total</th>
            <th>Mode</th>
            <th>Statut</th>
          </tr>
        </thead>
        <tbody>
          ${payments.map(p => `
            <tr>
              <td><strong>${p.patient_name || p.patient || ''}</strong></td>
              <td class="text-sm">${p.date}</td>
              <td>${p.acte || ''}</td>
              <td style="text-align:right;font-weight:600;">${(p.total || 0).toLocaleString('fr-FR')} DH</td>
              <td>${getModeIcon(p.mode)} ${p.mode}</td>
              <td><span class="badge badge-${p.status === 'Payé' ? 'success' : 'warning'}">${p.status}</span></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function getModeIcon(mode) {
  const icons = { 'CB': 'fa-credit-card', 'Chèque': 'fa-money-check', 'Espèces': 'fa-coins', 'Mutuelle': 'fa-building', 'Virement': 'fa-university' };
  return `<i class="fas ${icons[mode] || 'fa-money-bill'}" style="color:var(--text-muted);"></i>`;
}

export function initCompta(navigateFn) {
  // Memo tarifs
  document.getElementById('memoTarifsBtn')?.addEventListener('click', () => {
    showModal({
      title: 'Mémo tarifaire',
      body: `
        <div class="table-wrapper" style="max-height:400px;overflow-y:auto;">
          <table>
            <thead><tr><th>Acte</th><th>Code</th><th style="text-align:right;">Prix</th></tr></thead>
            <tbody>
              ${memoTarifs.map(t => `
                <tr>
                  <td>${t.acte}</td>
                  <td><span class="badge badge-primary">${t.code}</span></td>
                  <td style="text-align:right;font-weight:600;">${t.prix}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `,
      footer: '<button class="btn btn-ghost" id="memoCloseBtn">Fermer</button>',
      wide: true,
    });
    document.getElementById('memoCloseBtn')?.addEventListener('click', closeModal);
  });

  // New payment
  document.getElementById('newPaymentBtn')?.addEventListener('click', () => {
    const patients = getPatients();
    showModal({
      title: 'Nouvelle facture',
      body: `
        <div class="form-group">
          <label class="form-label">Patient</label>
          <select class="form-control" id="payPatient">
            ${patients.map(p => `<option value="${p.id}">${p.firstname} ${p.lastname}</option>`).join('')}
          </select>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Acte</label>
            <select class="form-control" id="payActe">
              ${memoTarifs.map(t => `<option value="${t.code}">${t.acte}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Mode de paiement</label>
            <select class="form-control" id="payMode">
              <option>Espèces</option><option>CB</option><option>Chèque</option><option>Mutuelle</option><option>Virement</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Montant (DH)</label>
            <input type="number" class="form-control" id="payBase" value="200" step="10" />
          </div>
        </div>
      `,
      footer: `
        <button class="btn btn-ghost" id="payCancelBtn">Annuler</button>
        <button class="btn btn-primary" id="paySaveBtn"><i class="fas fa-check"></i> Enregistrer</button>
      `,
    });
    document.getElementById('payCancelBtn')?.addEventListener('click', closeModal);
    document.getElementById('paySaveBtn')?.addEventListener('click', async () => {
      const patientId = document.getElementById('payPatient').value;
      const patients = getPatients();
      const patient = patients.find(p => p.id === parseInt(patientId));
      const patientName = patient ? `${patient.firstname} ${patient.lastname}` : 'Patient';
      const acteCode = document.getElementById('payActe').value;
      const acte = memoTarifs.find(t => t.code === acteCode);
      const total = parseFloat(document.getElementById('payBase').value) || 0;
      const mode = document.getElementById('payMode').value;

      await addPayment({
        patient_id: parseInt(patientId),
        patient_name: patientName,
        date: new Date().toISOString().split('T')[0],
        acte: acte ? acte.acte : acteCode,
        code: acteCode,
        base: total,
        depassement: 0,
        total: total,
        mode: mode,
        status: 'Pay\u00e9'
      });

      closeModal();
      showToast('Facture enregistr\u00e9e', 'success');
      navigateFn('compta');
    });
  });
}
