// Emergency Blood Request Page Logic

document.addEventListener('DOMContentLoaded', () => {
  const requestForm = document.getElementById('blood-request-form');
  if (requestForm) {
    requestForm.addEventListener('submit', handleRequestSubmit);
  }
});

async function handleRequestSubmit(e) {
  e.preventDefault();

  const patientName = document.getElementById('req-patient-name').value;
  const bloodGroup = document.getElementById('req-blood-group').value;
  const hospitalName = document.getElementById('req-hospital-name').value;
  const city = document.getElementById('req-city').value;
  const phone = document.getElementById('req-phone').value;
  const requiredDate = document.getElementById('req-required-date').value;
  const urgency = document.getElementById('req-urgency').value;
  const message = document.getElementById('req-message').value;

  if (!patientName || !bloodGroup || !hospitalName || !city || !phone || !requiredDate) {
    alert('Please fill out all required fields.');
    return;
  }

  const submitButton = document.getElementById('btn-submit-request');
  if (submitButton) {
    submitButton.disabled = true;
    submitButton.innerHTML = `<i class="fa-solid fa-spinner fa-spin me-2"></i>Submitting Request...`;
  }

  const token = getToken();

  try {
    const res = await fetch(`${window.API_BASE_URL}/requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        patientName,
        bloodGroup,
        hospitalName,
        city,
        phone,
        requiredDate,
        urgency,
        message
      })
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || 'Failed to submit request');
    }

    alert(`Emergency request submitted successfully! ${data.notifiedDonorsCount} nearby donors matching ${bloodGroup} in ${city} have been alerted.`);

    // If notifications were simulated, trigger toasts
    if (data.simulatedNotifications && data.simulatedNotifications.length > 0) {
      if (window.triggerNotificationToasts) {
        // Map data.simulatedNotifications to show appropriate toasts
        const toasts = data.simulatedNotifications.map(n => ({
          to: n.donorName,
          email: n.email,
          subject: `🩸 URGENT: Blood Request for ${bloodGroup} in ${city}`,
          body: `<p>Dear ${n.donorName}, accident/medical emergency patient requires your blood group. Please check your dashboard.</p>`
        }));
        
        // Save in localStorage temporarily so we can show them on dashboard page after redirect
        localStorage.setItem('pending_simulation_toasts', JSON.stringify(toasts));
      }
    }

    // Redirect to dashboard
    window.location.href = 'dashboard.html';

  } catch (err) {
    alert('Error submitting request: ' + err.message);
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.innerHTML = `<i class="fa-solid fa-paper-plane me-1"></i>Submit Emergency Request`;
    }
  }
}
