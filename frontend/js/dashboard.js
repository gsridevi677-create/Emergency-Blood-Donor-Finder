// User Dashboard UI Logic

document.addEventListener('DOMContentLoaded', () => {
  if (isAuthenticated()) {
    initDashboard();
  }
});

async function initDashboard() {
  const token = getToken();
  try {
    // 1. Fetch current user data
    const res = await fetch(`${window.API_BASE_URL}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!res.ok) {
      throw new Error('Failed to load user profile');
    }

    const userData = await res.json();
    saveUser(userData); // Update local cache

    // Render appropriate panel
    if (userData.role === 'donor') {
      renderDonorDashboard(userData);
    } else if (userData.role === 'recipient') {
      renderRecipientDashboard(userData);
    } else if (userData.role === 'admin') {
      // Redirect admins to admin page or show links
      document.getElementById('dashboard-content').innerHTML = `
        <div class="card card-glass p-5 text-center">
          <i class="fa-solid fa-user-shield text-primary mb-3" style="font-size: 4rem;"></i>
          <h3>Admin Account Detected</h3>
          <p class="text-muted">Welcome, System Admin. Please head over to the Admin Portal to manage the system.</p>
          <div class="mt-4">
            <a href="admin.html" class="btn btn-premium btn-premium-primary">Open Admin Portal</a>
          </div>
        </div>
      `;
    }
  } catch (err) {
    console.error(err);
    document.getElementById('dashboard-content').innerHTML = `
      <div class="alert alert-danger">
        <h4>Session Error</h4>
        <p>Could not fetch your profile data. Please log in again.</p>
        <button class="btn btn-danger mt-2" onclick="logout()">Back to Login</button>
      </div>
    `;
  }
}

// --------------------------------------------------------
// DONOR DASHBOARD RENDER
// --------------------------------------------------------
function renderDonorDashboard(user) {
  const profile = user.donorProfile || {};
  const approved = profile.approved_status === 'Approved';
  const pending = profile.approved_status === 'Pending';
  const rejected = profile.approved_status === 'Rejected';

  let approvalAlertHtml = '';
  if (pending) {
    approvalAlertHtml = `
      <div class="alert alert-warning border-warning d-flex align-items-center mb-4" role="alert">
        <i class="fa-solid fa-circle-exclamation me-3" style="font-size: 1.5rem;"></i>
        <div>
          <strong>Account Pending Verification:</strong> Your donor profile is currently under review by our administrators. You will appear in user searches once approved.
        </div>
      </div>
    `;
  } else if (rejected) {
    approvalAlertHtml = `
      <div class="alert alert-danger border-danger d-flex align-items-center mb-4" role="alert">
        <i class="fa-solid fa-triangle-exclamation me-3" style="font-size: 1.5rem;"></i>
        <div>
          <strong>Account Disapproved:</strong> Your profile has been rejected by the administrator. Please contact support if you believe this is an error.
        </div>
      </div>
    `;
  }

  const container = document.getElementById('dashboard-content');
  container.innerHTML = `
    ${approvalAlertHtml}
    
    <div class="row g-4">
      <!-- Profile Card -->
      <div class="col-lg-4">
        <div class="card card-glass h-100">
          <div class="card-header card-header-crimson text-center">
            <div class="bg-white rounded-circle d-inline-flex align-items-center justify-content-center text-danger mb-3" style="width: 80px; height: 80px;">
              <span class="fw-bold" style="font-size: 2.2rem; font-family: var(--font-heading);">${profile.blood_group || 'O+'}</span>
            </div>
            <h4 class="mb-1">${user.name}</h4>
            <span class="badge bg-white text-danger px-3 py-2 rounded-pill font-weight-bold">Blood Donor</span>
          </div>
          <div class="card-body">
            <div class="mb-3">
              <span class="text-muted d-block small">Email Address</span>
              <span class="fw-medium">${user.email}</span>
            </div>
            <div class="mb-3">
              <span class="text-muted d-block small">Phone Number</span>
              <span class="fw-medium">${profile.phone || 'N/A'}</span>
            </div>
            <div class="mb-3">
              <span class="text-muted d-block small">City Location</span>
              <span class="fw-medium"><i class="fa-solid fa-location-dot text-danger me-1"></i>${profile.city || 'N/A'}</span>
            </div>
            <div class="mb-3">
              <span class="text-muted d-block small">Age / Gender</span>
              <span class="fw-medium">${profile.age || 'N/A'} yrs / ${profile.gender || 'N/A'}</span>
            </div>
            <div class="mb-3">
              <span class="text-muted d-block small">Coordinates</span>
              <span class="fw-medium text-monospace" style="font-size: 0.85rem;">Lat: ${profile.latitude?.toFixed(4) || '0'}, Lng: ${profile.longitude?.toFixed(4) || '0'}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Controls Panel -->
      <div class="col-lg-8">
        <div class="card card-glass mb-4">
          <div class="card-body p-4">
            <h4 class="card-title mb-4"><i class="fa-solid fa-sliders text-danger me-2"></i>Donation Settings</h4>
            
            <!-- Availability Toggle -->
            <div class="d-flex align-items-center justify-content-between p-3 bg-white rounded border mb-4">
              <div>
                <h6 class="mb-1">Availability Status</h6>
                <p class="text-muted small mb-0">Toggle this to show/hide your profile in emergency searches</p>
              </div>
              <div class="form-check form-switch">
                <input class="form-check-input" type="checkbox" id="donor-availability-switch" style="width: 50px; height: 25px;"
                  ${profile.availability_status === 'Available' ? 'checked' : ''}
                  ${rejected ? 'disabled' : ''}>
              </div>
            </div>

            <!-- Last Donation Date -->
            <div class="p-3 bg-white rounded border">
              <h6 class="mb-3">Last Donation Date</h6>
              <p class="text-muted small">We enforce a 3-month gap between donations for safety. Updating this helps recipients know if you are eligible.</p>
              <div class="row g-3 align-items-center">
                <div class="col-sm-6">
                  <input type="date" id="donor-last-donation-date" class="form-control form-control-premium" 
                    value="${profile.last_donation_date ? profile.last_donation_date.substring(0,10) : ''}">
                </div>
                <div class="col-sm-6">
                  <button class="btn btn-premium btn-premium-primary w-100" id="btn-update-donation-settings">
                    Save Donation Settings
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>

        <!-- Local Requests Alert -->
        <div class="card card-glass">
          <div class="card-body p-4">
            <h4 class="card-title mb-4"><i class="fa-solid fa-bell text-danger me-2"></i>Emergency Requests in ${profile.city}</h4>
            <div id="local-requests-container">
              <div class="text-center py-4 text-muted">
                <i class="fa-solid fa-spinner fa-spin mb-2" style="font-size: 2rem;"></i>
                <p>Loading matching emergency requests...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Hook availability switch
  document.getElementById('donor-availability-switch').addEventListener('change', async (e) => {
    const isChecked = e.target.checked;
    const status = isChecked ? 'Available' : 'Unavailable';
    const lastDate = document.getElementById('donor-last-donation-date').value;
    updateDonorStatusApi(status, lastDate);
  });

  // Hook save settings button
  document.getElementById('btn-update-donation-settings').addEventListener('click', () => {
    const isChecked = document.getElementById('donor-availability-switch').checked;
    const status = isChecked ? 'Available' : 'Unavailable';
    const lastDate = document.getElementById('donor-last-donation-date').value;
    updateDonorStatusApi(status, lastDate);
  });

  // Load nearby requests
  loadLocalRequests(profile.city, profile.blood_group);
}

async function updateDonorStatusApi(status, lastDonationDate) {
  const token = getToken();
  try {
    const res = await fetch(`${window.API_BASE_URL}/donors/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        availabilityStatus: status,
        lastDonationDate: lastDonationDate || null
      })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Failed to update status');
    }

    // Alert user
    alert('Donation settings saved successfully!');
    initDashboard(); // Reload
  } catch (err) {
    alert('Error: ' + err.message);
  }
}

async function loadLocalRequests(city, bloodGroup) {
  const container = document.getElementById('local-requests-container');
  try {
    const res = await fetch(`${window.API_BASE_URL}/requests?city=${encodeURIComponent(city)}`);
    const requests = await res.json();

    const matchingRequests = requests.filter(r => r.status === 'Pending');

    if (matchingRequests.length === 0) {
      container.innerHTML = `
        <div class="text-center py-4 text-muted">
          <i class="fa-solid fa-face-smile mb-2" style="font-size: 2rem; color: var(--success-color);"></i>
          <p class="mb-0">No active emergency blood requests in your city. Good job!</p>
        </div>
      `;
      return;
    }

    let listHtml = '<div class="list-group gap-2">';
    matchingRequests.forEach(req => {
      // Highlight matching blood groups
      const matchesBlood = req.blood_group === bloodGroup;
      listHtml += `
        <div class="list-group-item list-group-item-action border rounded p-3 ${matchesBlood ? 'border-danger bg-light' : ''}">
          <div class="d-flex w-100 justify-content-between align-items-center mb-2">
            <h5 class="mb-0 text-danger fw-bold"><i class="fa-solid fa-droplet me-2"></i>${req.blood_group} Needed</h5>
            <span class="badge ${req.urgency === 'Critical' ? 'badge-urgency-critical' : req.urgency === 'Urgent' ? 'badge-urgency-urgent' : 'badge-urgency-normal'}">${req.urgency}</span>
          </div>
          <p class="mb-2"><strong>Patient:</strong> ${req.patient_name} (${req.hospital_name})</p>
          <p class="text-muted small mb-2">${req.message || 'No description provided.'}</p>
          <div class="d-flex justify-content-between align-items-center mt-2 border-top pt-2">
            <span class="text-muted small"><i class="fa-solid fa-calendar me-1"></i>Required: ${req.required_date.substring(0,10)}</span>
            <a href="tel:${req.phone}" class="btn btn-sm btn-outline-danger"><i class="fa-solid fa-phone me-1"></i>Call ${req.phone}</a>
          </div>
        </div>
      `;
    });
    listHtml += '</div>';
    container.innerHTML = listHtml;
  } catch (err) {
    container.innerHTML = `<div class="alert alert-warning">Could not load local requests.</div>`;
  }
}


// --------------------------------------------------------
// RECIPIENT DASHBOARD RENDER
// --------------------------------------------------------
function renderRecipientDashboard(user) {
  const container = document.getElementById('dashboard-content');
  container.innerHTML = `
    <div class="row g-4">
      <!-- Welcome Panel -->
      <div class="col-lg-12">
        <div class="card card-glass p-4 bg-white">
          <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
            <div>
              <h3>Welcome, ${user.name}</h3>
              <p class="text-muted mb-0">Use this dashboard to manage your emergency requests and contact matching donors.</p>
            </div>
            <div>
              <a href="request.html" class="btn btn-premium btn-premium-primary">
                <i class="fa-solid fa-plus me-1"></i> Create Emergency Request
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- Requests List -->
      <div class="col-lg-12">
        <div class="card card-glass">
          <div class="card-body p-4">
            <h4 class="card-title mb-4"><i class="fa-solid fa-list-check text-danger me-2"></i>Your Blood Requests</h4>
            <div id="recipient-requests-container">
              <div class="text-center py-4 text-muted">
                <i class="fa-solid fa-spinner fa-spin mb-2" style="font-size: 2rem;"></i>
                <p>Loading your requests...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  loadRecipientRequests(user.id);
}

async function loadRecipientRequests(userId) {
  const container = document.getElementById('recipient-requests-container');
  try {
    const res = await fetch(`${window.API_BASE_URL}/requests?userId=${userId}`);
    const requests = await res.json();

    if (requests.length === 0) {
      container.innerHTML = `
        <div class="text-center py-5">
          <i class="fa-solid fa-folder-open mb-3 text-muted" style="font-size: 3rem;"></i>
          <h5>No requests submitted yet</h5>
          <p class="text-muted">Submit a request to find eligible donors matching your needs.</p>
          <a href="request.html" class="btn btn-outline-danger mt-2">Request Blood Now</a>
        </div>
      `;
      return;
    }

    let accordionHtml = '<div class="accordion border-0 gap-3 d-flex flex-column" id="requestsAccordion">';

    for (let i = 0; i < requests.length; i++) {
      const req = requests[i];
      
      // Fetch matching donors for this request
      const matchRes = await fetch(`${window.API_BASE_URL}/requests/${req.id}/matching`);
      const matches = await matchRes.json();

      accordionHtml += `
        <div class="accordion-item card card-glass overflow-hidden border">
          <h2 class="accordion-header" id="heading-${req.id}">
            <button class="accordion-button collapsed p-4" type="button" data-bs-toggle="collapse" data-bs-target="#collapse-${req.id}" aria-expanded="false" aria-controls="collapse-${req.id}">
              <div class="d-flex w-100 justify-content-between align-items-center flex-wrap gap-2 pe-3">
                <div>
                  <h5 class="mb-1 text-danger fw-bold">${req.blood_group} Request for ${req.patient_name}</h5>
                  <small class="text-muted"><i class="fa-solid fa-hospital me-1"></i>${req.hospital_name}, ${req.city} | Required: ${req.required_date.substring(0,10)}</small>
                </div>
                <div class="d-flex gap-2 align-items-center">
                  <span class="badge ${req.status === 'Fulfilled' ? 'bg-success' : req.status === 'Cancelled' ? 'bg-secondary' : 'bg-warning'}">${req.status}</span>
                  <span class="badge bg-danger">${matches.length} Matching Donors</span>
                </div>
              </div>
            </button>
          </h2>
          <div id="collapse-${req.id}" class="accordion-collapse collapse" aria-labelledby="heading-${req.id}" data-bs-parent="#requestsAccordion">
            <div class="accordion-body p-4 bg-white">
              
              <!-- Quick Info & Edit Status -->
              <div class="row g-3 border-bottom pb-4 mb-4">
                <div class="col-md-8">
                  <h6><strong>Message:</strong></h6>
                  <p class="text-muted mb-0">${req.message || 'No descriptions provided.'}</p>
                </div>
                <div class="col-md-4">
                  <h6><strong>Update Request Status:</strong></h6>
                  <select class="form-select form-control-premium" onchange="updateRequestStatusApi(${req.id}, this.value)">
                    <option value="Pending" ${req.status === 'Pending' ? 'selected' : ''}>Pending</option>
                    <option value="Fulfilled" ${req.status === 'Fulfilled' ? 'selected' : ''}>Fulfilled (Closed)</option>
                    <option value="Cancelled" ${req.status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                  </select>
                </div>
              </div>

              <!-- Matching Donors Area -->
              <h5 class="mb-3"><i class="fa-solid fa-users text-danger me-2"></i>Matching Available Donors</h5>
              <div class="row g-3">
                ${renderMatchingDonorsList(req.id, matches)}
              </div>

            </div>
          </div>
        </div>
      `;
    }

    accordionHtml += '</div>';
    container.innerHTML = accordionHtml;
  } catch (err) {
    console.error(err);
    container.innerHTML = `<div class="alert alert-warning">Could not load your requests.</div>`;
  }
}

function renderMatchingDonorsList(requestId, donors) {
  if (donors.length === 0) {
    return `
      <div class="col-12 text-center py-4">
        <p class="text-muted mb-0"><i class="fa-solid fa-user-slash me-2"></i>No approved, available matching donors found in this city yet.</p>
        <small class="text-muted">Tip: Go to the "Search Donors" page and try widening search filters.</small>
      </div>
    `;
  }

  let listHtml = '';
  donors.forEach(donor => {
    listHtml += `
      <div class="col-md-6">
        <div class="border rounded p-3 shadow-sm bg-light">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <h6 class="mb-0 fw-bold">${donor.name} (${donor.blood_group})</h6>
            <a href="donor-details.html?id=${donor.id}" class="text-danger small fw-medium">View Profile</a>
          </div>
          <p class="text-muted small mb-2"><i class="fa-solid fa-location-dot text-danger me-1"></i>${donor.city} | Age: ${donor.age}</p>
          <div class="d-flex gap-2">
            <a href="tel:${donor.phone}" class="btn btn-sm btn-outline-danger flex-grow-1"><i class="fa-solid fa-phone me-1"></i>Call</a>
            <button class="btn btn-sm btn-premium btn-premium-primary flex-grow-1" 
              onclick="notifyDonorDirect(${requestId}, ${donor.id}, '${donor.name}')">
              <i class="fa-solid fa-bell me-1"></i>Notify
            </button>
          </div>
        </div>
      </div>
    `;
  });
  return listHtml;
}

async function updateRequestStatusApi(requestId, status) {
  const token = getToken();
  try {
    const res = await fetch(`${window.API_BASE_URL}/requests/${requestId}/status`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Failed to update status');
    }

    alert('Request status updated successfully!');
    initDashboard(); // Reload
  } catch (err) {
    alert('Error updating status: ' + err.message);
  }
}

async function notifyDonorDirect(requestId, donorId, donorName) {
  const token = getToken();
  try {
    const res = await fetch(`${window.API_BASE_URL}/requests/${requestId}/notify-donor/${donorId}`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Failed to notify donor');
    }

    alert(`Emergency Notification request sent to ${donorName}!`);
    
    // Trigger simulated email notification in UI
    if (data.logId && window.triggerNotificationToasts) {
      // Fetch latest logs from admin logs or mock it
      window.triggerNotificationToasts([{
        to: donorName,
        email: 'donor@example.com',
        subject: `🚨 CRITICAL DIRECT ALERT: Blood Request`,
        body: `Emergency Alert sent regarding blood request. Contact details shared.`
      }]);
    }
  } catch (err) {
    alert('Error: ' + err.message);
  }
}
