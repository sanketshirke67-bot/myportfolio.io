// ========== TOAST ==========
function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  toast.addEventListener('click', () => toast.remove());
  container.appendChild(toast);
  setTimeout(() => { if (toast.parentNode) toast.remove(); }, 4000);
}

// ========== MOBILE MENU ==========
const hamburger = document.getElementById('hamburger');
const navLinks = document.querySelector('.nav-links');
if (hamburger) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('active');
  });
}
document.querySelectorAll('.nav-links a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger?.classList.remove('active');
    navLinks?.classList.remove('active');
  });
});

// ========== SMOOTH SCROLL ==========
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href').substring(1);
    if (targetId) {
      e.preventDefault();
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
    }
  });
});
document.getElementById('hero-btn')?.addEventListener('click', () => {
  document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
});

// ========== DARK MODE ==========
const toggleBtn = document.getElementById('theme-toggle');
const body = document.body;
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
let savedTheme = localStorage.getItem('theme');
if (!savedTheme) savedTheme = prefersDark ? 'dark' : 'light';
if (savedTheme === 'light') {
  body.classList.add('light-mode');
  toggleBtn.textContent = '☀️';
} else {
  body.classList.remove('light-mode');
  toggleBtn.textContent = '🌙';
}

function applyThemeToggle() {
  body.classList.toggle('light-mode');
  const isLight = body.classList.contains('light-mode');
  localStorage.setItem('theme', isLight ? 'light' : 'dark');
  toggleBtn.textContent = isLight ? '☀️' : '🌙';
  // Refresh circular skill ring colors
  document.querySelectorAll('.circular-progress').forEach(c => {
    const val = parseInt(c.querySelector('.skill-percent')?.textContent, 10) || 0;
    const deg = (val / 100) * 360;
    c.style.background = `conic-gradient(#e94560 ${deg}deg, ${isLight ? '#ddd' : '#333'} ${deg}deg)`;
  });
}
toggleBtn?.addEventListener('click', applyThemeToggle);

// ========== TYPING ANIMATION ==========
const typingText = document.querySelector('.typing-text');
const phrases = ["I build websites.", "I love coding.", "I learn every day.", "Welcome to my portfolio!"];
let phraseIdx = 0, charIdx = 0, deleting = false;
function typeEffect() {
  if (!typingText) return;
  const current = phrases[phraseIdx];
  if (deleting) {
    typingText.textContent = current.substring(0, charIdx - 1);
    charIdx--;
  } else {
    typingText.textContent = current.substring(0, charIdx + 1);
    charIdx++;
  }
  if (!deleting && charIdx === current.length) {
    deleting = true;
    setTimeout(typeEffect, 2000);
  } else if (deleting && charIdx === 0) {
    deleting = false;
    phraseIdx = (phraseIdx + 1) % phrases.length;
    setTimeout(typeEffect, 500);
  } else {
    setTimeout(typeEffect, deleting ? 50 : 100);
  }
}
typeEffect();

// ========== STATS COUNTER ==========
const statNumbers = document.querySelectorAll('.stat-number:not(#visitor-count)');
const statObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const target = entry.target;
      const targetNumber = parseInt(target.dataset.target, 10) || 0;
      let current = 0;
      const increment = targetNumber / 50;
      const interval = setInterval(() => {
        if (current < targetNumber) {
          current += increment;
          target.textContent = Math.floor(current);
        } else {
          target.textContent = targetNumber;
          clearInterval(interval);
        }
      }, 20);
      statObserver.unobserve(target);
    }
  });
}, { threshold: 0.5 });
statNumbers.forEach(stat => statObserver.observe(stat));

// ========== CIRCULAR SKILLS ==========
const circles = document.querySelectorAll('.circular-progress');
const circObs = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const targetPercent = parseInt(entry.target.dataset.progress, 10) || 0;
      const percentSpan = entry.target.querySelector('.skill-percent');
      let currentPercent = 0;
      const increment = targetPercent / 50;
      const interval = setInterval(() => {
        currentPercent += increment;
        const val = Math.min(Math.floor(currentPercent), targetPercent);
        percentSpan.textContent = val + '%';
        const deg = (val / 100) * 360;
        entry.target.style.background =
          `conic-gradient(#e94560 ${deg}deg, ${body.classList.contains('light-mode') ? '#ddd' : '#333'} ${deg}deg)`;
        if (val >= targetPercent) clearInterval(interval);
      }, 20);
      circObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });
