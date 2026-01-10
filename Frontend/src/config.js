const CONFIG = {
    API_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
    SOCKET_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000'
};

// If the API URL has /api at the end, we might want to strip it for the socket connection
// But usually, it's cleaner to have the base domain.
// Based on the user's input: "https://steamgaurd-1.onrender.com" (Base URL)
// So API calls should be `${CONFIG.API_URL}/api`
// And socket calls should be `${CONFIG.SOCKET_URL}` (which handles the socket.io path automatically)

export default CONFIG;
