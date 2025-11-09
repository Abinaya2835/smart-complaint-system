// Admin Panel JavaScript
class AdminPanel {
    constructor() {
        this.currentAdmin = null;
        this.complaints = JSON.parse(localStorage.getItem('complaintSystemComplaints')) || [];
        this.users = JSON.parse(localStorage.getItem('complaintSystemUsers')) || [];
        this.init();
    }

    init() {
        this.checkAdminLogin();
        this.setupEventListeners();
    }

    checkAdminLogin() {
        const savedAdmin = localStorage.getItem('currentAdmin');
        if (savedAdmin) {
            this.currentAdmin = JSON.parse(savedAdmin);
            this.showAdminPanel();
        } else {
            this.showLoginPage();
        }
    }

    showLoginPage() {
        document.getElementById('admin-login-page').style.display = 'flex';
        document.getElementById('admin-panel').style.display = 'none';
    }

    showAdminPanel() {
        document.getElementById('admin-login-page').style.display = 'none';
        document.getElementById('admin-panel').style.display = 'block';
        this.setupNavigation();
        this.loadDashboard();
    }

    setupEventListeners() {
        // Admin login form
        document.getElementById('admin-login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAdminLogin();
        });

        // Admin logout
        document.getElementById('adminLogout')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.handleAdminLogout();
        });
    }

    handleAdminLogin() {
        const email = document.getElementById('admin-email').value;
        const password = document.getElementById('admin-password').value;

        if (!email || !password) {
            this.showMessage('Please fill in all fields', 'error');
            return;
        }

        // Check admin credentials
        const admins = JSON.parse(localStorage.getItem('complaintSystemAdmins')) || [];
        const admin = admins.find(a => a.email === email && a.password === password);

        if (admin) {
            this.currentAdmin = admin;
            localStorage.setItem('currentAdmin', JSON.stringify(admin));
            this.showMessage('Admin login successful!', 'success');
            setTimeout(() => {
                this.showAdminPanel();
            }, 1000);
        } else {
            this.showMessage('Invalid admin credentials', 'error');
        }
    }

    handleAdminLogout() {
        this.currentAdmin = null;
        localStorage.removeItem('currentAdmin');
        this.showLoginPage();
        document.getElementById('admin-login-form').reset();
    }

    setupNavigation() {
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = e.currentTarget.dataset.page;
                this.navigateToPage(page);
            });
        });
    }

    navigateToPage(page) {
        // Update menu items
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-page="${page}"]`).classList.add('active');

        // Update pages
        document.querySelectorAll('.admin-page').forEach(page => {
            page.classList.remove('active');
        });
        document.getElementById(`admin-${page}`).classList.add('active');

        // Load page-specific content
        switch(page) {
            case 'dashboard':
                this.loadDashboard();
                break;
            case 'complaints':
                this.loadComplaints();
                break;
            case 'users':
                this.loadUsers();
                break;
            case 'reports':
                this.loadReports();
                break;
        }
    }

    loadDashboard() {
        this.updateStats();
        this.loadRecentComplaints();
        this.loadComplaintsChart();
    }

    updateStats() {
        const total = this.complaints.length;
        const pending = this.complaints.filter(c => c.status === 'pending').length;
        const progress = this.complaints.filter(c => c.status === 'in-progress').length;
        const resolved = this.complaints.filter(c => c.status === 'resolved').length;

        document.getElementById('total-complaints-count').textContent = total;
        document.getElementById('pending-complaints-count').textContent = pending;
        document.getElementById('progress-complaints-count').textContent = progress;
        document.getElementById('resolved-complaints-count').textContent = resolved;
    }

    loadRecentComplaints() {
        const recentList = document.getElementById('recent-complaints-list');
        const recentComplaints = this.complaints
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 5);

        if (recentComplaints.length === 0) {
            recentList.innerHTML = '<p class="empty-state">No complaints found</p>';
            return;
        }

        recentList.innerHTML = recentComplaints.map(complaint => `
            <div class="recent-item">
                <div class="recent-item-info">
                    <div class="recent-item-type">${this.getTypeLabel(complaint.type)}</div>
                    <div class="recent-item-desc">${complaint.description.substring(0, 50)}...</div>
                    <div class="recent-item-meta">
                        <span>By: ${complaint.userName}</span>
                        <span>${new Date(complaint.createdAt).toLocaleDateString()}</span>
                    </div>
                </div>
                <span class="status-badge status-${complaint.status}">
                    ${this.getStatusLabel(complaint.status)}
                </span>
            </div>
        `).join('');
    }

    loadComplaintsChart() {
        const chartContent = document.getElementById('complaints-chart');
        const complaintsByType = this.complaints.reduce((acc, complaint) => {
            acc[complaint.type] = (acc[complaint.type] || 0) + 1;
            return acc;
        }, {});

        if (Object.keys(complaintsByType).length === 0) {
            chartContent.innerHTML = '<p>No data available for chart</p>';
            return;
        }

        // Simple text-based chart for demo
        chartContent.innerHTML = Object.entries(complaintsByType)
            .map(([type, count]) => `
                <div style="margin: 10px 0; padding: 10px; background: #ecf0f1; border-radius: 5px;">
                    <strong>${this.getTypeLabel(type)}:</strong> ${count} complaints
                    <div style="background: #3498db; height: 20px; width: ${(count / Math.max(...Object.values(complaintsByType))) * 100}%; border-radius: 3px; margin-top: 5px;"></div>
                </div>
            `).join('');
    }

    loadComplaints() {
        const tableBody = document.getElementById('complaints-table-body');
        
        if (this.complaints.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 40px;">No complaints found</td></tr>';
            return;
        }

        tableBody.innerHTML = this.complaints.map(complaint => `
            <tr>
                <td>${complaint.id.substring(0, 8)}</td>
                <td>${complaint.userName}</td>
                <td>${this.getTypeLabel(complaint.type)}</td>
                <td title="${complaint.description}">${complaint.description.substring(0, 50)}...</td>
                <td>${complaint.location || 'Not specified'}</td>
                <td><span class="status-badge status-${complaint.status}">${this.getStatusLabel(complaint.status)}</span></td>
                <td>${new Date(complaint.createdAt).toLocaleDateString()}</td>
                <td>
                    <button class="action-btn btn-edit" onclick="adminPanel.viewComplaint('${complaint.id}')">View</button>
                    <button class="action-btn btn-resolve" onclick="adminPanel.updateStatus('${complaint.id}', 'resolved')">Resolve</button>
                    <button class="action-btn btn-progress" onclick="adminPanel.updateStatus('${complaint.id}', 'in-progress')">Progress</button>
                    <button class="action-btn btn-reject" onclick="adminPanel.updateStatus('${complaint.id}', 'rejected')">Reject</button>
                </td>
            </tr>
        `).join('');

        this.setupFilters();
    }

    setupFilters() {
        const statusFilter = document.getElementById('status-filter');
        const typeFilter = document.getElementById('type-filter');

        if (statusFilter) {
            statusFilter.addEventListener('change', () => this.filterComplaints());
        }
        if (typeFilter) {
            typeFilter.addEventListener('change', () => this.filterComplaints());
        }
    }

    filterComplaints() {
        const statusFilter = document.getElementById('status-filter').value;
        const typeFilter = document.getElementById('type-filter').value;

        let filteredComplaints = this.complaints;

        if (statusFilter) {
            filteredComplaints = filteredComplaints.filter(c => c.status === statusFilter);
        }

        if (typeFilter) {
            filteredComplaints = filteredComplaints.filter(c => c.type === typeFilter);
        }

        this.renderFilteredComplaints(filteredComplaints);
    }

    renderFilteredComplaints(complaints) {
        const tableBody = document.getElementById('complaints-table-body');
        
        if (complaints.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 40px;">No complaints match the filters</td></tr>';
            return;
        }

        tableBody.innerHTML = complaints.map(complaint => `
            <tr>
                <td>${complaint.id.substring(0, 8)}</td>
                <td>${complaint.userName}</td>
                <td>${this.getTypeLabel(complaint.type)}</td>
                <td title="${complaint.description}">${complaint.description.substring(0, 50)}...</td>
                <td>${complaint.location || 'Not specified'}</td>
                <td><span class="status-badge status-${complaint.status}">${this.getStatusLabel(complaint.status)}</span></td>
                <td>${new Date(complaint.createdAt).toLocaleDateString()}</td>
                <td>
                    <button class="action-btn btn-edit" onclick="adminPanel.viewComplaint('${complaint.id}')">View</button>
                    <button class="action-btn btn-resolve" onclick="adminPanel.updateStatus('${complaint.id}', 'resolved')">Resolve</button>
                    <button class="action-btn btn-progress" onclick="adminPanel.updateStatus('${complaint.id}', 'in-progress')">Progress</button>
                    <button class="action-btn btn-reject" onclick="adminPanel.updateStatus('${complaint.id}', 'rejected')">Reject</button>
                </td>
            </tr>
        `).join('');
    }

    viewComplaint(complaintId) {
        const complaint = this.complaints.find(c => c.id === complaintId);
        if (complaint) {
            let photoHtml = '';
            if (complaint.photo) {
                photoHtml = `<img src="${complaint.photo}" alt="Complaint photo" style="max-width: 300px; margin-top: 15px; border-radius: 8px;">`;
            }
            
            const modalHtml = `
                <div class="complaint-modal" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000;">
                    <div style="background: white; padding: 30px; border-radius: 10px; max-width: 500px; width: 90%; max-height: 80vh; overflow-y: auto;">
                        <h2>Complaint Details</h2>
                        <p><strong>ID:</strong> ${complaint.id}</p>
                        <p><strong>User:</strong> ${complaint.userName} (${complaint.userEmail})</p>
                        <p><strong>Type:</strong> ${this.getTypeLabel(complaint.type)}</p>
                        <p><strong>Description:</strong> ${complaint.description}</p>
                        <p><strong>Location:</strong> ${complaint.location || 'Not specified'}</p>
                        <p><strong>Status:</strong> <span class="status-badge status-${complaint.status}">${this.getStatusLabel(complaint.status)}</span></p>
                        <p><strong>Submitted:</strong> ${new Date(complaint.createdAt).toLocaleString()}</p>
                        ${photoHtml}
                        <div style="margin-top: 20px; text-align: right;">
                            <button onclick="this.closest('.complaint-modal').remove()" class="btn-secondary">Close</button>
                        </div>
                    </div>
                </div>
            `;
            
            document.body.insertAdjacentHTML('beforeend', modalHtml);
        }
    }

    updateStatus(complaintId, status) {
        const complaint = this.complaints.find(c => c.id === complaintId);
        if (complaint) {
            complaint.status = status;
            complaint.updatedAt = new Date().toISOString();
            localStorage.setItem('complaintSystemComplaints', JSON.stringify(this.complaints));
            
            this.showMessage(`Complaint marked as ${status}!`, 'success');
            this.loadComplaints();
            this.loadDashboard();
        }
    }

    loadUsers() {
        const tableBody = document.getElementById('users-table-body');
        
        if (this.users.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center; padding: 40px;">No users found</td></tr>';
            return;
        }

        tableBody.innerHTML = this.users.map(user => {
            const userComplaints = this.complaints.filter(c => c.userId === user.id);
            
            return `
                <tr>
                    <td>${user.id.substring(0, 8)}</td>
                    <td>${user.name}</td>
                    <td>${user.email}</td>
                    <td>${user.phone}</td>
                    <td>${userComplaints.length}</td>
                    <td>${new Date(user.createdAt).toLocaleDateString()}</td>
                </tr>
            `;
        }).join('');
    }

    loadReports() {
        this.loadMonthlyChart();
        this.loadResolutionChart();
    }

    loadMonthlyChart() {
        const chartContent = document.getElementById('monthly-chart');
        const monthlyData = this.getMonthlyComplaints();
        
        if (monthlyData.length === 0) {
            chartContent.innerHTML = '<p>No data available</p>';
            return;
        }

        chartContent.innerHTML = monthlyData.map(month => `
            <div style="margin: 10px 0; padding: 10px; background: #ecf0f1; border-radius: 5px;">
                <strong>${month.month}:</strong> ${month.count} complaints
                <div style="background: #9b59b6; height: 20px; width: ${(month.count / Math.max(...monthlyData.map(m => m.count))) * 100}%; border-radius: 3px; margin-top: 5px;"></div>
            </div>
        `).join('');
    }

    loadResolutionChart() {
        const chartContent = document.getElementById('resolution-chart');
        const total = this.complaints.length;
        const resolved = this.complaints.filter(c => c.status === 'resolved').length;
        const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;
        
        chartContent.innerHTML = `
            <div style="text-align: center; padding: 20px;">
                <div style="font-size: 48px; color: #27ae60; font-weight: bold; margin: 20px 0;">
                    ${resolutionRate}%
                </div>
                <p>Overall Resolution Rate</p>
                <div style="background: #ecf0f1; height: 20px; border-radius: 10px; margin: 20px 0;">
                    <div style="background: #27ae60; height: 100%; width: ${resolutionRate}%; border-radius: 10px;"></div>
                </div>
                <p><strong>${resolved}</strong> resolved out of <strong>${total}</strong> total complaints</p>
            </div>
        `;
    }

    getMonthlyComplaints() {
        const months = {};
        this.complaints.forEach(complaint => {
            const date = new Date(complaint.createdAt);
            const monthYear = `${date.toLocaleString('default', { month: 'short' })} ${date.getFullYear()}`;
            months[monthYear] = (months[monthYear] || 0) + 1;
        });

        return Object.entries(months).map(([month, count]) => ({ month, count }));
    }

    getTypeLabel(type) {
        const types = {
            'garbage': 'Garbage Accumulation',
            'pothole': 'Pothole',
            'water': 'Water Supply Issue',
            'streetlight': 'Streetlight Problem',
            'drainage': 'Drainage Issue',
            'other': 'Other'
        };
        return types[type] || type;
    }

    getStatusLabel(status) {
        const statuses = {
            'pending': 'Pending',
            'in-progress': 'In Progress',
            'resolved': 'Resolved',
            'rejected': 'Rejected'
        };
        return statuses[status] || status;
    }

    showMessage(message, type) {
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
        } else {
            messageDiv.style.background = '#e74c3c';
        }

        document.body.appendChild(messageDiv);

        setTimeout(() => {
            messageDiv.remove();
        }, 3000);
    }
}

// Initialize admin panel
const adminPanel = new AdminPanel();