circles.forEach(c => circObs.observe(c));

// ========== GITHUB PROJECTS ==========
const githubUsername = 'sanketshirke67-bot';
let allRepos = [], displayedCount = 6, currentFilter = 'all', currentSearch = '';
const projectsContainer = document.getElementById('github-projects');
const loadMoreBtn = document.getElementById('load-more-btn');
const searchInput = document.getElementById('project-search');

async function fetchGitHubRepos() {
  if (!projectsContainer) return;
  projectsContainer.innerHTML = '';
  for (let i = 0; i < 6; i++) {
    const sk = document.createElement('div');
    sk.className = 'skeleton-card';
    projectsContainer.appendChild(sk);
  }
  try {
    const res = await fetch(`https://api.github.com/users/${githubUsername}/repos?sort=updated&per_page=100`);
    if (!res.ok) throw new Error('GitHub fetch failed');
    allRepos = await res.json();
    displayedCount = 6;
    const heading = document.getElementById('projects-heading');
    if (heading) heading.textContent = `My GitHub Projects (${allRepos.length})`;
    applyFiltersAndRender();
    const syncTime = new Date();
    localStorage.setItem('lastProjectsSync', syncTime.toISOString());
    const lastSyncedDiv = document.getElementById('last-synced');
    if (lastSyncedDiv) lastSyncedDiv.textContent = `🔄 Last synced: ${syncTime.toLocaleString()}`;
    if (allRepos.length) {
      const sorted = [...allRepos].sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
      const latest = sorted[0];
      const daysAgo = Math.floor((Date.now() - new Date(latest.updated_at)) / 86400000);
      const latestDiv = document.getElementById('last-updated-repo');
      if (latestDiv) latestDiv.innerHTML =
        `📦 Most recent update: <strong>${latest.name}</strong> – ${daysAgo === 0 ? 'today' : `${daysAgo} day${daysAgo !== 1 ? 's' : ''} ago`}`;
    }
  } catch (e) {
    projectsContainer.innerHTML = '<div class="loader">Failed to load projects</div>';
  }
}

function filterRepos() {
  let filtered = allRepos;
  if (currentFilter !== 'all') filtered = filtered.filter(r => r.language === currentFilter);
  if (currentSearch) {
    const q = currentSearch.toLowerCase();
    filtered = filtered.filter(r =>
      r.name.toLowerCase().includes(q) ||
      (r.description && r.description.toLowerCase().includes(q)));
  }
  return filtered;
}

function renderProjects() {
  const filtered = filterRepos();
  const toDisplay = filtered.slice(0, displayedCount);
  if (toDisplay.length === 0) {
    projectsContainer.innerHTML = '<div class="loader">No projects match</div>';
    if (loadMoreBtn) loadMoreBtn.style.display = 'none';
    return;
  }
  projectsContainer.innerHTML = '';
  toDisplay.forEach(repo => {
    const card = document.createElement('div');
    card.classList.add('project-card');
    card.setAttribute('data-language', repo.language || 'Unknown');
    card.innerHTML =
      `<i class="fab fa-github"></i><h3>${repo.name}</h3><p>${repo.description || 'No description'}</p><a href="${repo.html_url}" target="_blank" rel="noopener">View on GitHub →</a>`;

    const badge = document.createElement('span');
    badge.className = 'lang-badge';
    badge.textContent = repo.language || 'Unknown';
    card.querySelector('h3').appendChild(badge);

    const commitDiv = document.createElement('div');
    commitDiv.className = 'last-commit-date';
    commitDiv.innerHTML = `<i class="far fa-calendar-alt"></i> ${new Date(repo.updated_at).toLocaleDateString()}`;
    card.appendChild(commitDiv);

    const detailsDiv = document.createElement('div');
    detailsDiv.className = 'project-details';
    detailsDiv.innerHTML =
      `⭐ ${repo.stargazers_count || 0} stars | 🍴 ${repo.forks_count || 0} forks<br>🕒 Updated: ${new Date(repo.updated_at).toLocaleString()}`;
    const toggleBtnEl = document.createElement('button');
    toggleBtnEl.textContent = '📋 Show details';
    toggleBtnEl.className = 'toggle-details-btn';
    toggleBtnEl.addEventListener('click', () => {
      detailsDiv.classList.toggle('show');
      toggleBtnEl.textContent = detailsDiv.classList.contains('show') ? '🔽 Hide details' : '📋 Show details';
    });
    card.appendChild(toggleBtnEl);
    card.appendChild(detailsDiv);

    card.addEventListener('dblclick', () => {
      window.open(repo.html_url, '_blank', 'noopener');
      showToast(`🔗 Opening ${repo.name}...`, 'success');
    });

    const h3 = card.querySelector('h3');
    h3.style.cursor = 'pointer';
    h3.addEventListener('click', (e) => {
      e.stopPropagation();
      navigator.clipboard?.writeText(repo.name)
        .then(() => showToast(`📋 Copied "${repo.name}"`, 'success'))
        .catch(() => showToast('Failed to copy', 'error'));
    });

    const quotes = [
      "💻 Code is poetry.",
      "🐛 First solve the problem, then write the code.",
      "⚡ Simplicity is the soul of efficiency.",
      "🔧 It works on my machine!",
      "📚 Any fool can write code that a computer understands. Good programmers write code that humans understand.",
      "🎯 Make it work, make it right, make it fast.",
      "🧠 The only way to learn a new programming language is by writing programs in it.",
      "🚀 Done is better than perfect.",
      "💡 Programming isn't about what you know; it's about what you can figure out.",
      "🌟 Code is like humor. When you have to explain it, it's bad."
    ];
    let hoverTimeout;
    card.addEventListener('mouseenter', () => {
      hoverTimeout = setTimeout(() => {
        showToast(quotes[Math.floor(Math.random() * quotes.length)], 'info');
      }, 500);
    });
    card.addEventListener('mouseleave', () => clearTimeout(hoverTimeout));

    projectsContainer.appendChild(card);
  });
  if (loadMoreBtn) loadMoreBtn.style.display = filtered.length > displayedCount ? 'inline-block' : 'none';
}

