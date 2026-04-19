// MedShakeEHR - Statistiques Page
import { getPatients, getAppointments } from '../utils/store.js';

function calcAge(birthdate) {
  const today = new Date();
  const birth = new Date(birthdate);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

export function renderStats() {
  const patients = getPatients();
  const appointments = getAppointments();

  // Compute stats
  const totalPatients = patients.length;
  const totalConsultations = patients.reduce((s, p) => s + (p.consultations?.length || 0), 0);
  const totalAppointments = appointments.length;

  // Gender distribution
  const femaleCount = patients.filter(p => p.administrativeGenderCode === 'F').length;
  const maleCount = patients.filter(p => p.administrativeGenderCode === 'M').length;
  const femalePct = totalPatients > 0 ? Math.round((femaleCount / totalPatients) * 100) : 0;
  const malePct = 100 - femalePct;

  // Age distribution
  const ageGroups = { '0-18': 0, '19-30': 0, '31-50': 0, '51-70': 0, '70+': 0 };
  patients.forEach(p => {
    const age = calcAge(p.birthdate);
    if (age <= 18) ageGroups['0-18']++;
    else if (age <= 30) ageGroups['19-30']++;
    else if (age <= 50) ageGroups['31-50']++;
    else if (age <= 70) ageGroups['51-70']++;
    else ageGroups['70+']++;
  });
  const maxAgeGroup = Math.max(...Object.values(ageGroups), 1);

  // City distribution
  const cities = {};
  patients.forEach(p => {
    if (p.city) {
      cities[p.city] = (cities[p.city] || 0) + 1;
    }
  });
  const sortedCities = Object.entries(cities).sort((a, b) => b[1] - a[1]);

  // Consultation types
  const consultTypes = {};
  patients.forEach(p => {
    (p.consultations || []).forEach(c => {
      consultTypes[c.type] = (consultTypes[c.type] || 0) + 1;
    });
  });

  // Monthly consultations (last 6 months)
  const monthlyData = {};
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = d.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' });
    monthlyData[key] = 0;
  }
  patients.forEach(p => {
    (p.consultations || []).forEach(c => {
      const d = new Date(c.date);
      const key = d.toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' });
      if (monthlyData.hasOwnProperty(key)) {
        monthlyData[key]++;
      }
    });
  });
  const maxMonthly = Math.max(...Object.values(monthlyData), 1);

  // Allergies stats
  const allergyCounts = {};
  patients.forEach(p => {
    (p.allergies || []).forEach(a => {
      allergyCounts[a] = (allergyCounts[a] || 0) + 1;
    });
  });
  const sortedAllergies = Object.entries(allergyCounts).sort((a, b) => b[1] - a[1]);

  return `
    <div class="main-content">
      <div class="container page-enter">
        <div class="page-header">
          <h1><i class="fas fa-chart-bar" style="color:var(--primary);margin-right:8px;"></i>Statistiques</h1>
        </div>

        <!-- Summary stats -->
        <div class="stats-grid" style="grid-template-columns: repeat(4, 1fr);">
          <div class="stat-card">
            <div class="stat-icon" style="background: var(--primary-glow); color: var(--primary);"><i class="fas fa-users"></i></div>
            <div class="stat-value">${totalPatients}</div>
            <div class="stat-label">Patients</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="background: rgba(40,167,69,0.12); color: var(--success);"><i class="fas fa-stethoscope"></i></div>
            <div class="stat-value">${totalConsultations}</div>
            <div class="stat-label">Consultations</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="background: rgba(23,162,184,0.12); color: var(--info);"><i class="fas fa-calendar-check"></i></div>
            <div class="stat-value">${totalAppointments}</div>
            <div class="stat-label">Rendez-vous</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon" style="background: rgba(240,173,78,0.15); color: #c48a1e;"><i class="fas fa-chart-line"></i></div>
            <div class="stat-value">${totalPatients > 0 ? (totalConsultations / totalPatients).toFixed(1) : 0}</div>
            <div class="stat-label">Moy. consultations/patient</div>
          </div>
        </div>

        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:20px;">

          <!-- Gender distribution -->
          <div class="card">
            <div class="card-header"><i class="fas fa-venus-mars text-muted mr-1"></i> Répartition par sexe</div>
            <div class="card-body">
              <div style="display:flex;align-items:center;gap:20px;">
                <div style="position:relative;width:120px;height:120px;">
                  <svg viewBox="0 0 36 36" style="transform:rotate(-90deg);width:120px;height:120px;">
                    <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none" stroke="var(--border-color-light)" stroke-width="3" />
                    <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none" stroke="#337ab7" stroke-width="3"
                          stroke-dasharray="${malePct}, 100" />
                    <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none" stroke="#e84393" stroke-width="3"
                          stroke-dasharray="${femalePct}, 100" stroke-dashoffset="-${malePct}" />
                  </svg>
                </div>
                <div>
                  <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
                    <div style="width:12px;height:12px;border-radius:50%;background:#337ab7;"></div>
                    <span>Hommes : <strong>${maleCount}</strong> (${malePct}%)</span>
                  </div>
                  <div style="display:flex;align-items:center;gap:8px;">
                    <div style="width:12px;height:12px;border-radius:50%;background:#e84393;"></div>
                    <span>Femmes : <strong>${femaleCount}</strong> (${femalePct}%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Age distribution -->
          <div class="card">
            <div class="card-header"><i class="fas fa-birthday-cake text-muted mr-1"></i> Répartition par âge</div>
            <div class="card-body">
              ${Object.entries(ageGroups).map(([range, count]) => `
                <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">
                  <span style="width:50px;font-size:0.82rem;font-weight:500;text-align:right;">${range}</span>
                  <div style="flex:1;height:24px;background:var(--bg-card-hover);border-radius:12px;overflow:hidden;">
                    <div style="width:${(count / maxAgeGroup) * 100}%;height:100%;background:linear-gradient(90deg,var(--primary),var(--primary-light));border-radius:12px;transition:width 0.6s ease;display:flex;align-items:center;justify-content:flex-end;padding-right:8px;">
                      ${count > 0 ? `<span style="color:white;font-size:0.75rem;font-weight:600;">${count}</span>` : ''}
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Monthly consultations -->
          <div class="card">
            <div class="card-header"><i class="fas fa-chart-bar text-muted mr-1"></i> Consultations par mois</div>
            <div class="card-body">
              <div style="display:flex;align-items:flex-end;gap:8px;height:160px;">
                ${Object.entries(monthlyData).map(([month, count]) => `
                  <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;">
                    <span style="font-size:0.75rem;font-weight:600;color:var(--text-primary);">${count}</span>
                    <div style="width:100%;height:${maxMonthly > 0 ? (count / maxMonthly) * 120 : 0}px;background:linear-gradient(180deg,var(--primary),var(--primary-dark));border-radius:6px 6px 0 0;min-height:4px;transition:height 0.6s ease;"></div>
                    <span style="font-size:0.65rem;color:var(--text-muted);text-align:center;white-space:nowrap;">${month}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>

          <!-- Consultation types -->
          <div class="card">
            <div class="card-header"><i class="fas fa-stethoscope text-muted mr-1"></i> Types de consultations</div>
            <div class="card-body">
              ${Object.entries(consultTypes).length > 0 ? Object.entries(consultTypes).map(([type, count]) => {
                const colors = { Consultation: 'var(--primary)', Ordonnance: 'var(--success)', Biologie: 'var(--info)', Courrier: 'var(--warning)' };
                const color = colors[type] || 'var(--text-muted)';
                return `
                  <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;">
                    <div style="width:12px;height:12px;border-radius:50%;background:${color};flex-shrink:0;"></div>
                    <span style="flex:1;font-size:0.9rem;">${type}</span>
                    <strong>${count}</strong>
                  </div>
                `;
              }).join('') : '<p class="text-muted text-sm">Aucune donnée</p>'}
            </div>
          </div>

          <!-- Top cities -->
          <div class="card">
            <div class="card-header"><i class="fas fa-map-marker-alt text-muted mr-1"></i> Répartition géographique</div>
            <div class="card-body">
              ${sortedCities.length > 0 ? sortedCities.map(([city, count], i) => `
                <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
                  <span class="badge badge-primary" style="min-width:24px;text-align:center;">${i + 1}</span>
                  <span style="flex:1;font-size:0.9rem;">${city}</span>
                  <strong>${count}</strong> <span class="text-muted text-sm">patient${count > 1 ? 's' : ''}</span>
                </div>
              `).join('') : '<p class="text-muted text-sm">Aucune donnée</p>'}
            </div>
          </div>

          <!-- Allergies -->
          <div class="card">
            <div class="card-header"><i class="fas fa-allergies text-muted mr-1"></i> Allergies recensées</div>
            <div class="card-body">
              ${sortedAllergies.length > 0 ? `
                <div class="d-flex gap-1 flex-wrap">
                  ${sortedAllergies.map(([allergy, count]) => `
                    <span class="tag tag-danger" style="font-size:0.82rem;padding:5px 12px;">
                      ${allergy} <strong>(${count})</strong>
                    </span>
                  `).join('')}
                </div>
              ` : '<p class="text-muted text-sm">Aucune allergie enregistrée</p>'}
            </div>
          </div>

        </div>
      </div>
    </div>
  `;
}

export function initStats(navigateFn) {
  // Stats page is mostly static, no special init needed
  // Animate bars on load
  setTimeout(() => {
    document.querySelectorAll('.card').forEach((card, i) => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(10px)';
      card.style.transition = `opacity 0.4s ease ${i * 0.05}s, transform 0.4s ease ${i * 0.05}s`;
      requestAnimationFrame(() => {
        card.style.opacity = '1';
        card.style.transform = 'translateY(0)';
      });
    });
  }, 50);
}
