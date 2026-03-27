export const login = (department: string) => {
    localStorage.setItem('civicsync_auth', 'true');
    localStorage.setItem('civicsync_department', department);
};
export const logout = () => {
    localStorage.removeItem('civicsync_auth');
    localStorage.removeItem('civicsync_department');
};
export const isAuthenticated = () => !!localStorage.getItem('civicsync_auth');
export const getDepartment = () => localStorage.getItem('civicsync_department') || 'All';

// Citizen Auth
export interface CitizenData {
    name: string;
    email: string;
    password?: string;
    phone: string;
    emergencyName: string;
    emergencyContact: string;
    emergencyEmail: string;
    bloodGroup: string;
    location: string;
}

export const registerCitizen = async (data: CitizenData) => {
    try {
        const BASE_URL = import.meta.env.VITE_API_URL || 'https://civicsync-7cu6.onrender.com';
        const response = await fetch(`${BASE_URL}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        if (!response.ok) throw new Error(result.message);
        
        localStorage.setItem('civicsync_citizen_auth', 'true');
        localStorage.setItem('civicsync_citizen_data', JSON.stringify(result));
        return { success: true, data: result };
    } catch (err: any) {
        return { success: false, error: err.message };
    }
};

export const loginCitizen = async (credentials: { email: string; password?: string; isResetVerification?: boolean; phone?: string }) => {
    try {
        const BASE_URL = import.meta.env.VITE_API_URL || 'https://civicsync-7cu6.onrender.com';
        const endpoint = credentials.isResetVerification ? '/api/auth/reset-password' : '/api/auth/login';
        const response = await fetch(`${BASE_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials)
        });
        
        const result = await response.json();
        if (!response.ok) throw new Error(result.message);
        
        if (!credentials.isResetVerification) {
            localStorage.setItem('civicsync_citizen_auth', 'true');
            localStorage.setItem('civicsync_citizen_data', JSON.stringify(result));
        }
        return { success: true, data: result };
    } catch (err: any) {
        return { success: false, error: err.message };
    }
};

export const resetPassword = async (email: string, password: string) => {
    try {
        const BASE_URL = import.meta.env.VITE_API_URL || 'https://civicsync-7cu6.onrender.com';
        const response = await fetch(`${BASE_URL}/api/auth/set-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        
        const result = await response.json();
        if (!response.ok) throw new Error(result.message);
        
        localStorage.setItem('civicsync_citizen_auth', 'true');
        localStorage.setItem('civicsync_citizen_data', JSON.stringify(result));
        return { success: true };
    } catch (err: any) {
        return { success: false, error: err.message };
    }
};

export const isCitizenAuthenticated = () => !!localStorage.getItem('civicsync_citizen_auth');

export const getCitizenData = (): CitizenData | null => {
    const data = localStorage.getItem('civicsync_citizen_data');
    return data ? JSON.parse(data) : null;
};

export const logoutCitizen = () => {
    localStorage.removeItem('civicsync_citizen_auth');
    localStorage.removeItem('civicsync_citizen_data');
};