function applyFiltersAndRender() { displayedCount = 6; renderProjects(); }
function loadMore() {
  const filtered = filterRepos();
  if (displayedCount < filtered.length) { displayedCount += 6; renderProjects(); }
}

document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    applyFiltersAndRender();
  });
});
searchInput?.addEventListener('input', e => {
  currentSearch = e.target.value;
  applyFiltersAndRender();
});
loadMoreBtn?.addEventListener('click', loadMore);
fetchGitHubRepos();

// ========== RANDOM PROJECT ==========
function openRandomProject() {
  if (!allRepos.length) { showToast('Projects not loaded yet', 'error'); return; }
  const rand = allRepos[Math.floor(Math.random() * allRepos.length)];
  window.open(rand.html_url, '_blank', 'noopener');
  showToast(`🎲 Opening random: ${rand.name}`, 'success');
}
document.getElementById('random-project-btn')?.addEventListener('click', openRandomProject);

// ========== GITHUB ACTIVITY ==========
const repoInput = document.getElementById('repo-input');
const refreshBtn = document.getElementById('refresh-activity');
const demoPRs = { open: 3, closed: 7 };
const demoIssues = { open: 2, closed: 5 };
const demoReviews = { reviewed: 2, pending: 1 };

async function fetchGitHubActivity() {
  const repo = repoInput?.value.trim();
  if (!repo) return showToast('Enter owner/repo', 'error');
  const prOpenSpan = document.getElementById('pr-open');
  const prClosedSpan = document.getElementById('pr-closed');
  const prProgress = document.getElementById('pr-progress');
  const issuesOpenSpan = document.getElementById('issues-open');
  const issuesClosedSpan = document.getElementById('issues-closed');
  const issuesProgress = document.getElementById('issues-progress');
  const revReviewed = document.getElementById('review-reviewed');
  const revPending = document.getElementById('review-pending');
  const revProgress = document.getElementById('review-progress');
  [prOpenSpan, prClosedSpan, issuesOpenSpan, issuesClosedSpan, revReviewed, revPending]
    .forEach(el => { if (el) el.textContent = '...'; });
  try {
    const prsRaw = await fetch(`https://api.github.com/repos/${repo}/pulls?state=all&per_page=100`);
    const issuesRaw = await fetch(`https://api.github.com/repos/${repo}/issues?state=all&per_page=100`);
    const prs = await prsRaw.json();
    const issuesData = await issuesRaw.json();
    const issues = Array.isArray(issuesData) ? issuesData.filter(i => !i.pull_request) : [];
    let openPRs = Array.isArray(prs) ? prs.filter(p => p.state === 'open').length : 0;
    let closedPRs = Array.isArray(prs) ? prs.filter(p => p.state === 'closed').length : 0;
    let openIssues = issues.filter(i => i.state === 'open').length;
    let closedIssues = issues.filter(i => i.state === 'closed').length;
    const hasRealPRs = openPRs + closedPRs > 0;
    const hasRealIssues = openIssues + closedIssues > 0;
    if (!hasRealPRs) { openPRs = demoPRs.open; closedPRs = demoPRs.closed; }
    if (!hasRealIssues) { openIssues = demoIssues.open; closedIssues = demoIssues.closed; }
    prOpenSpan.textContent = openPRs;
    prClosedSpan.textContent = closedPRs;
    const prTotal = openPRs + closedPRs;
    prProgress.style.width = prTotal === 0 ? '0%' : ((closedPRs / prTotal) * 100) + '%';
    issuesOpenSpan.textContent = openIssues;
    issuesClosedSpan.textContent = closedIssues;
    const issuesTotal = openIssues + closedIssues;
    issuesProgress.style.width = issuesTotal === 0 ? '0%' : ((closedIssues / issuesTotal) * 100) + '%';
    let reviewed = 0, pending = 0;
    if (hasRealPRs) {
      const openPRList = prs.filter(p => p.state === 'open').slice(0, 30);
      if (openPRList.length > 0) {
        const reviewPromises = openPRList.map(async pr => {
          try {
            const revs = await (await fetch(pr.url + '/reviews')).json();
            return Array.isArray(revs) && revs.length > 0 ? 1 : 0;
          } catch (err) { return 0; }
        });
        const results = await Promise.all(reviewPromises);
        reviewed = results.reduce((a, b) => a + b, 0);
        pending = openPRList.length - reviewed;
      }
    } else {
      reviewed = demoReviews.reviewed;
      pending = demoReviews.pending;
    }
    revReviewed.textContent = reviewed;
    revPending.textContent = pending;
    revProgress.style.width = (reviewed + pending) === 0 ? '0%' : (reviewed / (reviewed + pending) * 100) + '%';
  } catch (e) {
    showToast('Error loading activity, using demo', 'error');
  }
}
refreshBtn?.addEventListener('click', fetchGitHubActivity);
fetchGitHubActivity();

