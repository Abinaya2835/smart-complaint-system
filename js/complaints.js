// Complaints Management Logic
class ComplaintsManager {
    constructor() {
        this.currentUser = JSON.parse(localStorage.getItem('currentUser'));
        this.complaints = JSON.parse(localStorage.getItem('complaintSystemComplaints')) || [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadComplaintsList();
        this.loadProfileData();
    }

    setupEventListeners() {
        // Complaint form submission
        const complaintForm = document.getElementById('complaint-form');
        if (complaintForm) {
            complaintForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.submitComplaint();
            });
        }
        
        // Photo upload functionality
        const uploadBtn = document.getElementById('upload-photo-btn');
        const photoInput = document.getElementById('issue-photo');
        
        if (uploadBtn && photoInput) {
            uploadBtn.addEventListener('click', () => {
                photoInput.click();
            });
            
            photoInput.addEventListener('change', (e) => {
                this.previewPhoto(e.target.files[0]);
            });
        }

        // Login from complaints button
        document.addEventListener('click', (e) => {
            if (e.target.id === 'login-from-complaints') {
                this.showPage('auth-page');
            }
            
            if (e.target.id === 'report-first-issue') {
                this.showPage('report-page');
            }
        });
    }

    // Submit a new complaint
    async submitComplaint() {
        const currentUser = this.getCurrentUser();
        
        if (!currentUser) {
            this.showNotification('Please log in to submit a complaint', 'error');
            this.showPage('auth-page');
            return;
        }
        
        const type = document.getElementById('issue-type').value;
        const description = document.getElementById('issue-description').value;
        const locationText = document.getElementById('location-text').value;
        const latitude = document.getElementById('latitude').value;
        const longitude = document.getElementById('longitude').value;
        const photoFile = document.getElementById('issue-photo').files[0];
        
        // Basic validation
        if (!type || !description) {
            this.showNotification('Please fill in all required fields', 'error');
            return;
        }
        
        if (!locationText && (!latitude || !longitude)) {
            this.showNotification('Please provide a location for the issue', 'error');
            return;
        }
        
        try {
            // Create complaint object
            const newComplaint = {
                id: 'comp_' + Date.now(),
                _id: 'comp_' + Date.now(), // For compatibility
                userId: currentUser.id,
                userName: currentUser.name,
                userEmail: currentUser.email,
                type: type,
                description: description,
                location: locationText || 'Selected on map',
                latitude: latitude || '0',
                longitude: longitude || '0',
                status: 'pending',
                date: new Date().toISOString(),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            
            // Handle photo upload
            if (photoFile) {
                const photoData = await this.readFileAsDataURL(photoFile);
                newComplaint.photo = photoData;
            }
            
            // Save to localStorage (replace with API call in production)
            this.complaints.push(newComplaint);
            localStorage.setItem('complaintSystemComplaints', JSON.stringify(this.complaints));
            
            this.showNotification('Complaint submitted successfully!', 'success');
            
            // Reset form
            document.getElementById('complaint-form').reset();
            document.getElementById('photo-preview').innerHTML = '';
            
            this.showPage('complaints-page');
            this.loadComplaintsList();
            this.loadProfileData();
            
        } catch (error) {
            this.showNotification('Error submitting complaint: ' + error.message, 'error');
        }
    }

    // Read file as Data URL
    readFileAsDataURL(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (error) => reject(error);
            reader.readAsDataURL(file);
        });
    }

    // Load complaints list for the current user
    async loadComplaintsList() {
        const currentUser = this.getCurrentUser();
        const complaintsList = document.getElementById('complaints-list');
        
        if (!complaintsList) return;
        
        if (!currentUser) {
            complaintsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-exclamation-circle empty-state-icon"></i>
                    <h3>Please Log In</h3>
                    <p>You need to log in to view your complaints</p>
                    <button class="btn-primary" id="login-from-complaints">Login</button>
                </div>
            `;
            return;
        }
        
        try {
            const userComplaints = this.complaints.filter(complaint => complaint.userId === currentUser.id);
            this.renderComplaintsList(userComplaints);
        } catch (error) {
            console.error('Error loading complaints:', error);
            this.showNotification('Error loading complaints', 'error');
        }
    }

    // Render complaints list
    renderComplaintsList(complaints) {
        const complaintsList = document.getElementById('complaints-list');
        
        if (!complaintsList) return;
        
        if (complaints.length === 0) {
            complaintsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-clipboard-list empty-state-icon"></i>
                    <h3>No Complaints Yet</h3>
                    <p>You haven't reported any issues yet. Click the button below to report your first issue.</p>
                    <button class="btn-primary" id="report-first-issue">Report an Issue</button>
                </div>
            `;
            return;
        }
        
        // Sort complaints by date (newest first)
        complaints.sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date));
        
        // Generate complaints HTML
        let complaintsHTML = '';
        
        complaints.forEach(complaint => {
            const typeLabels = {
                'garbage': 'Garbage Accumulation',
                'pothole': 'Pothole',
                'water': 'Water Supply Issue',
                'streetlight': 'Streetlight Problem',
                'drainage': 'Drainage Issue',
                'other': 'Other Issue'
            };
            
            const statusLabels = {
                'pending': 'Pending',
                'in-progress': 'In Progress',
                'resolved': 'Resolved',
                'rejected': 'Rejected'
            };
            
            const statusClasses = {
                'pending': 'status-pending',
                'in-progress': 'status-in-progress',
                'resolved': 'status-resolved',
                'rejected': 'status-rejected'
            };
            
            const date = new Date(complaint.createdAt || complaint.date).toLocaleDateString();
            
            complaintsHTML += `
                <div class="complaint-card">
                    <div class="complaint-header">
                        <div class="complaint-title">${typeLabels[complaint.type]}</div>
                        <div class="complaint-status ${statusClasses[complaint.status]}">${statusLabels[complaint.status]}</div>
                    </div>
                    <div class="complaint-meta">
                        <span><i class="fas fa-map-marker-alt" aria-hidden="true"></i> ${complaint.location}</span>
                        <span><i class="fas fa-calendar" aria-hidden="true"></i> ${date}</span>
                    </div>
                    <div class="complaint-description">
                        ${complaint.description}
                    </div>
                    ${complaint.photo ? `
                    <div class="complaint-photo">
                        <img src="${complaint.photo}" alt="Complaint photo" class="complaint-photo-image">
                    </div>
                    ` : ''}
                    <div class="complaint-actions">
                        <button class="btn-secondary view-complaint" data-id="${complaint._id || complaint.id}">View Details</button>
                    </div>
                </div>
            `;
        });
        
        complaintsList.innerHTML = complaintsHTML;
        
        // Add event listeners to view buttons
        document.querySelectorAll('.view-complaint').forEach(button => {
            button.addEventListener('click', (e) => {
                const complaintId = e.target.getAttribute('data-id');
                this.viewComplaintDetails(complaintId);
            });
        });
    }

    // View complaint details
    viewComplaintDetails(complaintId) {
        const complaint = this.complaints.find(c => (c._id || c.id) === complaintId);
        
        if (complaint) {
            const typeLabels = {
                'garbage': 'Garbage Accumulation',
                'pothole': 'Pothole',
                'water': 'Water Supply Issue',
                'streetlight': 'Streetlight Problem',
                'drainage': 'Drainage Issue',
                'other': 'Other Issue'
            };
            
            const statusLabels = {
                'pending': 'Pending',
                'in-progress': 'In Progress',
                'resolved': 'Resolved',
                'rejected': 'Rejected'
            };
            
            let photoHtml = '';
            if (complaint.photo) {
                photoHtml = `
                    <div style="margin-top: 15px;">
                        <strong>Photo:</strong><br>
                        <img src="${complaint.photo}" alt="Complaint photo" style="max-width: 300px; margin-top: 10px; border-radius: 8px;">
                    </div>
                `;
            }
            
            const modalHtml = `
                <div class="complaint-modal" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000;">
                    <div style="background: white; padding: 30px; border-radius: 10px; max-width: 500px; width: 90%; max-height: 80vh; overflow-y: auto;">
                        <h2>Complaint Details</h2>
                        <p><strong>ID:</strong> ${complaint.id}</p>
                        <p><strong>Type:</strong> ${typeLabels[complaint.type]}</p>
                        <p><strong>Status:</strong> ${statusLabels[complaint.status]}</p>
                        <p><strong>Location:</strong> ${complaint.location}</p>
                        <p><strong>Description:</strong> ${complaint.description}</p>
                        <p><strong>Submitted:</strong> ${new Date(complaint.createdAt || complaint.date).toLocaleString()}</p>
                        <p><strong>Last Updated:</strong> ${new Date(complaint.updatedAt || complaint.date).toLocaleString()}</p>
                        ${photoHtml}
                        <div style="margin-top: 20px; text-align: right;">
                            <button onclick="this.closest('.complaint-modal').remove()" class="btn-secondary">Close</button>
                        </div>
                    </div>
                </div>
            `;
            
            document.body.insertAdjacentHTML('beforeend', modalHtml);
        } else {
            this.showNotification('Complaint details not available', 'info');
        }
    }

    // Load profile data
    async loadProfileData() {
        const currentUser = this.getCurrentUser();
        
        if (!currentUser) {
            return;
        }
        
        // Update profile information
        const profileName = document.getElementById('profile-name');
        const profileEmail = document.getElementById('profile-email');
        
        if (profileName) profileName.textContent = currentUser.name;
        if (profileEmail) profileEmail.textContent = currentUser.email;
        
        try {
            const userComplaints = this.complaints.filter(complaint => complaint.userId === currentUser.id);
            
            const totalComplaints = document.getElementById('total-complaints');
            const resolvedComplaints = document.getElementById('resolved-complaints');
            const pendingComplaints = document.getElementById('pending-complaints');
            
            if (totalComplaints) totalComplaints.textContent = userComplaints.length;
            if (resolvedComplaints) resolvedComplaints.textContent = userComplaints.filter(c => c.status === 'resolved').length;
            if (pendingComplaints) pendingComplaints.textContent = userComplaints.filter(c => c.status === 'pending' || c.status === 'in-progress').length;
            
        } catch (error) {
            console.error('Error loading profile data:', error);
        }
    }

    // Preview uploaded photo
    previewPhoto(file) {
        const preview = document.getElementById('photo-preview');
        
        if (!preview) return;
        
        if (file) {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                preview.innerHTML = `
                    <img src="${e.target.result}" alt="Complaint photo" class="preview-image">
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
        } else {
            preview.innerHTML = '';
        }
    }

    // Utility functions
    getCurrentUser() {
        return JSON.parse(localStorage.getItem('currentUser'));
    }

    showNotification(message, type) {
        // Remove existing messages
        const existingMessage = document.querySelector('.message');
        if (existingMessage) {
            existingMessage.remove();
        }

        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${type}`;
        messageDiv.textContent = message;
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: white;
            font-weight: 500;
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;

        if (type === 'success') {
            messageDiv.style.background = '#27ae60';
        } else if (type === 'error') {
            messageDiv.style.background = '#e74c3c';
        } else {
            messageDiv.style.background = '#3498db';
        }

        document.body.appendChild(messageDiv);

        setTimeout(() => {
            messageDiv.remove();
        }, 3000);
    }

    showPage(pageId) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        
        // Show target page
        const targetPage = document.getElementById(`${pageId}`);
        if (targetPage) {
            targetPage.classList.add('active');
        }
        
        // Update navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.page === pageId.replace('-page', '')) {
                link.classList.add('active');
            }
        });
        
        // Reload data if needed
        if (pageId === 'complaints-page') {
            this.loadComplaintsList();
        } else if (pageId === 'profile-page') {
            this.loadProfileData();
        }
    }

    // Refresh complaints data (call this when user logs in/out)
    refreshData() {
        this.currentUser = JSON.parse(localStorage.getItem('currentUser'));
        this.complaints = JSON.parse(localStorage.getItem('complaintSystemComplaints')) || [];
        this.loadComplaintsList();
        this.loadProfileData();
    }
}

// Initialize complaints manager when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.complaintsManager = new ComplaintsManager();
});

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ComplaintsManager;
}