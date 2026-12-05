// scripts.js - Comportamiento compartido del curso

// Toggle navegación móvil
(function () {
  const toggleNav = document.querySelector('.toggle-nav');
  const nav = document.querySelector('.nav-links');
  if (toggleNav && nav) {
    toggleNav.addEventListener('click', () => {
      nav.classList.toggle('open');
      const expanded = nav.classList.contains('open');
      toggleNav.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    });
  }

  // Cerrar menú al hacer click en un enlace (móvil)
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      if (nav) nav.classList.remove('open');
    });
  });
})();

// Progreso con localStorage
const PROGRESS_KEY = 'curso-web-progreso-v1';

function getDefaultProgress() {
  return {
    modulo1: { leccion1: false, leccion2: false, leccion3: false, leccion4: false, leccion5: false, leccion6: false, leccion7: false, leccion8: false, leccion9: false, leccion10: false },
    modulo2: { leccion1: false, leccion2: false, leccion3: false, leccion4: false, leccion5: false, leccion6: false, leccion7: false, leccion8: false, leccion9: false, leccion10: false },
    modulo3: { leccion1: false, leccion2: false, leccion3: false, leccion4: false, leccion5: false, leccion6: false, leccion7: false, leccion8: false, leccion9: false, leccion10: false }
  };
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return getDefaultProgress();
    const parsed = JSON.parse(raw);
    // merge shallowly to keep structure if new keys added
    const base = getDefaultProgress();
    Object.keys(base).forEach(k => {
      if (parsed[k] && typeof parsed[k] === 'object') {
        base[k] = { ...base[k], ...parsed[k] };
      }
    });
    // preserve extra top-level keys (e.g., activities, checklist meta)
    Object.keys(parsed).forEach(k => {
      if (!(k in base)) base[k] = parsed[k];
    });
    return base;
  } catch (e) {
    return getDefaultProgress();
  }
}

function saveProgress(progress) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

function markLessonComplete(moduleKey, lessonKey) {
  const progress = loadProgress();
  if (progress[moduleKey] && Object.prototype.hasOwnProperty.call(progress[moduleKey], lessonKey)) {
    progress[moduleKey][lessonKey] = true;
    saveProgress(progress);
    renderProgress();
  }
}

function markCompleted(moduleName) {
  const progress = loadProgress();
  if (progress[moduleName]) {
    Object.keys(progress[moduleName]).forEach(k => progress[moduleName][k] = true);
    saveProgress(progress);
    renderProgress();
  }
}

function getModulePercent(progress, moduleKey) {
  const lessons = progress[moduleKey] || {};
  const keys = Object.keys(lessons);
  if (keys.length === 0) return 0;
  const done = keys.filter(k => lessons[k]).length;
  return Math.round((done / keys.length) * 100);
}

function getOverallPercent(progress) {
  const modules = ['modulo1', 'modulo2', 'modulo3'];
  let total = 0;
  let done = 0;
  modules.forEach(m => {
    const keys = Object.keys(progress[m] || {});
    total += keys.length;
    done += keys.filter(k => progress[m][k]).length;
  });
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

function renderProgress() {
  const progress = loadProgress();

  document.querySelectorAll('[data-progress-module]').forEach(el => {
    const moduleKey = el.getAttribute('data-progress-module');
    const pct = getModulePercent(progress, moduleKey);
    const bar = el.querySelector('.progress-bar');
    const label = el.querySelector('.progress-label');
    if (bar) bar.style.width = pct + '%';
    if (label) label.textContent = pct + '% completado';
  });

  const overall = getOverallPercent(progress);
  document.querySelectorAll('[data-overall-progress]').forEach(el => {
    el.textContent = overall + '%';
  });
  const overallBar = document.querySelector('[data-overall-bar]');
  if (overallBar) overallBar.style.width = overall + '%';

  document.querySelectorAll('[data-complete-lesson]').forEach(btn => {
    const moduleKey = btn.getAttribute('data-module');
    const lessonKey = btn.getAttribute('data-complete-lesson');
    if (progress[moduleKey] && progress[moduleKey][lessonKey]) {
      btn.textContent = 'Lección completada ✓';
      btn.disabled = true;
      btn.style.opacity = '0.8';
      btn.style.cursor = 'default';
    }
  });
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-complete-lesson]');
  if (!btn || btn.disabled) return;
  const moduleKey = btn.getAttribute('data-module');
  const lessonKey = btn.getAttribute('data-complete-lesson');
  markLessonComplete(moduleKey, lessonKey);
  showToast('Progreso guardado.');
});

// Quiz / activity helper
function checkAnswer(button, isCorrect, feedbackId, message) {
  const container = button.closest('.activity-card');
  if (container) {
    container.querySelectorAll('.option').forEach(opt => {
      opt.classList.remove('correct', 'incorrect');
      opt.setAttribute('aria-pressed', 'false');
    });
  }
  button.classList.add(isCorrect ? 'correct' : 'incorrect');
  button.setAttribute('aria-pressed', 'true');

  const feedback = document.getElementById(feedbackId);
  if (feedback) {
    feedback.className = 'feedback ' + (isCorrect ? 'success' : 'info');
    feedback.textContent = message;
    feedback.classList.remove('hidden');
  }

  if (isCorrect && container && container.dataset.activityId) {
    const progress = loadProgress();
    if (!progress.activities) progress.activities = {};
    progress.activities[container.dataset.activityId] = true;
    saveProgress(progress);
  }
}

window.checkAnswer = checkAnswer;
window.markCompleted = markCompleted;
window.markLessonComplete = markLessonComplete;

function showToast(message) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    toast.style.position = 'fixed';
    toast.style.bottom = '20px';
    toast.style.right = '20px';
    toast.style.background = '#103B70';
    toast.style.color = '#fff';
    toast.style.padding = '10px 14px';
    toast.style.borderRadius = '8px';
    toast.style.boxShadow = '0 8px 20px rgba(0,0,0,0.15)';
    toast.style.zIndex = '9999';
    toast.style.fontSize = '14px';
    toast.style.transition = 'opacity 0.2s';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.style.opacity = '1';
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => { toast.style.opacity = '0'; }, 1800);
}
window.showToast = showToast;

// Reset progress button
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-reset-progress]');
  if (!btn) return;
  const ok = window.confirm('¿Seguro que quieres reiniciar tu progreso? Esta acción no se puede deshacer.');
  if (!ok) return;
  localStorage.removeItem(PROGRESS_KEY);
  // reset checklists
  document.querySelectorAll('.checklist input[type="checkbox"]').forEach(cb => {
    cb.checked = false;
    if (cb.id) localStorage.removeItem(cb.id);
  });
  renderProgress();
  showToast('Progreso reiniciado.');
});

// Checklist persistence
document.addEventListener('change', (e) => {
  const cb = e.target.closest('.checklist input[type="checkbox"]');
  if (!cb || !cb.id) return;
  localStorage.setItem(cb.id, cb.checked ? '1' : '0');
});

function restoreChecklist() {
  document.querySelectorAll('.checklist input[type="checkbox"]').forEach(cb => {
    if (!cb.id) return;
    cb.checked = localStorage.getItem(cb.id) === '1';
  });
}

document.addEventListener('DOMContentLoaded', () => {
  renderProgress();
  restoreChecklist();
});