// ========== TESTIMONIALS CAROUSEL ==========
const slides = document.querySelectorAll('.testimonial-card');
const slideContainer = document.querySelector('.carousel-slide');
const prevBtn = document.querySelector('.carousel-prev');
const nextBtn = document.querySelector('.carousel-next');
let carIndex = 0, carInterval;

function updateCarousel() {
  if (slideContainer && slides[0]) {
    slideContainer.style.transform = `translateX(-${carIndex * slides[0].clientWidth}px)`;
  }
}
function updateDots() {
  document.querySelectorAll('.dot').forEach((d, i) => d.classList.toggle('active', i === carIndex));
}
function createDots() {
  const dotsDiv = document.querySelector('.carousel-dots');
  if (!dotsDiv) return;
  dotsDiv.innerHTML = '';
  slides.forEach((_, i) => {
    const dot = document.createElement('span');
    dot.classList.add('dot');
    if (i === carIndex) dot.classList.add('active');
    dot.addEventListener('click', () => {
      clearInterval(carInterval);
      carIndex = i;
      updateCarousel();
      updateDots();
      startAutoSlide();
    });
    dotsDiv.appendChild(dot);
  });
}
function nextSlide() { carIndex = (carIndex + 1) % slides.length; updateCarousel(); updateDots(); }
function prevSlide() { carIndex = (carIndex - 1 + slides.length) % slides.length; updateCarousel(); updateDots(); }
function startAutoSlide() { carInterval = setInterval(nextSlide, 5000); }
prevBtn?.addEventListener('click', () => { clearInterval(carInterval); prevSlide(); startAutoSlide(); });
nextBtn?.addEventListener('click', () => { clearInterval(carInterval); nextSlide(); startAutoSlide(); });
window.addEventListener('resize', updateCarousel);
if (slides.length) { createDots(); updateCarousel(); startAutoSlide(); }

// ========== STREAK CALENDAR ==========
const STORAGE_KEY = 'workStreakData';
function getStreakData() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : { dates: [], lastUpdated: null };
}
function saveStreakData(data) { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }

