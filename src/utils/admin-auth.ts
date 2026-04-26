/**
 * Lightweight client-side admin auth for The Dungeon Traders.
 *
 * NOTE: This is a frontend-only gate stored in localStorage. It is intended for
 * managing the in-app premium-bot catalogue and member view. It does NOT secure
 * any server resources and should not be used to protect sensitive data.
 */

const SESSION_KEY = 'dt_admin_session_v1';
const ACCOUNTS_KEY = 'dt_admin_accounts_v1';

export interface AdminAccount {
    email: string;
    password: string;
    name: string;
    role: 'super-admin' | 'admin';
    createdAt: number;
}

const DEFAULT_ADMIN: AdminAccount = {
    email: 'admin@digitalpanthers.com',
    password: 'Mulloh1998.',
    name: 'Digital Panthers Admin',
    role: 'super-admin',
    createdAt: Date.now(),
};

export const getAdminAccounts = (): AdminAccount[] => {
    if (typeof window === 'undefined') return [DEFAULT_ADMIN];
    try {
        const raw = localStorage.getItem(ACCOUNTS_KEY);
        if (!raw) {
            localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([DEFAULT_ADMIN]));
            return [DEFAULT_ADMIN];
        }
        const list: AdminAccount[] = JSON.parse(raw);
        // ensure the default super-admin always exists
        if (!list.find(a => a.email.toLowerCase() === DEFAULT_ADMIN.email.toLowerCase())) {
            list.unshift(DEFAULT_ADMIN);
            localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));
        }
        return list;
    } catch {
        return [DEFAULT_ADMIN];
    }
};

export const saveAdminAccounts = (accounts: AdminAccount[]) => {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
};

export interface AdminSession {
    email: string;
    name: string;
    role: AdminAccount['role'];
    loggedInAt: number;
}

export const getAdminSession = (): AdminSession | null => {
    if (typeof window === 'undefined') return null;
    try {
        const raw = localStorage.getItem(SESSION_KEY);
        if (!raw) return null;
        return JSON.parse(raw) as AdminSession;
    } catch {
        return null;
    }
};

export const adminLogin = (email: string, password: string): AdminSession | null => {
    const accounts = getAdminAccounts();
    const match = accounts.find(
        a => a.email.toLowerCase() === email.trim().toLowerCase() && a.password === password
    );
    if (!match) return null;
    const session: AdminSession = {
        email: match.email,
        name: match.name,
        role: match.role,
        loggedInAt: Date.now(),
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
};

export const adminLogout = () => {
    localStorage.removeItem(SESSION_KEY);
};
