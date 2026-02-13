const API_BASE = 'http://localhost:8000/api';

const api = {
    async get(endpoint, params = {}) {
        const url = new URL(`${API_BASE}${endpoint}`, window.location.origin);
        Object.keys(params).forEach(key => url.searchParams.append(key, params[key]));

        try {
            const res = await fetch(url);
            if (res.headers.get('content-type')?.includes('application/json')) {
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || `Server Error: ${res.status}`);
                return data;
            } else {
                const text = await res.text();
                console.error('API Error (Non-JSON):', text);
                throw new Error(`Server Error: ${res.status}. Check console for details.`);
            }
        } catch (error) {
            console.error('API GET Failed:', error);
            throw error;
        }
    },

    async post(endpoint, data) {
        try {
            const res = await fetch(`${API_BASE}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (res.headers.get('content-type')?.includes('application/json')) {
                const responseData = await res.json();
                if (!res.ok) throw new Error(responseData.error || `Server Error: ${res.status}`);
                return responseData;
            } else {
                if (!res.ok) {
                    const text = await res.text();
                    console.error('API Post Error (Non-JSON):', text);
                    throw new Error(`Server Error: ${res.status}`);
                }
                return { message: 'Success' };
            }
        } catch (error) {
            console.error('API POST Failed:', error);
            throw error;
        }
    },

    async put(endpoint, data) {
        try {
            const res = await fetch(`${API_BASE}${endpoint}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (res.headers.get('content-type')?.includes('application/json')) {
                const responseData = await res.json();
                if (!res.ok) throw new Error(responseData.error || `Server Error: ${res.status}`);
                return responseData;
            } else {
                if (!res.ok) throw new Error(`Server Error: ${res.status} ${res.statusText}`);
                return { message: 'Success' };
            }
        } catch (error) {
            console.error('API Call Failed:', error);
            throw error;
        }
    },

    async delete(endpoint) {
        const res = await fetch(`${API_BASE}${endpoint}`, {
            method: 'DELETE'
        });
        return res.json();
    }
};