function calculateStreak(dates) {
  if (!dates.length) return 0;
  const sorted = [...dates].sort();
  let streak = 0;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  for (let i = sorted.length - 1; i >= 0; i--) {
    const d = new Date(sorted[i]); d.setHours(0, 0, 0, 0);
    const diff = (today - d) / 86400000;
    if (diff === streak) streak++;
    else break;
  }
  return streak;
}

function renderCalendar() {
  const data = getStreakData();
  const today = new Date();
  const y = today.getFullYear(), m = today.getMonth();
  const firstDay = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const calDiv = document.getElementById('calendar');
  if (!calDiv) return;
  calDiv.innerHTML = '';
  ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].forEach(d => {
    const l = document.createElement('div');
    l.textContent = d;
    l.style.textAlign = 'center';
    l.style.fontWeight = 'bold';
    l.style.color = '#e94560';
    l.style.fontSize = '0.75rem';
    calDiv.appendChild(l);
  });
  for (let i = 0; i < firstDay; i++) calDiv.appendChild(document.createElement('div'));
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const worked = data.dates.includes(dateStr);
    const isToday = today.getDate() === d;
    const dayDiv = document.createElement('div');
    dayDiv.textContent = d;
    dayDiv.classList.add('calendar-day');
    if (worked) dayDiv.classList.add('worked');
    if (isToday) dayDiv.classList.add('today');
    calDiv.appendChild(dayDiv);
  }
  document.getElementById('current-streak').textContent = calculateStreak(data.dates);
  document.getElementById('total-days').textContent = data.dates.length;
}

function markToday() {
  const today = new Date();
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const data = getStreakData();
  if (!data.dates.includes(todayStr)) {
    data.dates.push(todayStr);
    data.lastUpdated = new Date().toISOString();
    saveStreakData(data);
    renderCalendar();
    showToast('🔥 Day marked! Streak updated.', 'success');
  } else {
    showToast('Already marked today', 'info');
  }
}
document.getElementById('mark-today-btn')?.addEventListener('click', markToday);

document.getElementById('export-streak-btn')?.addEventListener('click', () => {
  const data = getStreakData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `streak-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Exported streak data', 'success');
});

document.getElementById('reset-streak-btn')?.addEventListener('click', () => {
  if (confirm('⚠️ Are you sure you want to reset your entire streak data? This cannot be undone.')) {
    localStorage.removeItem(STORAGE_KEY);
    renderCalendar();
    showToast('🗑️ Streak data has been reset.', 'success');
  }
});
renderCalendar();

// ========== READING TIME ==========
function addReadingTimes() {
  document.querySelectorAll('.blog-card').forEach(card => {
    const p = card.querySelector('p:not(.blog-date):not(.reading-time)');
    if (p) {
      const words = p.textContent.trim().split(/\s+/).length;
      const mins = Math.max(1, Math.ceil(words / 200));
      const span = card.querySelector('.reading-time span');
      if (span) span.textContent = mins;
    }
  });
}
addReadingTimes();

// ========== VISIT MESSAGE ==========
(function updateVisitMessage() {
  const span = document.getElementById('visit-message');
  if (!span) return;
  let c = localStorage.getItem('portfolioVisitCount');
  if (c === null) {
    c = 1;
    span.textContent = '✨ Welcome! Thanks for visiting. ✨';
  } else {
    c = parseInt(c, 10) + 1;
    span.textContent = `👋 Welcome back! You've visited ${c} time${c !== 1 ? 's' : ''}.`;
  }
  localStorage.setItem('portfolioVisitCount', c);
})();

// ========== VISITOR COUNT (counterapi.dev + localStorage fallback) ==========
async function updateVisitorCount() {
  const vSpan = document.getElementById('visitor-count');
  if (!vSpan) return;
  let count = null;
  try {
    const res = await fetch('https://api.counterapi.dev/v1/sanket-portfolio/visitors/up');
    if (res.ok) {
      const data = await res.json();
      count = data.count ?? data.value ?? null;
    }
  } catch (e) { /* fall through */ }
  if (count === null) {
    count = parseInt(localStorage.getItem('portfolioVisitCount_local') || '0', 10) + 1;
    localStorage.setItem('portfolioVisitCount_local', count);
  }
  vSpan.textContent = count;
  const oldStatus = vSpan.parentElement.querySelector('.visitor-status');
  if (oldStatus) oldStatus.remove();
  const statusSpan = document.createElement('span');
  statusSpan.className = 'visitor-status';
  if (count < 100) statusSpan.classList.add('green');
  else if (count < 500) statusSpan.classList.add('yellow');
  else statusSpan.classList.add('red');
  vSpan.parentElement.appendChild(statusSpan);
}
updateVisitorCount();

