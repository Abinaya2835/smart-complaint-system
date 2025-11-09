// Authentication System
class AuthSystem {
    constructor() {
        this.currentUser = null;
        this.users = JSON.parse(localStorage.getItem('complaintSystemUsers')) || [];
        this.admins = JSON.parse(localStorage.getItem('complaintSystemAdmins')) || [];
        
        // Initialize demo admin if not exists
        this.initializeDemoAdmin();
        
        this.init();
    }

    initializeDemoAdmin() {
        if (this.admins.length === 0) {
            const demoAdmin = {
                id: 'admin1',
                email: 'admin@smartcomplaint.com',
                password: 'admin123',
                name: 'System Administrator',
                role: 'admin',
                createdAt: new Date().toISOString()
            };
            this.admins.push(demoAdmin);
            localStorage.setItem('complaintSystemAdmins', JSON.stringify(this.admins));
        }
    }

    init() {
        this.setupEventListeners();
        this.checkAuthState();
    }

    setupEventListeners() {
        // Login/Register tab switching
        document.querySelectorAll('.auth-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.switchAuthTab(e.target.dataset.tab);
            });
        });

        // Login form
        document.getElementById('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // Register form
        document.getElementById('register-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister();
        });

        // Logout button
        document.getElementById('logout-btn')?.addEventListener('click', () => {
            this.handleLogout();
        });

        // Admin logout
        document.getElementById('adminLogout')?.addEventListener('click', () => {
            this.handleAdminLogout();
        });
    }

    switchAuthTab(tab) {
        document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
        
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
        document.getElementById(`${tab}-form`).classList.add('active');
    }

    handleLogin() {
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        if (!email || !password) {
            this.showMessage('Please fill in all fields', 'error');
            return;
        }

        // Check if it's admin login
        if (email === 'admin@smartcomplaint.com') {
            const admin = this.admins.find(a => a.email === email && a.password === password);
            if (admin) {
                this.currentUser = admin;
                localStorage.setItem('currentUser', JSON.stringify(admin));
                this.showMessage('Admin login successful!', 'success');
                setTimeout(() => {
                    window.location.href = 'admin.html';
                }, 1000);
                return;
            }
        }

        // Regular user login
        const user = this.users.find(u => u.email === email && u.password === password);
        if (user) {
            this.currentUser = user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            this.showMessage('Login successful!', 'success');
            this.updateUI();
            this.navigateToPage('home');
        } else {
            this.showMessage('Invalid email or password', 'error');
        }
    }

    handleRegister() {
        const name = document.getElementById('register-name').value;
        const email = document.getElementById('register-email').value;
        const phone = document.getElementById('register-phone').value;
        const password = document.getElementById('register-password').value;
        const confirmPassword = document.getElementById('register-confirm').value;

        if (!name || !email || !phone || !password || !confirmPassword) {
            this.showMessage('Please fill in all fields', 'error');
            return;
        }

        if (password !== confirmPassword) {
            this.showMessage('Passwords do not match', 'error');
            return;
        }

        if (password.length < 6) {
            this.showMessage('Password must be at least 6 characters', 'error');
            return;
        }

        // Check if user already exists
        if (this.users.find(u => u.email === email)) {
            this.showMessage('User with this email already exists', 'error');
            return;
        }

        // Create new user
        const newUser = {
            id: 'user_' + Date.now(),
            name,
            email,
            phone,
            password,
            role: 'user',
            createdAt: new Date().toISOString(),
            complaints: []
        };

        this.users.push(newUser);
        localStorage.setItem('complaintSystemUsers', JSON.stringify(this.users));

        this.showMessage('Registration successful! Please login.', 'success');
        this.switchAuthTab('login');
        document.getElementById('register-form').reset();
    }

    handleLogout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        this.showMessage('Logged out successfully', 'success');
        this.updateUI();
        this.navigateToPage('home');
    }

    handleAdminLogout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }

    checkAuthState() {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.updateUI();
        }
    }

    updateUI() {
        const loginBtn = document.getElementById('loginBtn');
        const navMenu = document.querySelector('.nav-menu');
        
        if (this.currentUser) {
            loginBtn.textContent = 'Logout';
            loginBtn.id = 'logoutBtn';
            loginBtn.addEventListener('click', () => this.handleLogout());
            
            // Update profile info
            if (this.currentUser.role === 'user') {
                document.getElementById('profile-name').textContent = this.currentUser.name;
                document.getElementById('profile-email').textContent = this.currentUser.email;
            }
        } else {
            loginBtn.textContent = 'Login';
            loginBtn.id = 'loginBtn';
            loginBtn.addEventListener('click', () => this.navigateToPage('auth'));
        }
    }

    navigateToPage(page) {
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        document.getElementById(`${page}-page`).classList.add('active');
        
        // Update navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.page === page) {
                link.classList.add('active');
            }
        });
    }

    showMessage(message, type) {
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
        } else {
            messageDiv.style.background = '#e74c3c';
        }

        document.body.appendChild(messageDiv);

        setTimeout(() => {
            messageDiv.remove();
        }, 3000);
    }

    // Check if user is authenticated
    isAuthenticated() {
        return this.currentUser !== null;
    }

    // Check if user is admin
    isAdmin() {
        return this.currentUser && this.currentUser.role === 'admin';
    }

    // Get current user
    getCurrentUser() {
        return this.currentUser;
    }
}

// Initialize authentication system
const authSystem = new AuthSystem();

// Demo credentials for testing:
// Admin: admin@smartcomplaint.com / admin123
// Users: Register through the registration form