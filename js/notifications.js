// Notifications Logic

// Request notification permission
async function requestNotificationPermission() {
    try {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
            await setupFirebaseMessaging();
            showNotification('Notifications enabled!', 'success');
        } else {
            console.log('Notification permission denied');
        }
    } catch (error) {
        console.error('Error requesting notification permission:', error);
    }
}

// Setup Firebase messaging
async function setupFirebaseMessaging() {
    try {
        const messaging = firebase.messaging();
        
        // Request permission and get token
        const token = await messaging.getToken();
        
        if (token) {
            console.log('FCM token:', token);
            // In a real app, send this token to your backend
            await saveFCMToken(token);
        }
        
        // Handle foreground messages
        messaging.onMessage((payload) => {
            console.log('Foreground message:', payload);
            showNotification(payload.notification.title, 'info');
        });
        
    } catch (error) {
        console.error('Error setting up Firebase messaging:', error);
    }
}

// Save FCM token to backend
async function saveFCMToken(token) {
    try {
        // This would send the token to your backend in a real app
        console.log('FCM Token to save:', token);
        // await fetch(`${API_BASE_URL}/users/fcm-token`, {
        //     method: 'POST',
        //     headers: {
        //         'Content-Type': 'application/json',
        //         'Authorization': `Bearer ${localStorage.getItem('token')}`
        //     },
        //     body: JSON.stringify({ fcmToken: token })
        // });
    } catch (error) {
        console.error('Error saving FCM token:', error);
    }
}

// Call this when user logs in
if (getCurrentUser()) {
    requestNotificationPermission();
}