// ========== COPY EMAIL & LINK ==========
document.getElementById('copy-email-btn')?.addEventListener('click', () => {
  navigator.clipboard?.writeText('sanketshirke67@gmail.com')
    .then(() => showToast('📧 Email copied!', 'success'))
    .catch(() => showToast('Failed to copy', 'error'));
});
document.getElementById('copy-link-btn')?.addEventListener('click', () => {
  navigator.clipboard?.writeText(window.location.href)
    .then(() => showToast('🔗 Link copied!', 'success'))
    .catch(() => showToast('Failed to copy', 'error'));
});

// ========== SHARE BUTTONS ==========
document.getElementById('share-twitter-btn')?.addEventListener('click', () => {
  const url = encodeURIComponent(window.location.href);
  const text = encodeURIComponent('Check out my portfolio built over 50 days of learning! 🚀');
  window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank', 'width=600,height=400');
});
document.getElementById('share-linkedin-btn')?.addEventListener('click', () => {
  const url = encodeURIComponent(window.location.href);
  window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank', 'width=600,height=400');
});

// ========== BACK TO TOP + PROGRESS RING + BARS ==========
const backBtn = document.getElementById('back-to-top');
const progressCircle = document.querySelector('.progress-ring-circle');
const radiusVal = 26;
const circum = 2 * Math.PI * radiusVal;
if (progressCircle) progressCircle.style.strokeDasharray = `${circum}`;

function setProgress(percent) {
  if (progressCircle) progressCircle.style.strokeDashoffset = circum - (percent / 100) * circum;
  const sp = document.querySelector('.scroll-percent');
  if (sp) sp.textContent = `${Math.floor(percent)}%`;
}

function onScrollUpdate() {
  if (backBtn) backBtn.style.display = window.scrollY > 300 ? 'flex' : 'none';
  const docH = document.documentElement.scrollHeight - window.innerHeight;
  const percent = docH > 0 ? (window.scrollY / docH) * 100 : 0;
  setProgress(percent);
  const rpBar = document.getElementById('reading-progress-bar');
  if (rpBar) rpBar.style.width = `${percent}%`;
  const npBar = document.getElementById('nav-progress-bar');
  if (npBar) npBar.style.width = `${percent}%`;
  const npText = document.getElementById('nav-progress-text');
  if (npText) npText.textContent = `${Math.floor(percent)}%`;
}
window.addEventListener('scroll', onScrollUpdate);
window.addEventListener('load', onScrollUpdate);
onScrollUpdate();

backBtn?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
document.querySelector('.scroll-progress')?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
document.querySelector('.nav-progress-container')?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ========== ACTIVE NAV LINK ==========
const sections = document.querySelectorAll('section[id]');
const navLinkElements = document.querySelectorAll('.nav-links a');
const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      navLinkElements.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
      });
    }
  });
}, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
sections.forEach(section => navObserver.observe(section));

// ========== PARTICLES ==========
const canvas = document.getElementById('particle-canvas');
if (canvas) {
  const ctx = canvas.getContext('2d');
  let particles = [];
  function resizeCanvas() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 3 + 1;
      this.speedX = (Math.random() - 0.5) * 1;
      this.speedY = (Math.random() - 0.5) * 1;
      this.color = `rgba(233, 69, 96, ${Math.random() * 0.5 + 0.2})`;
    }
    update() {
      this.x += this.speedX; this.y += this.speedY;
      if (this.x < 0) this.x = canvas.width;
      if (this.x > canvas.width) this.x = 0;
      if (this.y < 0) this.y = canvas.height;
      if (this.y > canvas.height) this.y = 0;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();
    }
  }
  function initParticles() { particles = []; for (let i = 0; i < 100; i++) particles.push(new Particle()); }
  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animateParticles);
  }
  initParticles();
  animateParticles();
}

