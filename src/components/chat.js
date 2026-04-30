import { getChatHistory, addChatMessage, getAuth } from '../utils/store.js';
import { showToast } from './modal.js';

export function renderChatWidget() {
  return `
    <div id="chatWidget" class="chat-widget minimized">
      <!-- Minimized State -->
      <button id="chatMinBtn" class="chat-min-btn btn btn-primary shadow">
        <i class="fas fa-comment-dots" style="font-size:1.2rem;"></i>
        <span class="chat-badge" id="chatBadge" style="display:none;">0</span>
      </button>

      <!-- Maximized State -->
      <div id="chatWindow" class="chat-window card shadow-lg" style="display:none;">
        <div class="chat-header d-flex justify-content-between align-items-center">
          <div class="d-flex align-items-center gap-2">
            <div class="chat-avatar"><i class="fas fa-user-nurse text-primary"></i></div>
            <div style="line-height:1.2;">
              <div style="font-weight:600;font-size:0.95rem;color:var(--text-dark);">Assistante</div>
              <div style="font-size:0.75rem;color:var(--success);">En ligne</div>
            </div>
          </div>
          <div class="d-flex gap-1">
            <button class="btn btn-ghost btn-sm" id="chatRingBtn" title="Sonner l'assistante" style="color:var(--orange);padding:4px 8px;">
              <i class="fas fa-bell"></i>
            </button>
            <button class="btn btn-ghost btn-sm" id="chatCloseBtn" style="color:var(--text-muted);padding:4px 8px;">
              <i class="fas fa-chevron-down"></i>
            </button>
          </div>
        </div>
        
        <div class="chat-messages" id="chatMessages">
          <!-- Rendered via JS -->
        </div>
        
        <div class="chat-input-area d-flex gap-2">
          <input type="text" id="chatInput" class="form-control" placeholder="Écrire un message..." autocomplete="off" style="border-radius:20px;" />
          <button class="btn btn-primary" id="chatSendBtn" style="border-radius:50%;width:40px;height:40px;padding:0;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
            <i class="fas fa-paper-plane" style="margin-left:-2px;"></i>
          </button>
        </div>
      </div>
    </div>
  `;
}

export function initChatWidget() {
  const minBtn = document.getElementById('chatMinBtn');
  const closeBtn = document.getElementById('chatCloseBtn');
  const windowEl = document.getElementById('chatWindow');
  const ringBtn = document.getElementById('chatRingBtn');
  const sendBtn = document.getElementById('chatSendBtn');
  const inputEl = document.getElementById('chatInput');
  const messagesEl = document.getElementById('chatMessages');

  if (!minBtn || !windowEl) return;

  function toggleChat() {
    const isMin = windowEl.style.display === 'none';
    if (isMin) {
      windowEl.style.display = 'flex';
      minBtn.style.display = 'none';
      renderMessages();
      inputEl.focus();
    } else {
      windowEl.style.display = 'none';
      minBtn.style.display = 'flex';
    }
  }

  minBtn.addEventListener('click', toggleChat);
  closeBtn.addEventListener('click', toggleChat);

  ringBtn.addEventListener('click', () => {
    // Play a gentle notification sound
    try {
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
      audio.volume = 0.5;
      audio.play().catch(e => console.log('Audio play prevented by browser policy'));
    } catch(e){}
    showToast("🔔 Appel à l'assistante envoyé !", 'success');
  });

  async function renderMessages() {
    const history = await getChatHistory();
    if (!history || history.length === 0) {
      messagesEl.innerHTML = `<div class="text-muted text-sm text-center" style="margin-top:40px;">Aucun message. Commencez la discussion.</div>`;
      return;
    }

    const currentUser = getAuth();
    const myRole = currentUser?.role === 'assistant' ? 'assistant' : 'doctor';

    messagesEl.innerHTML = history.map(m => {
      const isMe = m.sender === myRole;
      const time = new Date(m.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute:'2-digit' });
      return `
        <div class="chat-bubble-wrapper ${isMe ? 'me' : 'them'}">
          <div class="chat-bubble ${isMe ? 'me' : 'them'}">
            ${m.text.replace(/</g, "&lt;").replace(/>/g, "&gt;")}
          </div>
          <div class="chat-time">${time}</div>
        </div>
      `;
    }).join('');
    
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  async function sendMessage() {
    const text = inputEl.value.trim();
    if (!text) return;
    
    const currentUser = getAuth();
    const myRole = currentUser?.role === 'assistant' ? 'assistant' : 'doctor';

    await addChatMessage(myRole, text);
    inputEl.value = '';
    await renderMessages();
  }

  sendBtn.addEventListener('click', sendMessage);
  inputEl.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
  });
}
