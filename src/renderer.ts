import './index.css';
import { marked } from 'marked';
import DOMPurify from 'dompurify';

console.log('👋 Renderer process active');

// Injeksi HTML langsung
const app = document.getElementById('app');

// State
let apiKey = localStorage.getItem('gemini_api_key') || '';
const chatHistory: { role: string, parts: { text: string }[] }[] = [];

if (app) {
  // Render Initial Layout
  app.innerHTML = `
      <div id="main-layout">
        <!-- SIDEBAR -->
        <div id="sidebar">
           <div class="sidebar-header">
             <div class="user-profile-compact">
                <div class="avatar-small">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                </div>
                <div class="user-info-text">
                  <span class="user-name">Eka Revandi</span>
                  <span class="user-role">Premium User</span>
                </div>
                <button class="expand-profile-btn">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></svg>
                </button>
             </div>
           </div>
           
           <div class="sidebar-nav">
             <div class="nav-section">
                <div class="nav-item active">
                  <span class="icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></svg>
                  </span> 
                  Home
                </div>
                <div class="nav-item">
                  <span class="icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path><line x1="9" y1="10" x2="15" y2="10"></line><line x1="12" y1="7" x2="12" y2="13"></svg>
                  </span> 
                  New Chat
                </div>
                <div class="nav-item">
                  <span class="icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></svg>
                  </span> 
                  My Tasks
                </div>
                <div class="nav-item">
                  <span class="icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></svg>
                  </span> 
                  My Meetings
                </div>
                <div class="nav-item">
                  <span class="icon">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></svg>
                  </span> 
                  Saved Files
                </div>
             </div>

             <div class="nav-section mt-auto">
                <div class="nav-header">Today</div>
                <div class="nav-text-item">Research Assistance Request</div>
                <div class="nav-text-item">Summarizing Last Meeting</div>
             </div>
           </div>

           <div class="sidebar-footer">
             <div class="upgrade-card">
               <div class="upgrade-text">Only 5 AI reports left</div>
               <button class="upgrade-btn">Upgrade Now</button>
             </div>
             
             <div style="display: flex; gap: 8px;">
                <button id="theme-btn" class="sidebar-btn" title="Toggle Theme" style="flex: 1;">
                   <span class="icon">
                     <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></svg>
                   </span> Theme
                </button>
                <button id="settings-btn" class="sidebar-btn" title="Settings" style="flex: 1;">
                   <span class="icon">
                     <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12.22 2h-.44a2 2 0 0 1-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.47a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.39a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></circle><circle cx="12" cy="12" r="3"></svg>
                   </span> Settings
                </button>
             </div>
           </div>
        </div>
        <div id="sidebar-overlay" class="overlay hidden"></div>

        <!-- MAIN CONTENT AREA -->
        <div id="content-area">
          <div class="titlebar">
             <div class="app-title-mobile">
              <button id="hamburger-btn" class="hamburger-btn">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></svg>
              </button>
              <span class="logo-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="var(--primary)" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"></svg>
              </span>
            </div>
            <div class="window-controls">
              <button id="minimize-btn" class="control-btn minus" title="Minimize">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
              </button>
              <button id="maximize-btn" class="control-btn square" title="Maximize">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg>
              </button>
              <button id="close-btn" class="control-btn close" title="Close">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
          </div>
          
          <div class="dashboard-content">
            <div class="welcome-header">
              <h1>Welcome, Revan!</h1>
              <h2>How can I help you today?</h2>
            </div>

            <div class="dashboard-grid">
               <!-- Module 1: Recent Files -->
               <div class="card file-card">
                  <div class="card-header">
                    <h3>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></svg>
                      Previously viewed files
                    </h3>
                    <button class="more-btn">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></svg>
                    </button>
                  </div>
                  <div class="file-list">
                    <div class="file-item">
                      <span class="file-icon yellow">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#eab308" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>
                      </span> 
                      <span>Miro - Product Analytics</span>
                    </div>
                    <div class="file-item">
                      <span class="file-icon purple">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#a855f7" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></svg>
                      </span> 
                      <span>Figma - UX Research</span>
                    </div>
                    <div class="file-item">
                      <span class="file-icon red">
                         <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></svg>
                      </span> 
                      <span>R2 Strategic Goals.pdf</span>
                    </div>
                  </div>
               </div>

               <!-- Module 2: Meeting Summary -->
               <div class="card meeting-card">
                 <div class="card-header">
                   <h3>
                     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L12 3Z"></svg>
                     Summarize your last meeting
                   </h3>
                 </div>
                 <div class="meeting-preview">
                    <div class="avatar-group">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></svg>
                    </div>
                    <div class="meeting-details">
                      <h4>UX Strategy Meet up</h4>
                      <span>1 Apr 2025, 14:00 pm</span>
                    </div>
                 </div>
               </div>
               
               <!-- Module 3: Tasks -->
               <div class="card task-card">
                  <div class="card-header"><h3>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></svg>
                    Suggested Task</h3></div>
                  <div class="task-content">Conduct UX Research</div>
               </div>
               <div class="card task-card">
                  <div class="card-header"><h3>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></svg>
                    Suggested Task</h3></div>
                  <div class="task-content">Write a prospect email</div>
               </div>
            </div>
            
            <!-- Chat / Search Input Area -->
            <div class="floating-input-container">
               <div class="input-wrapper">
                 <button class="attach-btn">
                   <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                 </button>
                 <input type="text" id="prompt-input" placeholder="Ask or search for anything...">
                 <button id="send-btn" class="send-btn-round">
                   <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></svg>
                 </button>
               </div>
            </div>
            
            <!-- Messages Container (Hidden visually unless active, or integrated) -->
            <div id="chat-messages" class="chat-messages-hidden"></div> 
          </div>
        </div>
      </div>

      <!-- Settings Modal -->
      <div id="settings-modal" class="modal hidden">
        <div class="modal-content glass-card">
          <h2>Settings</h2>
          <p>Enter your Gemini API Key</p>
          <input type="password" id="api-key-input" placeholder="AIzaSy..." value="${apiKey}">
          <div class="modal-actions">
            <button id="save-key-btn" class="action-btn">Save</button>
            <button id="close-settings-btn" class="secondary-btn">Close</button>
          </div>
        </div>
      </div>

      <!-- Rate Limit Modal -->
      <div id="rate-limit-modal" class="modal hidden">
        <div class="modal-content rate-limit-card">
          <div class="rate-limit-icon">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></svg>
          </div>
          <h2>Whoa, Slow Down! <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"></path><path d="m12 15-3-3a22 22 0 0 1 2-15 22 22 0 0 1 15 2 22 22 0 0 1 1 15 22 22 0 0 1-15-2z"></path><path d="M5 12h1"></path><path d="M12 5v1"></svg></h2>
          <p class="rate-limit-message">You've hit your daily quota for the Gemini API.</p>
          <div class="rate-limit-details">
            <div class="detail-item">
              <span class="detail-label">Requests Used:</span>
              <span class="detail-value" id="requests-used">20/20</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Reset Time:</span>
              <span class="detail-value" id="reset-time">Tomorrow</span>
            </div>
          </div>
          <div class="rate-limit-suggestions">
            <h3><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-1 1.5-2 1.5-3.5 0-3-2.5-5.5-5.5-5.5S7 6 7 9c0 1.5.5 2.5 1.5 3.5.8.8 1.3 1.5 1.5 2.5"></path><path d="M9 18h6"></path><path d="M10 22h4"></svg> What You Can Do:</h3>
            <ul>
              <li>Wait for your quota to reset (usually 24 hours)</li>
              <li>Upgrade to a paid plan for more requests</li>
              <li>Try using a different API key</li>
            </ul>
          </div>
          <div class="modal-actions">
            <button id="close-rate-limit-btn" class="action-btn">Got It!</button>
          </div>
        </div>
      </div>
    `;

  // UI Elements
  const minimizeBtn = document.getElementById('minimize-btn');
  const maximizeBtn = document.getElementById('maximize-btn');
  const closeBtn = document.getElementById('close-btn');
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const sidebar = document.getElementById('sidebar');
  const sidebarOverlay = document.getElementById('sidebar-overlay');

  // --- Window Controls Logic ---
  if (minimizeBtn) {
    minimizeBtn.addEventListener('click', () => {
      (window as any).electronAPI.minimize();
    });
  }

  if (maximizeBtn) {
    maximizeBtn.addEventListener('click', () => {
      (window as any).electronAPI.maximize();
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      (window as any).electronAPI.close();
    });
  }

  const settingsBtn = document.getElementById('settings-btn');
  const themeBtn = document.getElementById('theme-btn'); // New button
  const settingsModal = document.getElementById('settings-modal');
  const saveKeyBtn = document.getElementById('save-key-btn');
  const closeSettingsBtn = document.getElementById('close-settings-btn');
  const apiKeyInput = document.getElementById('api-key-input') as HTMLInputElement;
  const sendBtn = document.getElementById('send-btn');
  const promptInput = document.getElementById('prompt-input') as HTMLInputElement;

  // Rate Limit Modal Elements
  const rateLimitModal = document.getElementById('rate-limit-modal');
  const closeRateLimitBtn = document.getElementById('close-rate-limit-btn');

  // Show Rate Limit Modal Function
  const showRateLimitModal = (errorMessage: string) => {
    if (rateLimitModal) {
      // Try to extract retry time from error message
      const retryMatch = errorMessage.match(/retry in ([\\d.]+)s/i);
      const retryTime = retryMatch ? Math.ceil(parseFloat(retryMatch[1])) : 60;

      const resetTimeEl = document.getElementById('reset-time');
      if (resetTimeEl) {
        if (retryTime < 120) {
          resetTimeEl.textContent = `In ${retryTime} seconds`;
        } else {
          resetTimeEl.textContent = 'Tomorrow';
        }
      }

      rateLimitModal.classList.remove('hidden');
    }
  };

  // Close Rate Limit Modal
  if (closeRateLimitBtn) {
    closeRateLimitBtn.addEventListener('click', () => {
      rateLimitModal?.classList.add('hidden');
    });
  }

  // --- Theme Logic ---
  const currentTheme = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', currentTheme);

  // Verify theme button exists
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const newTheme = current === 'dark' ? 'light' : 'dark';

      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
      console.log('Theme toggled to:', newTheme);
    });
  } else {
    console.error('Theme button not found!');
  }

  // --- Navigation Logic ---
  const navItems = document.querySelectorAll('.nav-item');
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      // Remove active from all
      navItems.forEach(nav => nav.classList.remove('active'));
      // Add to clicked
      item.classList.add('active');
    });
  });

  // --- Other Buttons Logic (Placeholders) ---
  const upgradeBtn = document.querySelector('.upgrade-btn');
  upgradeBtn?.addEventListener('click', () => {
    alert('Upgrade flow would start here!');
  });

  const moreBtns = document.querySelectorAll('.more-btn');
  moreBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation(); // Prevent card click
      alert('More options menu...');
    });
  });

  const expandProfileBtn = document.querySelector('.expand-profile-btn');
  expandProfileBtn?.addEventListener('click', () => {
    alert('Profile details...');
  });

  // --- Settings Logic ---
  if (settingsBtn) {
    settingsBtn.addEventListener('click', () => toggleModal(true));
  }

  const toggleModal = (show: boolean) => {
    if (settingsModal) {
      if (show) {
        settingsModal.classList.remove('hidden');
      } else {
        settingsModal.classList.add('hidden');
      }
    }
  };
  if (closeSettingsBtn) {
    closeSettingsBtn.addEventListener('click', () => toggleModal(false));
  }

  if (saveKeyBtn) {
    saveKeyBtn.addEventListener('click', () => {
      apiKey = apiKeyInput.value.trim();
      localStorage.setItem('gemini_api_key', apiKey);
      toggleModal(false);
      appendMessage('API Key saved!', 'model');
    });
  }

  // --- Sidebar Mobile Logic ---
  const toggleSidebar = () => {
    sidebar?.classList.toggle('open');
    sidebarOverlay?.classList.toggle('hidden');
  };

  hamburgerBtn?.addEventListener('click', toggleSidebar);
  sidebarOverlay?.addEventListener('click', toggleSidebar);

  // --- Utils for Code Blocks ---
  const addCopyButtons = (container: HTMLElement) => {
    const preTags = container.querySelectorAll('pre');
    preTags.forEach(pre => {
      // Only add if not already wrapped
      if (pre.parentElement?.classList.contains('code-block-wrapper')) return;

      const wrapper = document.createElement('div');
      wrapper.className = 'code-block-wrapper';
      pre.parentNode?.insertBefore(wrapper, pre);
      wrapper.appendChild(pre);

      const copyBtn = document.createElement('button');
      copyBtn.className = 'copy-code-btn';
      copyBtn.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
        Copy
      `;

      copyBtn.addEventListener('click', () => {
        const code = pre.querySelector('code')?.innerText || '';
        navigator.clipboard.writeText(code);
        copyBtn.innerHTML = `
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
          Copied!
        `;
        copyBtn.style.color = '#10b981';

        setTimeout(() => {
          copyBtn.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
            Copy
          `;
          copyBtn.style.color = '';
        }, 2000);
      });

      wrapper.appendChild(copyBtn);
    });
  };

  // --- Chat Logic ---
  const appendMessage = (text: string, sender: 'user' | 'model') => {
    const chatMessages = document.getElementById('chat-messages');
    const welcomeHeader = document.querySelector('.welcome-header');
    const dashboardGrid = document.querySelector('.dashboard-grid');

    if (chatMessages) {
      // Hide welcome and dashboard if showing for the first time
      if (chatMessages.classList.contains('chat-messages-hidden')) {
        chatMessages.classList.remove('chat-messages-hidden');
        chatMessages.classList.add('chat-messages-full');
        welcomeHeader?.classList.add('hidden');
        dashboardGrid?.classList.add('hidden');
      }

      const messageDiv = document.createElement('div');
      messageDiv.classList.add('message', sender);

      const bubble = document.createElement('div');
      bubble.classList.add('bubble');
      bubble.classList.add('markdown-content'); // Add markdown class for styling

      if (sender === 'model') {
        // Parse Markdown for AI
        const rawMarkup = marked.parse(text) as string;
        bubble.innerHTML = DOMPurify.sanitize(rawMarkup);
        // Add Copy buttons for code blocks
        requestAnimationFrame(() => addCopyButtons(bubble));
      } else {
        // User text - simple breaklines
        bubble.innerHTML = text.replace(/\n/g, '<br>');
      }

      messageDiv.appendChild(bubble);
      chatMessages.appendChild(messageDiv);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }
  };

  // --- Typing Indicator Logic ---
  const showTypingIndicator = () => {
    const chatMessages = document.getElementById('chat-messages');
    if (chatMessages) {
      chatMessages.classList.remove('chat-messages-hidden');
      const typingDiv = document.createElement('div');
      typingDiv.id = 'typing-indicator';
      typingDiv.classList.add('message', 'model');

      // Use the typing-dots style we added to index.css
      typingDiv.innerHTML = '<div class="typing-dots"><span></span><span></span><span></span></div>';

      chatMessages.appendChild(typingDiv);
      chatMessages.scrollTop = chatMessages.scrollHeight;
      return typingDiv;
    }
    return null;
  };

  const removeTypingIndicator = () => {
    const typingDiv = document.getElementById('typing-indicator');
    if (typingDiv) {
      typingDiv.remove();
    }
  };

  const sendMessage = async () => {
    const text = promptInput.value.trim();
    if (!text) return;
    if (!apiKey) {
      toggleModal(true);
      return;
    }

    // UI Updates
    appendMessage(text, 'user');
    promptInput.value = '';

    // Simulate thinking state
    showTypingIndicator(); // Show animation

    try {
      const response = await (window as any).electronAPI.chatSend({
        apiKey,
        message: text,
        history: chatHistory
      });

      removeTypingIndicator(); // Hide animation

      if (response.error) {
        // Check if it's a rate limit error
        if (response.error.includes('429') ||
          response.error.includes('Too Many Requests') ||
          response.error.includes('quota') ||
          response.error.includes('rate limit')) {
          showRateLimitModal(response.error);
        } else {
          appendMessage(`Error: ${response.error}`, 'model');
        }
      } else {
        appendMessage(response.text, 'model');
        chatHistory.push({ role: 'user', parts: [{ text }] });
        chatHistory.push({ role: 'model', parts: [{ text: response.text }] });
      }

    } catch (err: any) {
      removeTypingIndicator();

      // Check if it's a rate limit error
      const errorMsg = err.message || '';
      if (errorMsg.includes('429') ||
        errorMsg.includes('Too Many Requests') ||
        errorMsg.includes('quota') ||
        errorMsg.includes('rate limit')) {
        showRateLimitModal(errorMsg);
      } else {
        appendMessage(`Error: ${errorMsg}`, 'model');
      }
    }
  };

  sendBtn?.addEventListener('click', sendMessage);
  promptInput?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      sendMessage();
    }
  });

}
