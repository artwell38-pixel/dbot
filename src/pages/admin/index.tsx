import React, { useEffect, useMemo, useState } from 'react';
import {
    AdminSession,
    adminLogin,
    adminLogout,
    getAdminAccounts,
    getAdminSession,
    saveAdminAccounts,
} from '@/utils/admin-auth';
import {
    BOT_CATEGORIES,
    BotCategory,
    CATEGORY_META,
    CatalogBot,
    loadCustomBots,
    removeCustomBot,
    saveCustomBots,
} from '@/pages/free-bots/bots-catalog';
import DTLogo from '@/components/dt-logo';
import './admin.scss';

type Tab = 'bots' | 'members' | 'admins' | 'settings';

const AdminPage: React.FC = () => {
    const [session, setSession] = useState<AdminSession | null>(() => getAdminSession());
    const [tab, setTab] = useState<Tab>('bots');

    if (!session) return <AdminLogin onLogin={s => setSession(s)} />;

    return (
        <div className='dt-admin'>
            <header className='dt-admin__header'>
                <a href='/' className='dt-admin__brand'>
                    <DTLogo size={32} />
                </a>
                <nav className='dt-admin__nav'>
                    <button className={tab === 'bots' ? 'is-active' : ''} onClick={() => setTab('bots')}>
                        Premium Bots
                    </button>
                    <button className={tab === 'members' ? 'is-active' : ''} onClick={() => setTab('members')}>
                        Members
                    </button>
                    <button className={tab === 'admins' ? 'is-active' : ''} onClick={() => setTab('admins')}>
                        Admins
                    </button>
                    <button className={tab === 'settings' ? 'is-active' : ''} onClick={() => setTab('settings')}>
                        Settings
                    </button>
                </nav>
                <div className='dt-admin__user'>
                    <div className='dt-admin__user-name'>{session.name}</div>
                    <div className='dt-admin__user-role'>{session.role}</div>
                    <button
                        className='dt-admin__logout'
                        onClick={() => {
                            adminLogout();
                            setSession(null);
                        }}
                    >
                        Logout
                    </button>
                </div>
            </header>

            <main className='dt-admin__main'>
                {tab === 'bots' && <PremiumBotsTab />}
                {tab === 'members' && <MembersTab />}
                {tab === 'admins' && <AdminsTab />}
                {tab === 'settings' && <SettingsTab session={session} />}
            </main>
        </div>
    );
};

/* ─── Login ──────────────────────────────────────────── */
const AdminLogin: React.FC<{ onLogin: (s: AdminSession) => void }> = ({ onLogin }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const session = adminLogin(email, password);
        if (!session) {
            setError('Invalid email or password.');
            return;
        }
        onLogin(session);
    };

    return (
        <div className='dt-login'>
            <div className='dt-login__card'>
                <div className='dt-login__brand'>
                    <DTLogo size={48} />
                </div>
                <h1>Admin Console</h1>
                <p>Sign in to manage premium bots, members and platform settings.</p>
                <form onSubmit={submit}>
                    {error && <div className='dt-login__error'>{error}</div>}
                    <label>
                        Email
                        <input
                            type='email'
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            placeholder='admin@digitalpanthers.com'
                            autoFocus
                            required
                        />
                    </label>
                    <label>
                        Password
                        <input
                            type='password'
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            placeholder='••••••••'
                            required
                        />
                    </label>
                    <button type='submit'>Sign in to admin</button>
                </form>
                <div className='dt-login__hint'>
                    Default credentials: <code>admin@digitalpanthers.com</code> / <code>Mulloh1998.</code>
                </div>
                <a href='/' className='dt-login__back'>
                    ← Back to site
                </a>
            </div>
        </div>
    );
};

