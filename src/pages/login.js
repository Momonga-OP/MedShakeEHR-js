// Dr.Khalid.MED - Login Page with Credential Authentication
import { loginWithCredentials } from '../utils/store.js';
import { showToast } from '../components/modal.js';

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
            <div class="login-feature-item">
              <div class="login-feature-value">LAN</div>
              <div class="login-feature-label">Multi-poste</div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="login-right">
        <div class="login-form-container">
          <h2 class="login-title">Bienvenue</h2>
          <p class="login-subtitle">Sélectionnez votre profil pour vous connecter</p>
          
          <div class="login-section-label">CHOISIR UN PROFIL</div>
          
          <button class="login-role-btn login-role-doctor" id="loginDoctorBtn">
            <div class="login-role-icon doctor-icon">
              <i class="fas fa-user-md"></i>
            </div>
            <div class="login-role-info">
              <strong>Docteur</strong>
              <span class="login-role-desc">Accès complet au cabinet</span>
            </div>
            <i class="fas fa-chevron-right login-role-arrow"></i>
          </button>
          
          <button class="login-role-btn login-role-assistant" id="loginAssistantBtn">
            <div class="login-role-icon assistant-icon">
              <i class="fas fa-id-card"></i>
            </div>
            <div class="login-role-info">
              <strong>Assistante</strong>
              <span class="login-role-desc">Gestion des patients & RDV</span>
            </div>
            <i class="fas fa-chevron-right login-role-arrow"></i>
          </button>
          
          <div class="login-footer-links">
            <p><i class="fas fa-lock" style="opacity:0.4;margin-right:4px;"></i> Connexion sécurisée — données locales uniquement</p>
          </div>
        </div>
        
        <div class="login-copyright">
          © 2026 Dr.Khalid.MED. Tous droits réservés.
        </div>
      </div>
    </div>

    <!-- Login Credential Modal Overlay -->
    <div class="login-modal-overlay" id="loginModalOverlay">
      <div class="login-modal" id="loginModal">
        <button class="login-modal-close" id="loginModalClose">&times;</button>
        <div class="login-modal-icon" id="loginModalIcon">
          <i class="fas fa-user-md"></i>
        </div>
        <h3 class="login-modal-title" id="loginModalTitle">Connexion Docteur</h3>
        <p class="login-modal-subtitle" id="loginModalSubtitle">Entrez vos identifiants</p>
        
        <div class="login-modal-error" id="loginError" style="display:none;">
          <i class="fas fa-exclamation-triangle"></i>
          <span id="loginErrorText">Identifiant ou mot de passe incorrect</span>
        </div>
        
        <div class="login-field-group">
          <label class="login-field-label">
            <i class="fas fa-user"></i> Identifiant
          </label>
          <input type="text" class="login-field-input" id="loginUsername" placeholder="Votre identifiant" autocomplete="username" />
        </div>
        
        <div class="login-field-group">
          <label class="login-field-label">
            <i class="fas fa-lock"></i> Mot de passe
          </label>
          <div class="login-password-wrapper">
            <input type="password" class="login-field-input" id="loginPassword" placeholder="Votre mot de passe" autocomplete="current-password" />
            <button class="login-password-toggle" id="loginPasswordToggle" type="button">
              <i class="fas fa-eye"></i>
            </button>
          </div>
        </div>
        
        <button class="login-submit-btn" id="loginSubmitBtn">
          <i class="fas fa-sign-in-alt"></i> Se connecter
        </button>
      </div>
    </div>
  `;
}

export function initLogin(navigateFn) {
  const overlay = document.getElementById('loginModalOverlay');
  const modal = document.getElementById('loginModal');
  const modalIcon = document.getElementById('loginModalIcon');
  const modalTitle = document.getElementById('loginModalTitle');
  const modalSubtitle = document.getElementById('loginModalSubtitle');
  const usernameInput = document.getElementById('loginUsername');
  const passwordInput = document.getElementById('loginPassword');
  const errorDiv = document.getElementById('loginError');
  const errorText = document.getElementById('loginErrorText');
  const submitBtn = document.getElementById('loginSubmitBtn');

  let currentRole = '';

  function openModal(role, icon, title, subtitle, accentClass) {
    currentRole = role;
    modalIcon.innerHTML = `<i class="fas ${icon}"></i>`;
    modalIcon.className = 'login-modal-icon ' + accentClass;
    modalTitle.textContent = title;
    modalSubtitle.textContent = subtitle;
    modal.className = 'login-modal ' + accentClass;
    errorDiv.style.display = 'none';
    usernameInput.value = '';
    passwordInput.value = '';
    overlay.classList.add('active');
    modal.classList.add('active');
    setTimeout(() => usernameInput.focus(), 200);
  }

  function closeModal() {
    overlay.classList.remove('active');
    modal.classList.remove('active');
  }

  function doLogin() {
    const username = usernameInput.value.trim();
    const password = passwordInput.value;
    
    if (!username || !password) {
      errorDiv.style.display = 'flex';
      errorText.textContent = 'Veuillez remplir tous les champs';
      modal.classList.add('shake');
      setTimeout(() => modal.classList.remove('shake'), 500);
      return;
    }

    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Connexion...';
    submitBtn.disabled = true;

    setTimeout(() => {
      const result = loginWithCredentials(username, password);
      if (result.success) {
        closeModal();
        showToast(`Bienvenue, ${result.user.prenom} ${result.user.nom} !`, 'success');
        navigateFn('patients');
      } else {
        errorDiv.style.display = 'flex';
        errorText.textContent = result.error;
        modal.classList.add('shake');
        setTimeout(() => modal.classList.remove('shake'), 500);
        submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Se connecter';
        submitBtn.disabled = false;
        passwordInput.value = '';
        passwordInput.focus();
      }
    }, 400);
  }

  // Role buttons
  document.getElementById('loginDoctorBtn')?.addEventListener('click', () => {
    openModal('doctor', 'fa-user-md', 'Connexion Docteur', 'Accès complet au système médical', 'accent-doctor');
  });

  document.getElementById('loginAssistantBtn')?.addEventListener('click', () => {
    openModal('assistant', 'fa-id-card', 'Connexion Assistante', 'Gestion patients et rendez-vous', 'accent-assistant');
  });



  // Modal controls
  document.getElementById('loginModalClose')?.addEventListener('click', closeModal);
  overlay?.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
  submitBtn?.addEventListener('click', doLogin);
  passwordInput?.addEventListener('keypress', (e) => { if (e.key === 'Enter') doLogin(); });
  usernameInput?.addEventListener('keypress', (e) => { if (e.key === 'Enter') passwordInput.focus(); });

  // Password toggle
  document.getElementById('loginPasswordToggle')?.addEventListener('click', () => {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    document.getElementById('loginPasswordToggle').innerHTML = `<i class="fas ${isPassword ? 'fa-eye-slash' : 'fa-eye'}"></i>`;
  });
}
