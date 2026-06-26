// Search Donors Page Logic

document.addEventListener('DOMContentLoaded', () => {
  initSearch();
});

let userCoords = null;

function initSearch() {
  const searchForm = document.getElementById('donor-search-form');
  if (searchForm) {
    searchForm.addEventListener('submit', handleSearchSubmit);
  }

  // Geolocation Switch Hook
  const geoSwitch = document.getElementById('search-nearby-switch');
  if (geoSwitch) {
    geoSwitch.addEventListener('change', handleGeoSwitchChange);
  }

  // Load initial results
  fetchDonorsList();
}

function handleGeoSwitchChange(e) {
  const nearbyControls = document.getElementById('nearby-controls-wrapper');
  if (e.target.checked) {
    // Reveal distance slider
    nearbyControls.classList.remove('d-none');
    
    // Request coordinates
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          userCoords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          console.log('Coordinates obtained:', userCoords);
        },
        (error) => {
          console.warn('Geolocation failed or denied. Falling back to city centers.', error);
          alert('Could not determine current location. Nearby search will calculate distance relative to the selected city center.');
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
    }
  } else {
    // Hide controls
    nearbyControls.classList.add('d-none');
    userCoords = null;
  }
}

async function handleSearchSubmit(e) {
  e.preventDefault();
  fetchDonorsList();
}

async function fetchDonorsList() {
  const container = document.getElementById('search-results-container');
  if (!container) return;

  container.innerHTML = `
    <div class="text-center py-5">
      <i class="fa-solid fa-spinner fa-spin text-danger mb-3" style="font-size: 3rem;"></i>
      <h5>Searching eligible donors...</h5>
    </div>
  `;

  // Get filter values
  const bloodGroup = document.getElementById('search-blood-group').value;
  const city = document.getElementById('search-city').value;
  const availability = document.getElementById('search-availability').value;
  const geoSwitch = document.getElementById('search-nearby-switch');
  const isNearby = geoSwitch ? geoSwitch.checked : false;
  const radius = isNearby ? document.getElementById('search-radius').value : '';

  // Build query params
  const params = new URLSearchParams();
  if (bloodGroup) params.append('bloodGroup', bloodGroup);
  if (city) params.append('city', city);
  if (availability) params.append('availability', availability);
  if (isNearby && radius) {
    params.append('radius', radius);
    if (userCoords) {
      params.append('userLatitude', userCoords.lat);
      params.append('userLongitude', userCoords.lng);
    }
  }

  // Retrieve token if logged in
  const headers = {};
  const token = localStorage.getItem('jwt_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${window.API_BASE_URL}/donors?${params.toString()}`, { headers });
    const donors = await res.json();

    if (donors.length === 0) {
      container.innerHTML = `
        <div class="card card-glass p-5 text-center">
          <i class="fa-solid fa-user-slash text-muted mb-3" style="font-size: 4rem;"></i>
          <h4>No matching donors found</h4>
          <p class="text-muted mb-0">Try expanding your search criteria or removing filters.</p>
        </div>
      `;
      return;
    }

    let cardsHtml = '<div class="row g-4">';
    donors.forEach(donor => {
      const isAvailable = donor.availability_status === 'Available';
      const distanceText = donor.distance !== undefined 
        ? `<span class="badge bg-secondary ms-2"><i class="fa-solid fa-road me-1"></i>${donor.distance} km away</span>` 
        : '';

      cardsHtml += `
        <div class="col-md-6 col-lg-4">
          <div class="card card-glass h-100">
            <div class="card-body p-4 d-flex flex-column">
              <div class="d-flex justify-content-between align-items-start mb-3">
                <div class="bg-danger text-white rounded-circle d-flex align-items-center justify-content-center fw-bold" style="width: 48px; height: 48px; font-size: 1.25rem;">
                  ${donor.blood_group}
                </div>
                <div class="d-flex flex-column align-items-end">
                  <span class="${isAvailable ? 'badge-available' : 'badge-unavailable'}">
                    ${donor.availability_status}
                  </span>
                  ${distanceText}
                </div>
              </div>
              <h5 class="card-title fw-bold mb-1">${donor.name}</h5>
              <p class="text-muted small mb-3"><i class="fa-solid fa-location-dot text-danger me-1"></i>${donor.city}</p>
              
              <div class="mt-auto border-top pt-3">
                <div class="row g-2 mb-3 text-muted small">
                  <div class="col-6"><strong>Age:</strong> ${donor.age}</div>
                  <div class="col-6 text-end"><strong>Gender:</strong> ${donor.gender}</div>
                  <div class="col-12 mt-1"><strong>Last Donated:</strong> ${donor.last_donation_date ? donor.last_donation_date.substring(0,10) : 'Never / Long Ago'}</div>
                </div>
                <div class="d-flex gap-2">
                  <a href="donor-details.html?id=${donor.id}" class="btn btn-sm btn-outline-danger flex-grow-1">
                    <i class="fa-solid fa-circle-info me-1"></i>Profile
                  </a>
                  <a href="tel:${donor.phone}" class="btn btn-sm btn-premium btn-premium-primary flex-grow-1 text-center">
                    <i class="fa-solid fa-phone me-1"></i>Call Donor
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    });
    cardsHtml += '</div>';
    container.innerHTML = cardsHtml;
  } catch (err) {
    console.error(err);
    container.innerHTML = `<div class="alert alert-danger">Could not fetch donor list. Please try again.</div>`;
  }
}