/* ─── Tab: Premium Bots ──────────────────────────────── */
const PremiumBotsTab: React.FC = () => {
    const [bots, setBots] = useState<CatalogBot[]>(() => loadCustomBots());
    const [showForm, setShowForm] = useState(false);

    const refresh = () => {
        setBots(loadCustomBots());
        window.dispatchEvent(new Event('dt-bots-updated'));
    };

    const onAdded = () => {
        refresh();
        setShowForm(false);
    };

    const onDelete = (id: string) => {
        if (!confirm('Remove this premium bot?')) return;
        removeCustomBot(id);
        refresh();
    };

    return (
        <div className='dt-tab'>
            <div className='dt-tab__head'>
                <div>
                    <h2>Premium Bot Catalogue</h2>
                    <p>Upload .xml strategies and they appear instantly on the Free Bots page with a Premium badge.</p>
                </div>
                <button className='dt-btn dt-btn--primary' onClick={() => setShowForm(s => !s)}>
                    {showForm ? 'Cancel' : '+ Upload premium bot'}
                </button>
            </div>

            {showForm && <PremiumBotForm onAdded={onAdded} />}

            <div className='dt-bots-table'>
                <div className='dt-bots-table__head'>
                    <div>Bot</div>
                    <div>Category</div>
                    <div>Win-Rate</div>
                    <div>Market</div>
                    <div></div>
                </div>
                {bots.length === 0 && (
                    <div className='dt-bots-table__empty'>
                        No custom premium bots yet. Click <strong>+ Upload premium bot</strong> to add one.
                    </div>
                )}
                {bots.map(b => (
                    <div key={b.id} className='dt-bots-table__row'>
                        <div>
                            <div className='dt-bots-table__name'>{b.name}</div>
                            <div className='dt-bots-table__desc'>{b.description}</div>
                        </div>
                        <div>
                            <span className='dt-chip' style={{ background: CATEGORY_META[b.category]?.color }}>
                                {b.category}
                            </span>
                        </div>
                        <div className='dt-bots-table__rate'>{b.winRate}%</div>
                        <div className='dt-bots-table__market'>{b.market}</div>
                        <div>
                            <button className='dt-btn dt-btn--danger' onClick={() => onDelete(b.id)}>
                                Remove
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const PremiumBotForm: React.FC<{ onAdded: () => void }> = ({ onAdded }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState<BotCategory>('Even/Odd');
    const [market, setMarket] = useState('Volatility 100 Index');
    const [winRate, setWinRate] = useState(98);
    const [xml, setXml] = useState('');
    const [fileName, setFileName] = useState('');
    const [error, setError] = useState('');

    const handleFile = (file: File) => {
        if (!file.name.toLowerCase().endsWith('.xml')) {
            setError('Please upload an .xml strategy file.');
            return;
        }
        setError('');
        setFileName(file.name);
        const reader = new FileReader();
        reader.onload = () => setXml(String(reader.result || ''));
        reader.onerror = () => setError('Failed to read file.');
        reader.readAsText(file);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim() || !xml.trim()) {
            setError('Name and XML strategy are required.');
            return;
        }
        const bots = loadCustomBots();
        bots.push({
            id: `custom-${Date.now()}`,
            name: name.trim(),
            description: description.trim() || 'Custom premium bot uploaded by admin.',
            category,
            market,
            winRate: Math.max(1, Math.min(99, Math.round(winRate))),
            isPremium: true,
            isCustom: true,
            fileName: fileName || `${name.trim()}.xml`,
            xmlContent: xml,
            accent: CATEGORY_META[category]?.color,
        });
        saveCustomBots(bots);
        onAdded();
    };

    return (
        <form className='dt-form' onSubmit={submit}>
            {error && <div className='dt-form__error'>{error}</div>}
            <div className='dt-form__row'>
                <label>
                    Bot name
                    <input value={name} onChange={e => setName(e.target.value)} placeholder='e.g. Panther Lightning' />
                </label>
                <label>
                    Win-rate (%)
                    <input
                        type='number'
                        min={1}
                        max={99}
                        value={winRate}
                        onChange={e => setWinRate(Number(e.target.value))}
                    />
                </label>
            </div>
            <label>
                Description
                <textarea
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    rows={2}
                    placeholder='Short pitch shown on the bot card…'
                />
            </label>
            <div className='dt-form__row'>
                <label>
                    Category
                    <select value={category} onChange={e => setCategory(e.target.value as BotCategory)}>
                        {BOT_CATEGORIES.map(c => (
                            <option key={c} value={c}>
                                {c}
                            </option>
                        ))}
                    </select>
                </label>
                <label>
                    Market
                    <input value={market} onChange={e => setMarket(e.target.value)} />
                </label>
            </div>
            <label>
                Strategy XML
                <input
                    type='file'
                    accept='.xml,text/xml'
                    onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
                />
                {fileName && <span className='dt-form__file'>Loaded: {fileName}</span>}
                <textarea
                    value={xml}
                    onChange={e => setXml(e.target.value)}
                    rows={5}
                    placeholder='…or paste the XML strategy here'
                />
            </label>
            <button type='submit' className='dt-btn dt-btn--primary'>
                Save & publish to Free Bots
            </button>
        </form>
    );
};

/* ─── Tab: Members (lightweight, locally cached Deriv accounts) ─── */
const MembersTab: React.FC = () => {
    const members = useMemo(() => {
        try {
            const raw = localStorage.getItem('clientAccounts');
            if (!raw) return [] as Array<{ loginid: string; currency: string; token?: string }>;
            const obj = JSON.parse(raw);
            return Object.entries(obj).map(([loginid, val]) => ({ loginid, ...(val as any) }));
        } catch {
            return [];
        }
    }, []);

    return (
        <div className='dt-tab'>
            <div className='dt-tab__head'>
                <div>
                    <h2>Members</h2>
                    <p>
                        Authenticated trading accounts cached on this device. Account creation/management is handled by
                        Deriv via OAuth — to manage trading users platform-wide, connect a backend (e.g. PostgreSQL +
                        an auth provider).
                    </p>
                </div>
            </div>
            <div className='dt-bots-table'>
                <div className='dt-bots-table__head' style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}>
                    <div>Login ID</div>
                    <div>Currency</div>
                    <div>Type</div>
                    <div>Token</div>
                </div>
                {members.length === 0 && (
                    <div className='dt-bots-table__empty'>No member accounts cached yet.</div>
                )}
                {members.map(m => (
                    <div
                        key={m.loginid}
                        className='dt-bots-table__row'
                        style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr' }}
                    >
                        <div className='dt-bots-table__name'>{m.loginid}</div>
                        <div>{m.currency || '—'}</div>
                        <div>{m.loginid?.startsWith('VR') ? 'Demo' : 'Real'}</div>
                        <div className='dt-bots-table__desc' style={{ fontFamily: 'monospace', fontSize: 12 }}>
                            {m.token ? `${String(m.token).slice(0, 8)}…` : '—'}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

/* ─── Tab: Admins ─── */
const AdminsTab: React.FC = () => {
    const [accounts, setAccounts] = useState(getAdminAccounts());
    const [show, setShow] = useState(false);

    const addAdmin = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const email = String(fd.get('email') || '').trim();
        const password = String(fd.get('password') || '');
        const name = String(fd.get('name') || '').trim();
        if (!email || !password) return;
        const next = [
            ...accounts,
            { email, password, name: name || email, role: 'admin' as const, createdAt: Date.now() },
        ];
        saveAdminAccounts(next);
        setAccounts(next);
        setShow(false);
        e.currentTarget.reset();
    };

    const removeAdmin = (email: string) => {
        if (email.toLowerCase() === 'admin@digitalpanthers.com') return;
        if (!confirm(`Remove admin ${email}?`)) return;
        const next = accounts.filter(a => a.email !== email);
        saveAdminAccounts(next);
        setAccounts(next);
    };

    return (
        <div className='dt-tab'>
            <div className='dt-tab__head'>
                <div>
                    <h2>Admin Accounts</h2>
                    <p>Add additional admins who can manage premium bots and platform content.</p>
                </div>
                <button className='dt-btn dt-btn--primary' onClick={() => setShow(s => !s)}>
                    {show ? 'Cancel' : '+ Add admin'}
                </button>
            </div>
            {show && (
                <form className='dt-form' onSubmit={addAdmin}>
                    <div className='dt-form__row'>
                        <label>
                            Name
                            <input name='name' placeholder='Jane Trader' />
                        </label>
                        <label>
                            Email
                            <input name='email' type='email' required />
                        </label>
                    </div>
                    <label>
                        Password
                        <input name='password' type='password' required />
                    </label>
                    <button type='submit' className='dt-btn dt-btn--primary'>
                        Create admin
                    </button>
                </form>
            )}
            <div className='dt-bots-table'>
                <div className='dt-bots-table__head' style={{ gridTemplateColumns: '2fr 2fr 1fr 1fr 1fr' }}>
                    <div>Name</div>
                    <div>Email</div>
                    <div>Role</div>
                    <div>Created</div>
                    <div></div>
                </div>
                {accounts.map(a => (
                    <div
                        key={a.email}
                        className='dt-bots-table__row'
                        style={{ gridTemplateColumns: '2fr 2fr 1fr 1fr 1fr' }}
                    >
                        <div className='dt-bots-table__name'>{a.name}</div>
                        <div>{a.email}</div>
                        <div>
                            <span className='dt-chip' style={{ background: a.role === 'super-admin' ? '#ed2837' : '#0ea5e9' }}>
                                {a.role}
                            </span>
                        </div>
                        <div className='dt-bots-table__desc'>
                            {new Date(a.createdAt).toLocaleDateString()}
                        </div>
                        <div>
                            {a.email.toLowerCase() !== 'admin@digitalpanthers.com' ? (
                                <button className='dt-btn dt-btn--danger' onClick={() => removeAdmin(a.email)}>
                                    Remove
                                </button>
                            ) : (
                                <span style={{ fontSize: 12, color: '#666' }}>Default</span>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

/* ─── Tab: Settings ─── */
const SETTINGS_KEY = 'dt_site_settings_v1';

interface SiteSettings {
    siteTitle: string;
    tagline: string;
    contactEmail: string;
    telegramUrl: string;
    showTicker: boolean;
}

const DEFAULT_SETTINGS: SiteSettings = {
    siteTitle: 'The Dungeon Traders',
    tagline: 'Trade Like a Legend',
    contactEmail: 'admin@digitalpanthers.com',
    telegramUrl: '',
    showTicker: true,
};

export const getSiteSettings = (): SiteSettings => {
    try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
    } catch {
        return DEFAULT_SETTINGS;
    }
};

const SettingsTab: React.FC<{ session: AdminSession }> = ({ session }) => {
    const [s, setS] = useState<SiteSettings>(() => getSiteSettings());
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        if (!saved) return;
        const t = setTimeout(() => setSaved(false), 1800);
        return () => clearTimeout(t);
    }, [saved]);

    const save = (e: React.FormEvent) => {
        e.preventDefault();
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
        setSaved(true);
        window.dispatchEvent(new Event('dt-settings-updated'));
    };

    return (
        <div className='dt-tab'>
            <div className='dt-tab__head'>
                <div>
                    <h2>Site Settings</h2>
                    <p>Edit content shown across the marketing pages. Stored locally on this device.</p>
                </div>
            </div>
            <form className='dt-form' onSubmit={save}>
                <div className='dt-form__row'>
                    <label>
                        Site title
                        <input value={s.siteTitle} onChange={e => setS({ ...s, siteTitle: e.target.value })} />
                    </label>
                    <label>
                        Tagline
                        <input value={s.tagline} onChange={e => setS({ ...s, tagline: e.target.value })} />
                    </label>
                </div>
                <div className='dt-form__row'>
                    <label>
                        Contact email
                        <input
                            type='email'
                            value={s.contactEmail}
                            onChange={e => setS({ ...s, contactEmail: e.target.value })}
                        />
                    </label>
                    <label>
                        Telegram channel URL
                        <input
                            value={s.telegramUrl}
                            onChange={e => setS({ ...s, telegramUrl: e.target.value })}
                            placeholder='https://t.me/...'
                        />
                    </label>
                </div>
                <label className='dt-form__check'>
                    <input
                        type='checkbox'
                        checked={s.showTicker}
                        onChange={e => setS({ ...s, showTicker: e.target.checked })}
                    />
                    Show live market ticker on landing page
                </label>
                <button type='submit' className='dt-btn dt-btn--primary'>
                    {saved ? '✓ Saved' : 'Save settings'}
                </button>
            </form>
            <div className='dt-meta'>
                Logged in as <strong>{session.email}</strong> · session started{' '}
                {new Date(session.loggedInAt).toLocaleString()}
            </div>
        </div>
    );
};

export default AdminPage;