// ========== CUSTOM CURSOR ==========
const cursor = document.querySelector('.cursor');
const cursorFollower = document.querySelector('.cursor-follower');
const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;
if (cursor && cursorFollower && !isTouchDevice) {
  document.addEventListener('mousemove', e => {
    cursor.style.left = e.clientX + 'px';
    cursor.style.top = e.clientY + 'px';
    cursorFollower.style.left = e.clientX + 'px';
    cursorFollower.style.top = e.clientY + 'px';
  });
  document.addEventListener('mouseleave', () => {
    cursor.style.display = 'none';
    cursorFollower.style.display = 'none';
  });
  document.addEventListener('mouseenter', () => {
    cursor.style.display = 'block';
    cursorFollower.style.display = 'block';
  });
  const interactiveSel = 'a, button, .project-card, .skill-card, .blog-card, .testimonial-card, .calendar-day, .filter-btn, .stat-item';
  function bindCursorHover(el) {
    if (el.dataset.cursorBound) return;
    el.dataset.cursorBound = '1';
    el.addEventListener('mouseenter', () => cursorFollower.classList.add('hover'));
    el.addEventListener('mouseleave', () => cursorFollower.classList.remove('hover'));
  }
  document.querySelectorAll(interactiveSel).forEach(bindCursorHover);
  const mo = new MutationObserver(() => {
    document.querySelectorAll('.project-card').forEach(bindCursorHover);
  });
  if (projectsContainer) mo.observe(projectsContainer, { childList: true });
}

// ========== KEYBOARD SHORTCUTS (single handler) ==========
document.addEventListener('keydown', (e) => {
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;

  const k = e.key.toLowerCase();

  if (k === 'd') {
    e.preventDefault(); applyThemeToggle();
    showToast('🌓 Dark mode toggled', 'success'); return;
  }
  if (e.key === '?' || (e.shiftKey && e.key === '/')) {
    e.preventDefault();
    showToast('⌨️ Shortcuts: D (dark mode), L (copy link), R (random project), F (focus search), T (top), H (home), A (about), S (skills), P (projects), C (contact), B (blog), G (GitHub activity), ? (this help)', 'info');
    return;
  }
  if (k === 'l') {
    e.preventDefault();
    navigator.clipboard?.writeText(window.location.href)
      .then(() => showToast('🔗 Link copied!', 'success'))
      .catch(() => showToast('Failed to copy', 'error'));
    return;
  }
  if (k === 'r') { e.preventDefault(); openRandomProject(); return; }
  if (k === 'f') {
    e.preventDefault();
    document.getElementById('project-search')?.focus();
    showToast('🔍 Search bar focused!', 'success'); return;
  }
  if (k === 't') {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('⬆️ Scrolled to top!', 'success'); return;
  }
  const sectionKeys = {
    h: { id: 'home', msg: '🏠 Back to Home!' },
    a: { id: 'about', msg: '⬇️ Scrolling to About!' },
    s: { id: 'skills', msg: '⬇️ Scrolling to Skills!' },
    p: { id: 'projects', msg: '⬇️ Scrolling to Projects!' },
    c: { id: 'contact', msg: '⬇️ Scrolling to Contact!' },
    b: { id: 'blog', msg: '⬇️ Scrolling to Blog!' },
    g: { id: 'github-activity', msg: '⬇️ Scrolling to GitHub Activity!' }
  };
  if (sectionKeys[k]) {
    e.preventDefault();
    document.getElementById(sectionKeys[k].id)?.scrollIntoView({ behavior: 'smooth' });
    showToast(sectionKeys[k].msg, 'success');
    return;
  }
});

// ========== RANDOM TIP ON LOAD ==========
const tips = [
  '💡 Tip: Press "?" for shortcuts!',
  '🔥 Double-click a project card to open repo.',
  '📋 Click any repo name to copy it.',
  '⚡ Press "R" for a random project.',
  '🎨 Press "D" for dark mode.',
  '📁 Export streak data with the button.',
  '🚀 "The best way to predict the future is to create it."',
  '📌 Press "T" to scroll to top instantly.',
  '📌 Press "H" for Home, "F" to focus search.'
];
setTimeout(() => {
  showToast(tips[Math.floor(Math.random() * tips.length)], 'info');
}, 1000);

// ========== CONSOLE EASTER EGG ==========
console.log('%c🎉 Happy 50+ Days of Learning! 🎉', 'font-size: 24px; font-weight: bold; color: #e94560;');
console.log('%cThis portfolio was built over many consecutive days – each day adding a small improvement.', 'font-size: 14px; color: #888;');
console.log('%c🚀 Keep building, keep learning!', 'font-size: 16px; color: #e94560; font-weight: bold;');
console.log("%c👨‍💻 If you're seeing this, you're a true developer!", 'font-size: 14px; color: #4caf50;');

