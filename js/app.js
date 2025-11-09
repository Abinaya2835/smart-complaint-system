// Main Application Logic
class ComplaintApp {
    constructor() {
        this.currentPage = 'home';
        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupEventListeners();
        this.checkAuthentication();
    }

    setupNavigation() {
        // Navigation links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.target.dataset.page;
                
                if (page === 'auth' || authSystem.isAuthenticated()) {
                    this.navigateToPage(page);
                } else {
                    this.navigateToPage('auth');
                }
            });
        });

        // Report issue button
        document.getElementById('reportIssueBtn')?.addEventListener('click', () => {
            if (authSystem.isAuthenticated()) {
                this.navigateToPage('report');
            } else {
                this.navigateToPage('auth');
                authSystem.showMessage('Please login to report an issue', 'error');
            }
        });

        // Cancel complaint button
        document.getElementById('cancel-complaint')?.addEventListener('click', () => {
            this.navigateToPage('home');
        });
    }

    setupEventListeners() {
        // Photo upload
        const uploadBtn = document.getElementById('upload-photo-btn');
        const fileInput = document.getElementById('issue-photo');
        
        if (uploadBtn && fileInput) {
            uploadBtn.addEventListener('click', () => fileInput.click());
            
            fileInput.addEventListener('change', (e) => {
                this.handleImageUpload(e.target.files[0]);
            });
        }

        // Complaint form submission
        const complaintForm = document.getElementById('complaint-form');
        if (complaintForm) {
            complaintForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleComplaintSubmission();
            });
        }
    }

    navigateToPage(page) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(p => {
            p.classList.remove('active');
        });

        // Show target page
        const targetPage = document.getElementById(`${page}-page`);
        if (targetPage) {
            targetPage.classList.add('active');
            this.currentPage = page;
        }

        // Update navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.page === page) {
                link.classList.add('active');
            }
        });

        // Scroll to top
        window.scrollTo(0, 0);
    }

    handleImageUpload(file) {
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            authSystem.showMessage('Please select an image file', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const preview = document.getElementById('photo-preview');
            preview.innerHTML = `
                <img src="${e.target.result}" alt="Uploaded photo preview">
                <button type="button" class="remove-photo" aria-label="Remove photo">
                    <i class="fas fa-times"></i>
                </button>
            `;
            
            // Add remove photo functionality
            preview.querySelector('.remove-photo').addEventListener('click', () => {
                preview.innerHTML = '';
                document.getElementById('issue-photo').value = '';
            });
        };
        reader.readAsDataURL(file);
    }

    handleComplaintSubmission() {
        if (!authSystem.isAuthenticated()) {
            authSystem.showMessage('Please login to submit a complaint', 'error');
            return;
        }

        const issueType = document.getElementById('issue-type').value;
        const description = document.getElementById('issue-description').value;
        const latitude = document.getElementById('latitude').value;
        const longitude = document.getElementById('longitude').value;
        const locationText = document.getElementById('location-text').value;

        if (!issueType || !description) {
            authSystem.showMessage('Please fill in all required fields', 'error');
            return;
        }

        // Get photo data
        const photoInput = document.getElementById('issue-photo');
        let photoData = '';
        if (photoInput.files[0]) {
            const reader = new FileReader();
            reader.onload = (e) => {
                photoData = e.target.result;
                this.saveComplaint(issueType, description, latitude, longitude, locationText, photoData);
            };
            reader.readAsDataURL(photoInput.files[0]);
        } else {
            this.saveComplaint(issueType, description, latitude, longitude, locationText, '');
        }
    }

    saveComplaint(issueType, description, lat, lng, locationText, photoData) {
        const user = authSystem.getCurrentUser();
        const complaints = JSON.parse(localStorage.getItem('complaintSystemComplaints')) || [];

        const newComplaint = {
            id: 'comp_' + Date.now(),
            userId: user.id,
            userName: user.name,
            userEmail: user.email,
            type: issueType,
            description: description,
            latitude: lat,
            longitude: lng,
            location: locationText,
            photo: photoData,
            status: 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        complaints.push(newComplaint);
        localStorage.setItem('complaintSystemComplaints', JSON.stringify(complaints));

        authSystem.showMessage('Complaint submitted successfully!', 'success');
        this.navigateToPage('complaints');
        document.getElementById('complaint-form').reset();
        document.getElementById('photo-preview').innerHTML = '';
    }

    checkAuthentication() {
        authSystem.checkAuthState();
    }
}

// Initialize the application
const complaintApp = new ComplaintApp();