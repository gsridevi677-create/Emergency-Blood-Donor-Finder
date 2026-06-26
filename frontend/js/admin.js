// Admin Portal Dashboard Logic

document.addEventListener('DOMContentLoaded', () => {
  const user = getUser();
  if (isAuthenticated() && user && user.role === 'admin') {
    initAdminPortal();
  }
});

async function initAdminPortal() {
  await loadAdminStats();
  await loadAdminDonors();
  await loadSearchHistory();
  await loadEmailLogs();
}

async function loadAdminStats() {
  const token = getToken();
  try {
    const res = await fetch(`${window.API_BASE_URL}/admin/stats`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!res.ok) throw new Error('Failed to load stats');
    const stats = await res.json();

    // Set count values in DOM
    const userCount = document.getElementById('admin-stat-users');
    const donorCount = document.getElementById('admin-stat-donors');
    const pendingCount = document.getElementById('admin-stat-pending');
    const requestCount = document.getElementById('admin-stat-requests');

    if (userCount) userCount.innerText = stats.totalUsers;
    if (donorCount) donorCount.innerText = stats.approvedDonors + ' / ' + stats.totalDonors;
    if (pendingCount) pendingCount.innerText = stats.pendingDonors;
    if (requestCount) requestCount.innerText = stats.pendingRequests + ' / ' + stats.totalRequests;

    // Render Blood Group Distribution Summary
    const bgContainer = document.getElementById('blood-distribution-list');
    if (bgContainer) {
      if (stats.donorsByBloodGroup && stats.donorsByBloodGroup.length > 0) {
        let bgHtml = '<div class="row g-2">';
        stats.donorsByBloodGroup.forEach(group => {
          bgHtml += `
            <div class="col-6 col-md-3">
              <div class="p-3 bg-light rounded text-center border">
                <span class="d-block text-danger fw-bold fs-4">${group.blood_group}</span>
                <small class="text-muted">${group.count} Donors</small>
              </div>
            </div>
          `;
        });
        bgHtml += '</div>';
        bgContainer.innerHTML = bgHtml;
      } else {
        bgContainer.innerHTML = '<p class="text-muted">No donor records found.</p>';
      }
    }

  } catch (err) {
    console.error('Error loading stats:', err);
  }
}

