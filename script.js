document.addEventListener('DOMContentLoaded', () => {
    // API URL
    const API_BASE = 'http://localhost:3000/api';

    // State
    let currentUser = null;
    let currentToken = localStorage.getItem('docsearch_token');
    
    // --- Elements ---
    // Views
    const viewSearch = document.getElementById('viewSearch');
    const viewAppointments = document.getElementById('viewAppointments');
    const linkSearch = document.getElementById('linkSearch');
    const linkMyAppointments = document.getElementById('linkMyAppointments');
    const navMyAppointments = document.getElementById('navMyAppointments');

    // Auth UI
    const navLoginBtn = document.getElementById('navLoginBtn');
    const userProfile = document.getElementById('userProfile');
    const userNameDisplay = document.getElementById('userNameDisplay');
    const navLogoutBtn = document.getElementById('navLogoutBtn');

    // Modals
    const authModal = document.getElementById('authModal');
    const bookingModal = document.getElementById('bookingModal');
    const closeAuthModal = document.getElementById('closeAuthModal');
    const closeBookingModal = document.getElementById('closeBookingModal');

    // Auth Forms
    const tabLogin = document.getElementById('tabLogin');
    const tabSignup = document.getElementById('tabSignup');
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');

    // Search
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const filterChips = document.querySelectorAll('.filter-chip');
    const doctorsGrid = document.getElementById('doctorsGrid');
    const loadingIndicator = document.getElementById('loadingIndicator');
    const noResults = document.getElementById('noResults');
    const resultsCount = document.getElementById('resultsCount');

    // Booking Form
    const bookingForm = document.getElementById('bookingForm');
    const bookingDoctorPreview = document.getElementById('bookingDoctorPreview');
    const bookingDoctorId = document.getElementById('bookingDoctorId');

    // Appointments Grid
    const appointmentsGrid = document.getElementById('appointmentsGrid');
    const noAppointments = document.getElementById('noAppointments');

    // --- Initialization ---
    checkAuthStatus();
    fetchDoctors('');

    // --- Navigation ---
    document.getElementById('navHome').addEventListener('click', (e) => {
        e.preventDefault();
        showView('search');
    });
    linkSearch.addEventListener('click', (e) => {
        e.preventDefault();
        showView('search');
    });
    linkMyAppointments.addEventListener('click', (e) => {
        e.preventDefault();
        showView('appointments');
        fetchMyBookings();
    });

    function showView(viewName) {
        if (viewName === 'search') {
            viewSearch.classList.remove('hidden');
            viewAppointments.classList.add('hidden');
            linkSearch.classList.add('active');
            linkMyAppointments.classList.remove('active');
        } else {
            viewSearch.classList.add('hidden');
            viewAppointments.classList.remove('hidden');
            linkSearch.classList.remove('active');
            linkMyAppointments.classList.add('active');
        }
    }

    // --- Auth State ---
    function checkAuthStatus() {
        if (currentToken) {
            try {
                // Decode JWT Payload payload visually (no crypto validation here, just parsing)
                const payload = JSON.parse(atob(currentToken.split('.')[1]));
                currentUser = payload;
                
                // UI updates
                navLoginBtn.classList.add('hidden');
                userProfile.classList.remove('hidden');
                navMyAppointments.classList.remove('hidden');
                userNameDisplay.textContent = `Hi, ${currentUser.name.split(' ')[0]}`;
            } catch (error) {
                console.error("Invalid token format");
                logout();
            }
        } else {
            navLoginBtn.classList.remove('hidden');
            userProfile.classList.add('hidden');
            navMyAppointments.classList.add('hidden');
        }
    }

    function logout() {
        currentToken = null;
        currentUser = null;
        localStorage.removeItem('docsearch_token');
        showToast('Logged out successfully', 'success');
        checkAuthStatus();
        showView('search');
    }

    navLogoutBtn.addEventListener('click', logout);


    // --- Auth Modal Flow ---
    navLoginBtn.addEventListener('click', () => authModal.classList.remove('hidden'));
    closeAuthModal.addEventListener('click', () => authModal.classList.add('hidden'));

    tabLogin.addEventListener('click', () => {
        tabLogin.classList.add('active');
        tabSignup.classList.remove('active');
        loginForm.classList.remove('hidden');
        signupForm.classList.add('hidden');
    });

    tabSignup.addEventListener('click', () => {
        tabSignup.classList.add('active');
        tabLogin.classList.remove('active');
        signupForm.classList.remove('hidden');
        loginForm.classList.add('hidden');
    });

    // Handle Login API
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        try {
            const res = await fetch(`${API_BASE}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();
            
            if (!res.ok) throw new Error(data.error);

            currentToken = data.token;
            localStorage.setItem('docsearch_token', data.token);
            checkAuthStatus();
            authModal.classList.add('hidden');
            loginForm.reset();
            showToast('Welcome back!', 'success');
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    // Handle Signup API
    signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('signupName').value;
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;

        try {
            const res = await fetch(`${API_BASE}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });
            const data = await res.json();

            if (!res.ok) throw new Error(data.error);

            currentToken = data.token;
            localStorage.setItem('docsearch_token', data.token);
            checkAuthStatus();
            authModal.classList.add('hidden');
            signupForm.reset();
            showToast('Account created successfully!', 'success');
        } catch (err) {
            showToast(err.message, 'error');
        }
    });


    // --- Search Flow ---
    searchBtn.addEventListener('click', executeSearch);
    searchInput.addEventListener('keypress', (e) => { if(e.key === 'Enter') executeSearch(); });

    filterChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const specialty = chip.getAttribute('data-specialty');
            searchInput.value = specialty; 
            fetchDoctors(specialty);
            filterChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
        });
    });

    function executeSearch() {
        const query = searchInput.value.trim();
        fetchDoctors(query);
        filterChips.forEach(c => c.classList.remove('active'));
    }

    async function fetchDoctors(query) {
        doctorsGrid.innerHTML = '';
        noResults.classList.add('hidden');
        loadingIndicator.classList.remove('hidden');

        try {
            const response = await fetch(`${API_BASE}/doctors?search=${encodeURIComponent(query)}`);
            if (!response.ok) throw new Error('Network error');
            const data = await response.json();
            
            loadingIndicator.classList.add('hidden');

            if (data.length === 0) {
                noResults.classList.remove('hidden');
                resultsCount.textContent = '0 specialists found';
            } else {
                renderDoctors(data);
                resultsCount.textContent = `${data.length} specialists found`;
            }
        } catch (error) {
            showToast('Failed to fetch doctors', 'error');
        }
    }

    function renderDoctors(doctors) {
        doctorsGrid.innerHTML = doctors.map(doc => `
            <div class="doctor-card">
                <div class="doctor-header">
                    <div class="doctor-avatar">
                        <i class="fa-solid fa-user-doctor"></i>
                    </div>
                    <div class="doctor-info">
                        <h3>${doc.name}</h3>
                        <div class="specialty">${doc.specialty}</div>
                    </div>
                </div>
                <div class="doctor-details">
                    <div class="detail-item">
                        <i class="fa-solid fa-briefcase-medical"></i>
                        <span>${doc.experience_years} Years Experience</span>
                    </div>
                    <div class="detail-item">
                        <i class="fa-solid fa-hospital"></i>
                        <span>${doc.hospital}</span>
                    </div>
                </div>
                <button class="btn-primary btn-book" onclick="openBookingModal(${doc.id}, '${doc.name}', '${doc.specialty}')">Book Appointment</button>
            </div>
        `).join('');
    }

    // --- Booking Flow ---
    window.openBookingModal = (id, name, specialty) => {
        if (!currentToken) {
            showToast('You must be logged in to book an appointment.', 'error');
            authModal.classList.remove('hidden');
            return;
        }

        bookingDoctorId.value = id;
        bookingDoctorPreview.innerHTML = `
            <div class="doctor-avatar" style="width:50px; height:50px; font-size:1.2rem;">
                <i class="fa-solid fa-user-doctor"></i>
            </div>
            <div>
                <h4>${name}</h4>
                <p>${specialty}</p>
            </div>
        `;
        bookingModal.classList.remove('hidden');
    };

    closeBookingModal.addEventListener('click', () => bookingModal.classList.add('hidden'));

    bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const doctor_id = bookingDoctorId.value;
        const date = document.getElementById('bookingDate').value;
        const time = document.getElementById('bookingTime').value;

        try {
            const res = await fetch(`${API_BASE}/appointments`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${currentToken}`
                },
                body: JSON.stringify({ doctor_id, date, time })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            showToast('Appointment booked successfully!', 'success');
            bookingModal.classList.add('hidden');
            bookingForm.reset();
        } catch (err) {
            showToast(err.message, 'error');
        }
    });

    // --- My Appointments Flow ---
    async function fetchMyBookings() {
        appointmentsGrid.innerHTML = '';
        noAppointments.classList.add('hidden');

        try {
            const res = await fetch(`${API_BASE}/appointments`, {
                headers: { 'Authorization': `Bearer ${currentToken}` }
            });
            const data = await res.json();

            if (!res.ok) throw new Error(data.error);

            if (data.length === 0) {
                noAppointments.classList.remove('hidden');
            } else {
                appointmentsGrid.innerHTML = data.map(apt => `
                    <div class="doctor-card" style="border-left: 4px solid var(--primary);">
                        <div class="doctor-details" style="margin-bottom:0;">
                            <h3 style="margin-bottom: 5px;">${apt.doctor_name}</h3>
                            <div style="color:var(--primary); font-size:0.9rem; margin-bottom: 15px; font-weight:600;">${apt.specialty}</div>
                            <div class="detail-item">
                                <i class="fa-regular fa-calendar"></i>
                                <span>${new Date(apt.date).toLocaleDateString()}</span>
                            </div>
                            <div class="detail-item">
                                <i class="fa-regular fa-clock"></i>
                                <span>${apt.time}</span>
                            </div>
                        </div>
                    </div>
                `).join('');
            }
        } catch (error) {
            showToast('Failed to load appointments', 'error');
        }
    }

    // --- Toast System ---
    function showToast(message, type = 'success') {
        const toastContainer = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation';
        
        toast.innerHTML = `
            <i class="fa-solid ${icon}"></i>
            <span>${message}</span>
        `;
        
        toastContainer.appendChild(toast);
        
        // Trigger reflow to start animation
        setTimeout(() => toast.classList.add('show'), 10);

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400); // Wait for transition
        }, 4000);
    }
});