// ========== LOGO EASTER EGG ==========
let clickCount = 0, clickTimer = null;
const logoDiv = document.querySelector('.logo');
logoDiv?.addEventListener('click', () => {
  clickCount++;
  logoDiv.classList.add('logo-pulse');
  setTimeout(() => logoDiv.classList.remove('logo-pulse'), 300);
  clearTimeout(clickTimer);
  clickTimer = setTimeout(() => clickCount = 0, 800);
  if (clickCount === 3) {
    showToast('🎉 You found the secret! Keep learning! 🚀', 'success');
    clickCount = 0;
  }
});

// ========== DOUBLE-CLICK EMPTY SPACE TO TOP ==========
document.addEventListener('dblclick', (e) => {
  const target = e.target;
  const ignoreTags = ['A', 'BUTTON', 'INPUT', 'TEXTAREA', 'I', 'SPAN', 'H2', 'H3'];
  const isInteractive = ignoreTags.includes(target.tagName) ||
    target.closest('.project-card') || target.closest('.streak-btn') ||
    target.closest('.carousel-prev') || target.closest('.carousel-next') ||
    target.closest('.nav-links') || target.closest('nav');
  if (!isInteractive) window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ========== SECTION LINK COPY ==========
document.querySelectorAll('section h2').forEach(heading => {
  const icon = document.createElement('span');
  icon.className = 'section-link-icon';
  icon.textContent = '🔗';
  icon.title = 'Copy link to this section';
  heading.appendChild(icon);
  const section = heading.closest('section[id]');
  if (section) {
    icon.addEventListener('click', (e) => {
      e.stopPropagation();
      const url = `${window.location.origin}${window.location.pathname}#${section.id}`;
      navigator.clipboard?.writeText(url)
        .then(() => showToast(`📋 Copied link to "${heading.textContent.replace('🔗', '').trim()}"`, 'success'))
        .catch(() => showToast('Failed to copy link', 'error'));
    });
  }
});

// ========== SCROLL FADE ANIMATIONS ==========
const fadeElements = document.querySelectorAll('section, .skill-card, .timeline-item, .blog-card');
fadeElements.forEach(el => el.classList.add('fade-in'));
const fadeObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('appear');
      fadeObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });
fadeElements.forEach(el => fadeObserver.observe(el));

// ========== GREETING / YEAR / LOAD TIME / LAST MODIFIED ==========
function updateGreeting() {
  const greetingSpan = document.getElementById('greeting');
  if (!greetingSpan) return;
  const hour = new Date().getHours();
  let greeting, emoji;
  if (hour < 12) { greeting = 'Good morning'; emoji = '🌅'; }
  else if (hour < 18) { greeting = 'Good afternoon'; emoji = '☀️'; }
  else { greeting = 'Good evening'; emoji = '🌙'; }
  greetingSpan.textContent = `${greeting}, visitor! ${emoji}`;
}
updateGreeting();

const yearSpan = document.getElementById('current-year');
if (yearSpan) yearSpan.textContent = new Date().getFullYear();

const loadStart = performance.now();
window.addEventListener('load', () => {
  const loadTimeSpan = document.getElementById('load-time');
  if (loadTimeSpan) {
    const loadTime = ((performance.now() - loadStart) / 1000).toFixed(2);
    loadTimeSpan.textContent = `⏱️ Page loaded in ${loadTime}s`;
  }
});

const lastModifiedSpan = document.getElementById('last-modified');
if (lastModifiedSpan) {
  const lm = new Date(document.lastModified);
  lastModifiedSpan.textContent = `📅 Last modified: ${lm.toLocaleString()}`;
}

const storedSync = localStorage.getItem('lastProjectsSync');
if (storedSync && document.getElementById('last-synced')) {
  document.getElementById('last-synced').textContent = `🔄 Last synced: ${new Date(storedSync).toLocaleString()}`;
}

// ========== CONTACT FORM (mailto) ==========
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();
    if (!name || !email || !message) {
      showToast('Please fill in all fields.', 'error');
      return;
    }
    const subject = encodeURIComponent(`Portfolio Contact from ${name}`);
    const bodyText = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
    window.location.href = `mailto:sanketshirke67@gmail.com?subject=${subject}&body=${bodyText}`;
    showToast('📧 Opening your email client...', 'success');
    contactForm.reset();
  });
}