async function loadAdminDonors() {
  const token = getToken();
  const container = document.getElementById('admin-donors-table-body');
  if (!container) return;

  try {
    const res = await fetch(`${window.API_BASE_URL}/admin/donors`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const donors = await res.json();

    if (donors.length === 0) {
      container.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">No donors registered in database.</td></tr>`;
      return;
    }

    let rowsHtml = '';
    donors.forEach(donor => {
      const isApproved = donor.approved_status === 'Approved';
      const isPending = donor.approved_status === 'Pending';
      const isRejected = donor.approved_status === 'Rejected';

      let statusBadge = '';
      if (isApproved) statusBadge = '<span class="badge bg-success">Approved</span>';
      if (isPending) statusBadge = '<span class="badge bg-warning text-dark">Pending</span>';
      if (isRejected) statusBadge = '<span class="badge bg-danger">Rejected</span>';

      // Action buttons
      let actionsHtml = '';
      if (isPending || isRejected) {
        actionsHtml += `
          <button class="btn btn-sm btn-success me-1" onclick="approveDonorApi(${donor.id}, 'Approved')">
            <i class="fa-solid fa-check"></i> Approve
          </button>
        `;
      }
      if (isPending || isApproved) {
        actionsHtml += `
          <button class="btn btn-sm btn-warning me-1 text-dark" onclick="approveDonorApi(${donor.id}, 'Rejected')">
            <i class="fa-solid fa-ban"></i> Reject
          </button>
        `;
      }
      actionsHtml += `
        <button class="btn btn-sm btn-danger" onclick="deleteDonorApi(${donor.id}, '${donor.name}')">
          <i class="fa-solid fa-trash-can"></i> Delete
        </button>
      `;

      rowsHtml += `
        <tr>
          <td>
            <strong class="text-dark">${donor.name}</strong><br>
            <small class="text-muted">${donor.email}</small>
          </td>
          <td>
            <span class="badge bg-danger fs-6">${donor.blood_group}</span>
          </td>
          <td>${donor.city}</td>
          <td>${donor.phone}</td>
          <td>${statusBadge}</td>
          <td>
            <div class="d-flex">${actionsHtml}</div>
          </td>
        </tr>
      `;
    });

    container.innerHTML = rowsHtml;
  } catch (err) {
    console.error('Error loading admin donors:', err);
    container.innerHTML = `<tr><td colspan="6" class="text-center text-danger">Error loading donor listings.</td></tr>`;
  }
}

async function approveDonorApi(donorId, status) {
  const token = getToken();
  try {
    const res = await fetch(`${window.API_BASE_URL}/admin/donors/${donorId}/approve`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update status');

    alert(`Donor registration updated to: ${status}`);
    initAdminPortal(); // Refresh tables
  } catch (err) {
    alert('Error: ' + err.message);
  }
}

async function deleteDonorApi(donorId, donorName) {
  if (!confirm(`Are you sure you want to permanently delete the donor profile and user account for: ${donorName}?`)) {
    return;
  }

  const token = getToken();
  try {
    const res = await fetch(`${window.API_BASE_URL}/admin/donors/${donorId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to delete');

    alert('Donor account deleted successfully.');
    initAdminPortal(); // Refresh
  } catch (err) {
    alert('Error: ' + err.message);
  }
}

async function loadSearchHistory() {
  const token = getToken();
  const container = document.getElementById('admin-searches-list');
  if (!container) return;

  try {
    const res = await fetch(`${window.API_BASE_URL}/admin/searches`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const searches = await res.json();

    if (searches.length === 0) {
      container.innerHTML = '<li class="list-group-item text-muted">No search queries logged yet.</li>';
      return;
    }

    let historyHtml = '<div class="list-group list-group-flush">';
    searches.forEach(search => {
      const date = new Date(search.searched_at).toLocaleString();
      historyHtml += `
        <div class="list-group-item px-0 py-3">
          <div class="d-flex w-100 justify-content-between">
            <span class="fw-semibold text-dark">${search.username}</span>
            <small class="text-muted">${date}</small>
          </div>
          <p class="mb-0 text-muted small mt-1">
            Searched Blood: <span class="badge bg-danger">${search.blood_group}</span> in City: <strong>${search.city}</strong>
          </p>
        </div>
      `;
    });
    historyHtml += '</div>';
    container.innerHTML = historyHtml;
  } catch (err) {
    container.innerHTML = '<div class="text-danger small">Error loading search histories.</div>';
  }
}

async function loadEmailLogs() {
  const token = getToken();
  const container = document.getElementById('admin-emails-list');
  if (!container) return;

  try {
    const res = await fetch(`${window.API_BASE_URL}/admin/emails`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const emails = await res.json();

    if (emails.length === 0) {
      container.innerHTML = '<li class="list-group-item text-muted">No emails dispatched yet.</li>';
      return;
    }

    let logsHtml = '<div class="list-group list-group-flush">';
    emails.forEach(email => {
      const date = new Date(email.timestamp).toLocaleTimeString();
      logsHtml += `
        <div class="list-group-item px-0 py-3">
          <div class="d-flex w-100 justify-content-between">
            <strong class="text-primary small"><i class="fa-solid fa-paper-plane me-1"></i>To: ${email.to}</strong>
            <small class="text-muted">${date}</small>
          </div>
          <div class="fw-medium small text-dark mt-1">Subject: ${email.subject}</div>
          <div class="bg-light p-2 rounded small text-muted text-monospace mt-1 border" style="font-size: 0.8rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
            ${email.body.replace(/<[^>]*>/g, ' ').substring(0, 120)}...
          </div>
        </div>
      `;
    });
    logsHtml += '</div>';
    container.innerHTML = logsHtml;
  } catch (err) {
    container.innerHTML = '<div class="text-danger small">Error loading notification logs.</div>';
  }
}
