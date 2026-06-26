// Authentication Utility helper functions

// Token Storage
function getToken() {
  return localStorage.getItem('jwt_token');
}

function saveToken(token) {
  localStorage.setItem('jwt_token', token);
}

function removeToken() {
  localStorage.removeItem('jwt_token');
}

// User Storage
function getUser() {
  const user = localStorage.getItem('user_profile');
  return user ? JSON.parse(user) : null;
}

function saveUser(user) {
  localStorage.setItem('user_profile', JSON.stringify(user));
}

function removeUser() {
  localStorage.removeItem('user_profile');
}

// Check logged in status
function isAuthenticated() {
  return !!getToken();
}

// Logout action
function logout() {
  removeToken();
  removeUser();
  window.location.href = 'index.html';
}

// Check authorization route guards (client side)
function checkAuthGuard() {
  const user = getUser();
  const currentPath = window.location.pathname.split('/').pop();

  const protectedPages = ['dashboard.html', 'request.html', 'admin.html'];
  const adminOnlyPages = ['admin.html'];
  const guestOnlyPages = ['login.html', 'register-donor.html', 'register-recipient.html'];

  if (protectedPages.includes(currentPath) && !isAuthenticated()) {
    window.location.href = 'login.html?redirect=' + currentPath;
    return false;
  }

  if (adminOnlyPages.includes(currentPath) && (!user || user.role !== 'admin')) {
    window.location.href = 'dashboard.html';
    return false;
  }

  if (guestOnlyPages.includes(currentPath) && isAuthenticated()) {
    window.location.href = 'dashboard.html';
    return false;
  }

  return true;
}

// Dynamically updates navigation bar depending on user login state
function updateNavbar() {
  const navContainer = document.getElementById('navbar-dynamic-links');
  if (!navContainer) return;

  const auth = isAuthenticated();
  const user = getUser();

  let htmlContent = '';

  // Core public links
  htmlContent += `
    <li class="nav-item">
      <a class="nav-link" href="index.html">Home</a>
    </li>
    <li class="nav-item">
      <a class="nav-link" href="search.html">Search Donors</a>
    </li>
    <li class="nav-item">
      <a class="nav-link" href="contact.html">Contact Us</a>
    </li>
  `;

  if (auth && user) {
    // Authenticated Links
    htmlContent += `
      <li class="nav-item">
        <a class="nav-link" href="dashboard.html">Dashboard</a>
      </li>
    `;

    // Recipient specific link
    if (user.role === 'recipient') {
      htmlContent += `
        <li class="nav-item">
          <a class="nav-link text-danger" href="request.html"><i class="fa-solid fa-droplet me-1"></i> Request Blood</a>
        </li>
      `;
    }

    // Admin link
    if (user.role === 'admin') {
      htmlContent += `
        <li class="nav-item">
          <a class="nav-link text-primary" href="admin.html"><i class="fa-solid fa-user-shield me-1"></i> Admin Portal</a>
        </li>
      `;
    }

    // User greeting & Logout Button
    const displayRole = user.role.charAt(0).toUpperCase() + user.role.slice(1);
    htmlContent += `
      <li class="nav-item ms-lg-3">
        <span class="nav-link text-muted d-none d-lg-inline">Hello, <strong>${user.name}</strong> (${displayRole})</span>
      </li>
      <li class="nav-item">
        <a class="nav-link btn-nav-primary text-white ms-lg-2" href="#" onclick="logout(); return false;">
          <i class="fa-solid fa-right-from-bracket me-1"></i> Logout
        </a>
      </li>
    `;
  } else {
    // Guest Links
    htmlContent += `
      <li class="nav-item ms-lg-3">
        <a class="nav-link" href="login.html"><i class="fa-solid fa-right-to-bracket me-1"></i> Login</a>
      </li>
      <li class="nav-item dropdown">
        <a class="nav-link btn-nav-primary text-white dropdown-toggle ms-lg-2" href="#" id="registerDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
          Register
        </a>
        <ul class="dropdown-menu dropdown-menu-end shadow border-0" aria-labelledby="registerDropdown">
          <li><a class="dropdown-item py-2" href="register-donor.html"><i class="fa-solid fa-hand-holding-hand me-2 text-danger"></i>As Blood Donor</a></li>
          <li><a class="dropdown-item py-2" href="register-recipient.html"><i class="fa-solid fa-notes-medical me-2 text-primary"></i>As Patient/Recipient</a></li>
        </ul>
      </li>
    `;
  }

  navContainer.innerHTML = htmlContent;

  // Mark current page active
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const links = navContainer.querySelectorAll('.nav-link');
  links.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath) {
      link.parentElement.classList.add('active');
    }
  });
}

// Run auth guard check on script load
document.addEventListener('DOMContentLoaded', () => {
  checkAuthGuard();
  updateNavbar();
});
