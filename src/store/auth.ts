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
