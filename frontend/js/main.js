// Main Global Scripts & Simulated Email Toaster

// Create toast container on DOM load
document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('notification-simulator-container')) {
    const container = document.createElement('div');
    container.id = 'notification-simulator-container';
    document.body.appendChild(container);
  }
  
  // If we are on the Home Page, load dynamic stats
  const homeStatsSection = document.getElementById('home-stats-section');
  if (homeStatsSection) {
    loadHomeStats();
  }

  // Check for cached simulation toasts from redirects (e.g. after submitting a blood request)
  const cachedToasts = localStorage.getItem('pending_simulation_toasts');
  if (cachedToasts) {
    try {
      const toasts = JSON.parse(cachedToasts);
      setTimeout(() => {
        window.triggerNotificationToasts(toasts);
        localStorage.removeItem('pending_simulation_toasts');
      }, 800); // brief delay for page transition effect
    } catch (e) {
      localStorage.removeItem('pending_simulation_toasts');
    }
  }
});

/**
 * Display a premium sliding toast simulating an email alert
 * @param {string} to Recipient email
 * @param {string} subject Email subject
 * @param {string} htmlBody Email HTML content
 */
function showEmailNotificationToast(to, subject, htmlBody) {
  const container = document.getElementById('notification-simulator-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast-simulation';
  
  // Extract text preview
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = htmlBody;
  const textPreview = tempDiv.textContent || tempDiv.innerText || '';
  const truncatedPreview = textPreview.substring(0, 100) + '...';

  toast.innerHTML = `
    <div class="d-flex justify-content-between align-items-center mb-2 border-bottom border-secondary pb-1">
      <span class="text-danger fw-bold"><i class="fa-solid fa-envelope-open-text me-2"></i>Email Simulation</span>
      <button type="button" class="btn-close btn-close-white btn-sm" onclick="this.parentElement.parentElement.remove()" aria-label="Close"></button>
    </div>
    <div style="font-size: 0.85rem;">
      <div><strong>To:</strong> ${to}</div>
      <div><strong>Subject:</strong> ${subject}</div>
      <div class="mt-2 p-2 bg-dark rounded border border-secondary text-light text-wrap" style="font-family: monospace;">
        ${truncatedPreview}
      </div>
    </div>
  `;

  container.appendChild(toast);

  // Auto remove after 10 seconds
  setTimeout(() => {
    if (toast.parentElement) {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 300);
    }
  }, 10000);
}

// Global hook to trigger toasts for an array of notifications
window.triggerNotificationToasts = function(simulatedNotifications) {
  if (!simulatedNotifications || !Array.isArray(simulatedNotifications)) return;
  simulatedNotifications.forEach(notif => {
    // For automatic simulation, if we don't have the body from the API directly, we mock it or display a brief version.
    showEmailNotificationToast(
      notif.email || notif.to,
      notif.subject || '🩸 URGENT: Blood Request Alert',
      notif.body || `<p>Emergency Alert sent regarding nearby blood request. Check app dashboard for details.</p>`
    );
  });
};

// Fetch real count stats to show on landing page
async function loadHomeStats() {
  try {
    // 1. Fetch Donors
    const donorsRes = await fetch(`${window.API_BASE_URL}/donors`);
    const donors = await donorsRes.json();
    const activeDonorsCount = donors.filter(d => d.availability_status === 'Available').length;

    // 2. Fetch Requests
    const requestsRes = await fetch(`${window.API_BASE_URL}/requests`);
    const requests = await requestsRes.json();
    const pendingRequestsCount = requests.filter(r => r.status === 'Pending').length;
    const fulfilledRequestsCount = requests.filter(r => r.status === 'Fulfilled').length;

    // Update DOM
    const totalDonorsEl = document.getElementById('stat-total-donors');
    const activeRequestsEl = document.getElementById('stat-active-requests');
    const livesSavedEl = document.getElementById('stat-lives-saved');

    if (totalDonorsEl) totalDonorsEl.innerText = donors.length || 0;
    if (activeRequestsEl) activeRequestsEl.innerText = pendingRequestsCount || 0;
    // Mock lives saved based on count of fulfilled requests
    if (livesSavedEl) livesSavedEl.innerText = (fulfilledRequestsCount * 3) + 15; // 15 base lives saved
  } catch (err) {
    console.error('Error loading home statistics:', err);
  }
}
