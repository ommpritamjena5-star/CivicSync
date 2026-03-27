export type ComplaintCategory = 'Road/Infrastructure' | 'Water Supply' | 'Electricity' | 'Sanitation' | 'Public Security' | 'Other';
export type ComplaintStatus = 'Pending' | 'In Progress' | 'Escalated' | 'Resolved';

export interface Complaint {
    id: string;
    citizenName: string;
    email: string;
    phone: string;
    location: string;
    category: ComplaintCategory;
    description: string;
    status: ComplaintStatus;
    date: string;
    department: string;
    evidence?: { name: string; data: string; mimeType: string }[];
}

const BASE_URL = import.meta.env.VITE_API_URL || 'https://civicsync-7cu6.onrender.com';
export const API_URL = `${BASE_URL}/api`;

export const getComplaints = async (category?: string): Promise<Complaint[]> => {
    try {
        const url = category ? `${API_URL}/complaints?category=${category}` : `${API_URL}/complaints`;
        const response = await fetch(url);
        if (!response.ok) return [];
        const data = await response.json();
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error('Error fetching complaints:', error);
        return [];
    }
};

export const saveComplaint = async (complaintData: Omit<Complaint, 'id' | 'status' | 'date' | 'department'>): Promise<Complaint> => {
    const response = await fetch(`${API_URL}/complaints`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(complaintData)
    });

    if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || `Failed to save complaint: ${response.statusText}`);
    }

    return await response.json();
};

export const updateComplaintsStatus = async (ids: string[], newStatus: ComplaintStatus): Promise<void> => {
    try {
        await fetch(`${API_URL}/complaints/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids, status: newStatus })
        });
    } catch (error) {
        console.error('Error updating status:', error);
    }
};

export const escalateComplaint = async (id: string): Promise<void> => {
    try {
        await fetch(`${API_URL}/complaints/escalate`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
    } catch (error) {
        console.error('Error escalating complaint:', error);
    }
};

export const getComplaintById = async (id: string): Promise<Complaint | undefined> => {
    const complaints = await getComplaints();
    return complaints.find(c => c.id === id);
};

export const getStats = async () => {
    try {
        const response = await fetch(`${API_URL}/stats`);
        if (!response.ok) throw new Error('Stats fetch failed');
        const data = await response.json();
        return {
            total: data.total ?? 0,
            pending: data.pending ?? 0,
            inProgress: data.inProgress ?? 0,
            resolved: data.resolved ?? 0,
            avgResolution: data.avgResolution ?? 'N/A'
        };
    } catch (error) {
        console.error('Error fetching stats:', error);
        return { total: 0, pending: 0, inProgress: 0, resolved: 0, avgResolution: 'N/A' };
    }
};
