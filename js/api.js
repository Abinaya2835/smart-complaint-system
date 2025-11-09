// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// Generic API request function
async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem('token');
    
    const config = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` }),
            ...options.headers
        },
        ...options
    };

    if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
        config.body = JSON.stringify(options.body);
    } else if (options.body) {
        config.body = options.body;
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'API request failed');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Auth API
const authAPI = {
    async login(email, password) {
        return await apiRequest('/auth/login', {
            method: 'POST',
            body: { email, password }
        });
    },

    async register(userData) {
        return await apiRequest('/auth/register', {
            method: 'POST',
            body: userData
        });
    },

    async getCurrentUser() {
        return await apiRequest('/auth/me');
    }
};

// Complaints API
const complaintsAPI = {
    async create(complaintData) {
        return await apiRequest('/complaints', {
            method: 'POST',
            body: complaintData
        });
    },

    async getMyComplaints() {
        return await apiRequest('/complaints/my-complaints');
    },

    async getAllComplaints(filters = {}) {
        const queryParams = new URLSearchParams(filters).toString();
        return await apiRequest(`/complaints?${queryParams}`);
    },

    async updateStatus(complaintId, status, resolutionNotes = '') {
        return await apiRequest(`/complaints/${complaintId}/status`, {
            method: 'PATCH',
            body: { status, resolutionNotes }
        });
    }
};