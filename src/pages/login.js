// Dr.Khalid.MED - Login Page (TabibDoc Style)
import { loginAsDoctor, loginAsAssistant } from '../utils/store.js';

export function renderLogin() {
  return `
    <div class="login-page">
      <div class="login-left">
        <div class="login-branding">
          <div class="login-logo-wrapper">
            <svg class="login-logo-icon" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="48" height="48" rx="12" fill="#0d9488"/>
              <path d="M24 10v28M10 24h28" stroke="white" stroke-width="4" stroke-linecap="round"/>
              <circle cx="24" cy="24" r="8" stroke="white" stroke-width="2.5" fill="none"/>
            </svg>
          </div>
          <h1 class="login-brand-title">Dr.Khalid<span>.MED</span></h1>
          <p class="login-brand-subtitle">Système de gestion de cabinet médical<br>moderne et performant</p>
          
          <div class="login-features">
            <div class="login-feature-item">
              <div class="login-feature-value">100%</div>
              <div class="login-feature-label">Conforme RGPD</div>
            </div>
            <div class="login-feature-item">
              <div class="login-feature-value">24/7</div>
              <div class="login-feature-label">Disponibilité</div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="login-right">
        <div class="login-form-container">
          <h2 class="login-title">Bienvenue</h2>
          <p class="login-subtitle">Connectez-vous à votre compte</p>
          
          <div class="login-section-label">CONNEXION RAPIDE</div>
          
          <button class="login-role-btn login-role-doctor" id="loginDoctorBtn">
            <div class="login-role-icon doctor-icon">
              <i class="fas fa-user-md"></i>
            </div>
            <span>Se connecter en tant que <strong>Docteur</strong></span>
            <i class="fas fa-chevron-right login-role-arrow"></i>
          </button>
          
          <button class="login-role-btn login-role-assistant" id="loginAssistantBtn">
            <div class="login-role-icon assistant-icon">
              <i class="fas fa-id-card"></i>
            </div>
            <span>Se connecter en tant qu'<strong>Assistante</strong></span>
            <i class="fas fa-chevron-right login-role-arrow"></i>
          </button>
          
          <div class="login-footer-links">
            <p>Besoin d'aide ? <a href="#" class="login-link">Contactez le support</a></p>
          </div>
        </div>
        
        <div class="login-copyright">
          © 2026 Dr.Khalid.MED. Tous droits réservés.
        </div>
      </div>
    </div>
  `;
}

export function initLogin(navigateFn) {
  document.getElementById('loginDoctorBtn')?.addEventListener('click', () => {
    const btn = document.getElementById('loginDoctorBtn');
    btn.classList.add('loading');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>Connexion en cours…</span>';
    
    setTimeout(() => {
      loginAsDoctor();
      navigateFn('patients');
    }, 500);
  });

  document.getElementById('loginAssistantBtn')?.addEventListener('click', () => {
    const btn = document.getElementById('loginAssistantBtn');
    btn.classList.add('loading');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> <span>Connexion en cours…</span>';
    
    setTimeout(() => {
      loginAsAssistant();
      navigateFn('patients');
    }, 500);
  });
}
