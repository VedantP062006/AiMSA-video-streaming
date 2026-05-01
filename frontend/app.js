// AiMSA Video Streaming Platform — Global JS
// Handles auth state, toast notifications, sidebar active link

const API = '';  // Same origin (Express serves static files)

// ── Auth State ────────────────────────────────────────────────
async function checkAuth() {
    try {
        const res = await fetch('/api/auth/me', { credentials: 'include' });
        if (res.ok) {
            const user = await res.json();
            updateNavbar(user);
            return user;
        }
    } catch (_) { }
    updateNavbar(null);
    return null;
}

function updateNavbar(user) {
    const authArea = document.getElementById('nav-auth');
    if (!authArea) return;
    if (user) {
        authArea.innerHTML = `
      <span class="nav-user"><i class="fa-solid fa-circle-user"></i>${user.name}</span>
      <span class="nav-signout" onclick="signOut()"><i class="fa-solid fa-right-from-bracket"></i> Sign Out</span>
    `;
    } else {
        authArea.innerHTML = `<a href="/sign_in.html" class="nav-btn"><i class="fa-solid fa-right-to-bracket"></i> Sign In</a>`;
    }
}

async function signOut() {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    showToast('Signed out successfully', 'success');
    setTimeout(() => window.location.href = '/index.html', 1200);
}

// ── Toast ─────────────────────────────────────────────────────
function showToast(message, type = 'info') {
    let toast = document.getElementById('global-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'global-toast';
        toast.className = 'toast';
        document.body.appendChild(toast);
    }
    const icons = { success: 'fa-check-circle', error: 'fa-circle-xmark', info: 'fa-circle-info' };
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fa-solid ${icons[type] || 'fa-circle-info'}"></i> ${message}`;
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => toast.classList.remove('show'), 3500);
}

// ── Sidebar active link ───────────────────────────────────────
function setActiveSidebarLink() {
    const page = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.sidebar a').forEach(link => {
        const href = link.getAttribute('href') || '';
        if (href === page || (page === '' && href === 'index.html')) {
            link.classList.add('active');
        }
    });
}

// ── Global search ─────────────────────────────────────────────
function setupGlobalSearch() {
    const form = document.getElementById('nav-search-form');
    const input = document.getElementById('nav-search-input');
    if (!form || !input) return;
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = input.value.trim();
        if (q) window.location.href = `/videos.html?search=${encodeURIComponent(q)}`;
    });
}

// ── Theme State ───────────────────────────────────────────────
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
    }

    // Insert toggle button into navbar if not present
    const navRight = document.querySelector('.nav-right');
    if (navRight && !document.getElementById('theme-toggle-btn')) {
        const toggleBtn = document.createElement('button');
        toggleBtn.id = 'theme-toggle-btn';
        toggleBtn.className = 'theme-toggle';
        toggleBtn.title = 'Toggle Dark Mode';
        toggleBtn.innerHTML = `
            <div class="theme-toggle-knob">
                <i class="fa-solid fa-moon theme-toggle-icon"></i>
            </div>
        `;
        // Insert before nav-auth
        const navAuth = document.getElementById('nav-auth');
        if (navAuth) {
            navRight.insertBefore(toggleBtn, navAuth);
        } else {
            navRight.appendChild(toggleBtn);
        }

        toggleBtn.addEventListener('click', () => {
            // Add transition class to avoid flash on initial load but want it for click
            document.documentElement.classList.add('theme-transition');
            
            const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
            if (isDark) {
                document.documentElement.removeAttribute('data-theme');
                localStorage.setItem('theme', 'light');
            } else {
                document.documentElement.setAttribute('data-theme', 'dark');
                localStorage.setItem('theme', 'dark');
            }
        });
    }
}

// ── Init ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    checkAuth();
    setActiveSidebarLink();
    setupGlobalSearch();
});
