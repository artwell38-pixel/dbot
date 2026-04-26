import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { requestOidcAuthentication } from '@deriv-com/auth-client';
import { generateOAuthURL } from '@/components/shared';
import { standalone_routes } from '@/components/shared/utils/routes/routes';
import { handleOidcAuthFailure } from '@/utils/auth-utils';
import './landing.scss';

type Instrument = {
    sym: string;
    price: number;
    decimals: number;
    seedDelta: number;
};

type Trade = {
    id: number;
    name: string;
    initials: string;
    instrument: string;
    side: 'BOUGHT' | 'SOLD';
    pnl: number;
    secondsAgo: number;
};

const INSTRUMENTS: Instrument[] = [
    { sym: 'VOLATILITY 10 INDEX', price: 4_905.67, decimals: 2, seedDelta: 0.42 },
    { sym: 'VOLATILITY 25 INDEX', price: 3_151.17, decimals: 2, seedDelta: 0.18 },
    { sym: 'VOLATILITY 50 (1S) INDEX', price: 333_411.28, decimals: 2, seedDelta: -0.12 },
    { sym: 'VOLATILITY 75 (1S) INDEX', price: 5_200.83, decimals: 2, seedDelta: 0.34 },
    { sym: 'VOLATILITY 100 (1S) INDEX', price: 1_396.85, decimals: 2, seedDelta: -0.04 },
    { sym: 'XAU/USD', price: 2_348.42, decimals: 2, seedDelta: 0.21 },
    { sym: 'BTC/USD', price: 67_240.0, decimals: 2, seedDelta: 0.7 },
    { sym: 'ETH/USD', price: 3_512.0, decimals: 2, seedDelta: -0.2 },
    { sym: 'EUR/USD', price: 1.0843, decimals: 4, seedDelta: 0.05 },
    { sym: 'GBP/USD', price: 1.2671, decimals: 4, seedDelta: -0.04 },
    { sym: 'USD/JPY', price: 154.23, decimals: 3, seedDelta: 0.12 },
    { sym: 'BOOM 1000', price: 8_412.6, decimals: 2, seedDelta: -0.3 },
    { sym: 'CRASH 500', price: 6_103.4, decimals: 2, seedDelta: 0.6 },
    { sym: 'SOL/USD', price: 168.42, decimals: 2, seedDelta: -0.5 },
];

const TRADER_NAMES = [
    'Marcus Vega',
    'Aisha Okonkwo',
    'Liam Carter',
    'Priya Raman',
    'Jin Park',
    'Sofia Martins',
    'Diego Santos',
    'Hana Yamato',
    'Tunde Bello',
    'Elena Petrova',
    'Amir Hassan',
    'Ngozi Eze',
    'Rafael Costa',
    'Mei Zhang',
    'Kwame Asante',
    'Yara Khoury',
];

const TOP_TRADERS = [
    { name: 'Marcus V.', tag: 'Synthetics specialist', basePoints: 18_420 },
    { name: 'Aisha O.', tag: 'FX scalper', basePoints: 16_240 },
    { name: 'Liam C.', tag: 'Crypto swing', basePoints: 14_890 },
    { name: 'Priya R.', tag: 'Pattern hunter', basePoints: 12_155 },
    { name: 'Jin P.', tag: 'Bot architect', basePoints: 10_873 },
];

const QUOTES = [
    {
        text: '“The Dungeon Traders gave me the structure I was missing. I built my first profitable bot in a weekend — no code, just blocks.”',
        name: 'Daniel R.',
        role: 'Funded Trader · 14 months in',
        initials: 'DR',
    },
    {
        text: '“Live charts, instant execution, and a community that actually shares strategies. The closest I’ve found to a real trading floor online.”',
        name: 'Sofia M.',
        role: 'Synthetic Index Trader',
        initials: 'SM',
    },
    {
        text: '“I went from blowing demo accounts to running 4 strategies in parallel. The free bots library is genuinely a cheat code.”',
        name: 'Kwame A.',
        role: 'Algo trader · Lagos',
        initials: 'KA',
    },
];

const initials = (name: string) =>
    name
        .split(' ')
        .map(p => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

const fmt = (n: number, decimals = 2) =>
    n.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });

const fmtCompact = (n: number) => {
    if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
    return n.toFixed(0);
};

/* ───────────────────── live data hooks ───────────────────── */

const useTicker = () => {
    const [items, setItems] = useState<Instrument[]>(() => INSTRUMENTS.map(i => ({ ...i })));
    const [deltas, setDeltas] = useState<Record<string, number>>(() =>
        Object.fromEntries(INSTRUMENTS.map(i => [i.sym, i.seedDelta]))
    );
    const [dirs, setDirs] = useState<Record<string, 'up' | 'down'>>(() =>
        Object.fromEntries(INSTRUMENTS.map(i => [i.sym, i.seedDelta >= 0 ? 'up' : 'down']))
    );

    useEffect(() => {
        const id = setInterval(() => {
            setItems(prev =>
                prev.map(it => {
                    const drift = (Math.random() - 0.5) * 0.0042;
                    const next = Math.max(0.0001, it.price * (1 + drift));
                    return { ...it, price: next };
                })
            );
            setDeltas(prev => {
                const next = { ...prev };
                INSTRUMENTS.forEach(i => {
                    const d = prev[i.sym] + (Math.random() - 0.5) * 0.18;
                    next[i.sym] = Math.max(-2.4, Math.min(2.4, d));
                });
                return next;
            });
            setDirs(prev => {
                const next = { ...prev };
                INSTRUMENTS.forEach(i => {
                    next[i.sym] = Math.random() < 0.52 ? 'up' : 'down';
                });
                return next;
            });
        }, 1200);
        return () => clearInterval(id);
    }, []);

    return { items, deltas, dirs };
};

const useLiveStats = () => {
    const [traders, setTraders] = useState(7_482);
    const [trades, setTrades] = useState(184_722);
    const [volume, setVolume] = useState(48_320_410);
    const [winRate, setWinRate] = useState(67.2);

    useEffect(() => {
        const id = setInterval(() => {
            setTraders(w => Math.max(5_000, Math.min(12_000, w + Math.round((Math.random() - 0.45) * 22))));
            setTrades(t => t + Math.floor(2 + Math.random() * 8));
            setVolume(g => g + Math.floor(120 + Math.random() * 1_800));
            setWinRate(r => Math.max(58, Math.min(74, r + (Math.random() - 0.5) * 0.18)));
        }, 1300);
        return () => clearInterval(id);
    }, []);

    return { traders, trades, volume, winRate };
};

const useTradesFeed = (instruments: Instrument[]) => {
    const [feed, setFeed] = useState<Trade[]>([]);
    const idRef = useRef(0);
    const insRef = useRef(instruments);

    useEffect(() => {
        insRef.current = instruments;
    }, [instruments]);

    useEffect(() => {
        const push = () => {
            const list = insRef.current;
            const ins = list[Math.floor(Math.random() * list.length)];
            const win = Math.random() < 0.68;
            const pnl = win ? 14 + Math.random() * 1_320 : -(10 + Math.random() * 780);
            const name = TRADER_NAMES[Math.floor(Math.random() * TRADER_NAMES.length)];
            idRef.current += 1;
            const entry: Trade = {
                id: idRef.current,
                name,
                initials: initials(name),
                instrument: ins.sym,
                side: Math.random() < 0.5 ? 'BOUGHT' : 'SOLD',
                pnl,
                secondsAgo: 0,
            };
            setFeed(prev => [entry, ...prev].slice(0, 7));
        };
        for (let i = 0; i < 6; i++) push();
        const id = setInterval(push, 2_400);
        const ageId = setInterval(() => {
            setFeed(prev => prev.map(t => ({ ...t, secondsAgo: t.secondsAgo + 1 })));
        }, 1_000);
        return () => {
            clearInterval(id);
            clearInterval(ageId);
        };
    }, []);

    return feed;
};

/* ───────────────────── hero chart card ───────────────────── */

type ChartPoint = { x: number; y: number };

const useChartSeries = (count = 60) => {
    const [series, setSeries] = useState<number[]>(() => {
        const arr: number[] = [];
        let v = 50;
        for (let i = 0; i < count; i++) {
            v += (Math.random() - 0.45) * 6;
            v = Math.max(10, Math.min(95, v));
            arr.push(v);
        }
        return arr;
    });

    useEffect(() => {
        const id = setInterval(() => {
            setSeries(prev => {
                const last = prev[prev.length - 1];
                const next = Math.max(10, Math.min(95, last + (Math.random() - 0.5) * 6));
                return [...prev.slice(1), next];
            });
        }, 800);
        return () => clearInterval(id);
    }, []);

    return series;
};

const ChartPreview: React.FC<{ instrument: Instrument; deltaPct: number }> = ({ instrument, deltaPct }) => {
    const series = useChartSeries(60);
    const w = 600;
    const h = 240;
    const pad = 8;

    const points: ChartPoint[] = useMemo(() => {
        const min = Math.min(...series);
        const max = Math.max(...series);
        const range = Math.max(1, max - min);
        const stepX = (w - pad * 2) / (series.length - 1);
        return series.map((v, i) => ({
            x: pad + i * stepX,
            y: pad + ((max - v) / range) * (h - pad * 2),
        }));
    }, [series]);

    const linePath = useMemo(() => {
        if (!points.length) return '';
        return points
            .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
            .join(' ');
    }, [points]);

    const areaPath = useMemo(() => {
        if (!points.length) return '';
        const line = points
            .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
            .join(' ');
        const last = points[points.length - 1];
        const first = points[0];
        return `${line} L ${last.x.toFixed(2)} ${h - pad} L ${first.x.toFixed(2)} ${h - pad} Z`;
    }, [points]);

    const isUp = deltaPct >= 0;
    const stroke = isUp ? 'var(--dt-green)' : 'var(--dt-red-bright)';
    const last = points[points.length - 1];

    return (
        <div className='dt__show-chart'>
            <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio='none'>
                <defs>
                    <linearGradient id='dt-area-up' x1='0' x2='0' y1='0' y2='1'>
                        <stop offset='0%' stopColor='#1ec885' stopOpacity='0.32' />
                        <stop offset='100%' stopColor='#1ec885' stopOpacity='0' />
                    </linearGradient>
                    <linearGradient id='dt-area-down' x1='0' x2='0' y1='0' y2='1'>
                        <stop offset='0%' stopColor='#ed2837' stopOpacity='0.32' />
                        <stop offset='100%' stopColor='#ed2837' stopOpacity='0' />
                    </linearGradient>
                </defs>
                {/* grid */}
                {[0.25, 0.5, 0.75].map(g => (
                    <line
                        key={g}
                        x1={pad}
                        x2={w - pad}
                        y1={pad + (h - pad * 2) * g}
                        y2={pad + (h - pad * 2) * g}
                        stroke='rgba(255,255,255,0.04)'
                        strokeDasharray='3 4'
                    />
                ))}
                <path d={areaPath} fill={isUp ? 'url(#dt-area-up)' : 'url(#dt-area-down)'} />
                <path d={linePath} fill='none' stroke={stroke} strokeWidth={2.2} strokeLinejoin='round' strokeLinecap='round' />
                {last && (
                    <>
                        <circle cx={last.x} cy={last.y} r={6} fill={stroke} opacity={0.18} />
                        <circle cx={last.x} cy={last.y} r={3} fill={stroke} />
                    </>
                )}
            </svg>
        </div>
    );
};

/* ───────────────────── icons ───────────────────── */

const Icon = {
    Bolt: () => (
        <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden>
            <path d='M13 2 4 14h6l-1 8 9-12h-6l1-8z' />
        </svg>
    ),
    Arrow: () => (
        <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden>
            <path d='M5 12h14M13 5l7 7-7 7' />
        </svg>
    ),
    Rocket: () => (
        <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden>
            <path d='M14 4s5-1 6 0 0 6 0 6l-8 8-3-3 5-5z' />
            <path d='M9 11l-4 1-2 2 3 3 2-2 1-4z' />
        </svg>
    ),
    Chart: () => (
        <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden>
            <path d='M4 19h16M6 16V9M11 16V5M16 16v-7M21 16v-3' />
        </svg>
    ),
    Cpu: () => (
        <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden>
            <rect x='5' y='5' width='14' height='14' rx='2' />
            <rect x='9' y='9' width='6' height='6' />
            <path d='M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3' />
        </svg>
    ),
    Layers: () => (
        <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden>
            <path d='M12 2 2 8l10 6 10-6-10-6z' />
            <path d='M2 16l10 6 10-6M2 12l10 6 10-6' />
        </svg>
    ),
    Search: () => (
        <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden>
            <circle cx='11' cy='11' r='7' />
            <path d='m21 21-4.3-4.3' />
        </svg>
    ),
    Users: () => (
        <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden>
            <path d='M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2' />
            <circle cx='9' cy='7' r='4' />
            <path d='M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75' />
        </svg>
    ),
    Cup: () => (
        <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden>
            <path d='M6 4h12v6a6 6 0 0 1-12 0V4z' />
            <path d='M6 6H3a3 3 0 0 0 3 3M18 6h3a3 3 0 0 1-3 3M9 22h6M12 18v4' />
        </svg>
    ),
    Star: () => (
        <svg viewBox='0 0 24 24' fill='currentColor' aria-hidden>
            <path d='M12 2l3 7h7l-5.5 4.5L18.5 22 12 17.7 5.5 22l2-8.5L2 9h7z' />
        </svg>
    ),
    Shield: () => (
        <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden>
            <path d='M12 2 4 6v6c0 5 3.5 9 8 10 4.5-1 8-5 8-10V6l-8-4z' />
            <path d='m9 12 2 2 4-4' />
        </svg>
    ),
    Tick: () => (
        <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5' aria-hidden>
            <path d='M5 13l4 4L19 7' />
        </svg>
    ),
    SmallChart: () => (
        <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden>
            <path d='m3 17 5-5 4 4 9-10' />
            <path d='M14 6h7v7' />
        </svg>
    ),
};

/* ───────────────────── component ───────────────────── */

const Landing: React.FC = () => {
    const navigate = useNavigate();
    const { items, deltas, dirs } = useTicker();
    const stats = useLiveStats();
    const feed = useTradesFeed(items);
    const [loggingIn, setLoggingIn] = useState(false);

    const handleEnter = useCallback(async () => {
        if (loggingIn) return;
        setLoggingIn(true);
        try {
            await requestOidcAuthentication({
                redirectCallbackUri: `${window.location.origin}/callback`,
            });
        } catch (err) {
            try {
                handleOidcAuthFailure(err);
                window.location.replace(generateOAuthURL());
            } catch {
                setLoggingIn(false);
            }
        }
    }, [loggingIn]);

    const handleSignup = useCallback(() => {
        window.open(standalone_routes.signup, '_blank', 'noopener');
    }, []);

    const handleExplore = useCallback(() => {
        navigate('/dashboard');
    }, [navigate]);

    const tickerItems = useMemo(() => items.concat(items), [items]);
    const heroInstrument = items.find(i => i.sym === 'VOLATILITY 75 (1S) INDEX') ?? items[0];
    const heroDelta = deltas[heroInstrument?.sym] ?? 0;

    return (
        <div className='dt'>
            {/* live ticker */}
            <div className='dt__ticker'>
                <div className='dt__ticker-track'>
                    <div className='dt__ticker-stream'>
                        {tickerItems.map((it, idx) => {
                            const d = deltas[it.sym] || 0;
                            const dir = dirs[it.sym] || (d >= 0 ? 'up' : 'down');
                            return (
                                <div className='dt__ticker-item' key={`${it.sym}-${idx}`}>
                                    <span className='dt__ticker-item__icon'>
                                        <Icon.SmallChart />
                                    </span>
                                    <span className='dt__ticker-item__sym'>{it.sym}</span>
                                    <span className={`dt__ticker-item__price ${dir}`}>{fmt(it.price, it.decimals)}</span>
                                    <span className={`dt__ticker-item__delta ${d >= 0 ? 'up' : 'down'}`}>
                                        {d >= 0 ? '▲' : '▼'} {Math.abs(d).toFixed(2)}%
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* sticky header */}
            <header className='dt__header'>
                <nav className='dt__nav'>
                    <div className='dt__nav-brand'>
                        <div className='dt__nav-logo'>
                            <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.5'>
                                <path d='m3 17 5-5 4 4 9-10' />
                                <path d='M14 6h7v7' />
                            </svg>
                        </div>
                        <div className='dt__nav-name'>
                            The Dungeon <em>Traders</em>
                        </div>
                    </div>
                    <div className='dt__nav-links'>
                        <a className='is-active' href='#home'>
                            Home
                        </a>
                        <a href='#start'>Start Here</a>
                        <a href='#software'>Software</a>
                        <a href='#academy'>Academy</a>
                        <a href='#analysis'>Analysis Lab</a>
                        <a href='#voices'>Testimonials</a>
                        <a href='#join'>Contact</a>
                    </div>
                    <div className='dt__nav-actions'>
                        <button className='dt__btn dt__btn--text' onClick={handleExplore}>
                            <Icon.Search />
                        </button>
                        <button
                            className='dt__btn dt__btn--dark'
                            onClick={handleEnter}
                            disabled={loggingIn}
                        >
                            {loggingIn ? 'Signing in…' : 'Sign In'}
                        </button>
                    </div>
                </nav>
            </header>

            {/* hero */}
            <section id='home' className='dt__hero'>
                <div className='dt__hero-grid' />
                <div className='dt__hero-inner'>
                    <div>
                        <div className='dt__hero-eyebrow'>
                            <Icon.Bolt /> No Experience Required
                        </div>
                        <h1 className='dt__hero-title'>
                            Trade Like a <em>Legend</em>
                        </h1>
                        <p className='dt__hero-sub'>
                            Master the markets with The Dungeon Traders. Battle-tested bots, expert strategies,
                            live analysis, and a community of traders who actually share what works — built on
                            top of the Deriv platform.
                        </p>
                        <div className='dt__hero-cta'>
                            <button
                                className='dt__btn dt__btn--red'
                                onClick={handleEnter}
                                disabled={loggingIn}
                            >
                                <Icon.Rocket />
                                {loggingIn ? 'Opening Account…' : 'Create Free Trading Account'}
                                <Icon.Arrow />
                            </button>
                            <button className='dt__btn dt__btn--ghost' onClick={handleExplore}>
                                Start Trading Now <Icon.Arrow />
                            </button>
                        </div>
                        <div className='dt__hero-trust'>
                            <span className='dt__hero-trust-dot' />
                            Free demo account · No credit card required · 24/7 support
                        </div>

                        <div className='dt__hero-stats'>
                            <div className='dt__hero-stat'>
                                <div className='dt__hero-stat__icon icon-users'>
                                    <Icon.Users />
                                </div>
                                <div>
                                    <div className='dt__hero-stat__value'>
                                        {stats.traders.toLocaleString()}+
                                    </div>
                                    <div className='dt__hero-stat__label'>Active Traders</div>
                                </div>
                            </div>
                            <div className='dt__hero-stat'>
                                <div className='dt__hero-stat__icon icon-cup'>
                                    <Icon.Cup />
                                </div>
                                <div>
                                    <div className='dt__hero-stat__value'>5+ Years</div>
                                    <div className='dt__hero-stat__label'>Experience</div>
                                </div>
                            </div>
                            <div className='dt__hero-stat'>
                                <div className='dt__hero-stat__icon icon-star'>
                                    <Icon.Star />
                                </div>
                                <div>
                                    <div className='dt__hero-stat__value'>4.8★</div>
                                    <div className='dt__hero-stat__label'>Average Rating</div>
                                </div>
                            </div>
                            <div className='dt__hero-stat'>
                                <div className='dt__hero-stat__icon icon-shield'>
                                    <Icon.Shield />
                                </div>
                                <div>
                                    <div className='dt__hero-stat__value'>Trusted</div>
                                    <div className='dt__hero-stat__label'>Platform</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* live chart card */}
                    <div className='dt__show'>
                        <div className='dt__show-pulse'>Live</div>
                        <div className='dt__show-head'>
                            <div className='dt__show-title'>
                                <span className='dt__show-title-pair'>{heroInstrument?.sym}</span>
                                <span className='dt__show-title-tag'>1S Tick</span>
                            </div>
                            <div className='dt__show-price'>
                                {fmt(heroInstrument?.price ?? 0, heroInstrument?.decimals ?? 2)}
                                <small style={{ color: heroDelta >= 0 ? 'var(--dt-green)' : 'var(--dt-red-bright)' }}>
                                    {heroDelta >= 0 ? '▲' : '▼'} {Math.abs(heroDelta).toFixed(2)}%
                                </small>
                            </div>
                        </div>
                        <ChartPreview instrument={heroInstrument} deltaPct={heroDelta} />
                        <div className='dt__show-feet'>
                            <div className='dt__show-feet-cell'>
                                <div className='dt__show-feet-cell__label'>Bid</div>
                                <div className='dt__show-feet-cell__value'>
                                    {fmt((heroInstrument?.price ?? 0) - 0.42, heroInstrument?.decimals ?? 2)}
                                </div>
                            </div>
                            <div className='dt__show-feet-cell'>
                                <div className='dt__show-feet-cell__label'>Ask</div>
                                <div className='dt__show-feet-cell__value'>
                                    {fmt((heroInstrument?.price ?? 0) + 0.38, heroInstrument?.decimals ?? 2)}
                                </div>
                            </div>
                            <div className='dt__show-feet-cell'>
                                <div className='dt__show-feet-cell__label'>Vol 24h</div>
                                <div className='dt__show-feet-cell__value'>${fmtCompact(stats.volume / 4)}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* live counters */}
            <section className='dt__section' id='start' style={{ paddingTop: 0 }}>
                <div className='dt__counters'>
                    <div className='dt__counters-cell'>
                        <div className='dt__counters-label'>Traders Online Now</div>
                        <div className='dt__counters-value'>{stats.traders.toLocaleString()}</div>
                        <div className='dt__counters-foot'>● Live</div>
                    </div>
                    <div className='dt__counters-cell'>
                        <div className='dt__counters-label'>Trades Executed (24h)</div>
                        <div className='dt__counters-value'>{stats.trades.toLocaleString()}</div>
                        <div className='dt__counters-foot'>▲ +{Math.floor(2 + Math.random() * 6)} just now</div>
                    </div>
                    <div className='dt__counters-cell'>
                        <div className='dt__counters-label'>Volume Traded (USD)</div>
                        <div className='dt__counters-value'>${fmtCompact(stats.volume)}</div>
                        <div className='dt__counters-foot'>▲ Streaming</div>
                    </div>
                    <div className='dt__counters-cell'>
                        <div className='dt__counters-label'>Win-Rate (1k contracts)</div>
                        <div className='dt__counters-value'>{stats.winRate.toFixed(1)}%</div>
                        <div className={`dt__counters-foot ${stats.winRate < 65 ? 'down' : ''}`}>
                            {stats.winRate >= 65 ? '▲' : '▼'} Last hour
                        </div>
                    </div>
                </div>
            </section>

            {/* software / features */}
            <section className='dt__section dt__section--dark' id='software'>
                <div className='dt__section-inner'>
                    <div className='dt__section-head'>
                        <div className='dt__section-eyebrow'>The Software</div>
                        <h2 className='dt__section-title'>
                            Three weapons. <em>Endless edge.</em>
                        </h2>
                        <p className='dt__section-sub'>
                            Every Dungeon Trader gets the same arsenal: a no-code bot forge, live institutional-grade
                            charts, and a vault of pre-built strategies tested on real market conditions.
                        </p>
                    </div>

                    <div className='dt__features'>
                        <div className='dt__feature'>
                            <div className='dt__feature-icon'>
                                <Icon.Cpu />
                            </div>
                            <h3 className='dt__feature-title'>Bot Forge</h3>
                            <p className='dt__feature-text'>
                                Drag-and-drop blocks to build custom trading bots — no code, no math degree. Stack
                                conditions, attach indicators, set risk, and deploy on demo or live.
                            </p>
                            <div className='dt__feature-link'>
                                Open Bot Builder <Icon.Arrow />
                            </div>
                        </div>
                        <div className='dt__feature'>
                            <div className='dt__feature-icon'>
                                <Icon.Chart />
                            </div>
                            <h3 className='dt__feature-title'>Analysis Lab</h3>
                            <p className='dt__feature-text'>
                                Live candlesticks, indicators, and tick-by-tick depth on synthetics, FX, and crypto.
                                Spot the move before you swing.
                            </p>
                            <div className='dt__feature-link'>
                                Launch Charts <Icon.Arrow />
                            </div>
                        </div>
                        <div className='dt__feature'>
                            <div className='dt__feature-icon'>
                                <Icon.Layers />
                            </div>
                            <h3 className='dt__feature-title'>Strategy Vault</h3>
                            <p className='dt__feature-text'>
                                12+ ready-to-load bots from veteran traders — Speed Trading, AI Trading, Pattern
                                Analysis. Tweak the stake, hit run, and let it work around the clock.
                            </p>
                            <div className='dt__feature-link'>
                                Browse Free Bots <Icon.Arrow />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* live trades + leaderboard */}
            <section className='dt__section' id='analysis'>
                <div className='dt__section-head'>
                    <div className='dt__section-eyebrow'>Analysis Lab · Live</div>
                    <h2 className='dt__section-title'>
                        See the floor in <em>real time.</em>
                    </h2>
                    <p className='dt__section-sub'>
                        Every trade, every win, every leaderboard move — streamed straight from the Dungeon
                        Traders battlefield.
                    </p>
                </div>

                <div className='dt__live'>
                    <div className='dt__panel'>
                        <div className='dt__panel-head'>
                            <div className='dt__panel-title'>Live Trades Feed</div>
                            <div className='dt__panel-live'>Streaming</div>
                        </div>
                        <div className='dt__panel-body'>
                            {feed.map(t => (
                                <div className='dt__feed-row' key={t.id}>
                                    <div className='dt__feed-row__avatar'>{t.initials}</div>
                                    <div className='dt__feed-row__main'>
                                        <div className='dt__feed-row__name'>{t.name}</div>
                                        <div className='dt__feed-row__action'>
                                            {t.side === 'BOUGHT' ? 'opened long on' : 'opened short on'}{' '}
                                            <b>{t.instrument}</b>
                                            <span className='dt__feed-row__time'>
                                                {t.secondsAgo === 0 ? 'just now' : `${t.secondsAgo}s ago`}
                                            </span>
                                        </div>
                                    </div>
                                    <div className={`dt__feed-row__amount ${t.pnl >= 0 ? 'up' : 'down'}`}>
                                        {t.pnl >= 0 ? '+' : '−'}${fmt(Math.abs(t.pnl), 2)}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className='dt__panel'>
                        <div className='dt__panel-head'>
                            <div className='dt__panel-title'>Top Traders · Season VII</div>
                            <div className='dt__panel-live'>Live</div>
                        </div>
                        <div className='dt__panel-body'>
                            {TOP_TRADERS.map((t, i) => (
                                <div className='dt__rank-row' key={t.name}>
                                    <div className={`dt__rank-pos ${i < 3 ? 'top' : ''}`}>
                                        {String(i + 1).padStart(2, '0')}
                                    </div>
                                    <div className='dt__rank-meta'>
                                        <div className='dt__rank-name'>{t.name}</div>
                                        <div className='dt__rank-tag'>{t.tag}</div>
                                    </div>
                                    <div className='dt__rank-points'>
                                        +{(t.basePoints + Math.floor(stats.trades / (40 + i * 6))).toLocaleString()}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* testimonials */}
            <section className='dt__section dt__section--dark' id='voices'>
                <div className='dt__section-inner'>
                    <div className='dt__section-head'>
                        <div className='dt__section-eyebrow'>Trader Voices</div>
                        <h2 className='dt__section-title'>
                            What our community is <em>actually</em> saying.
                        </h2>
                        <p className='dt__section-sub'>
                            No paid actors. No screenshots. Real traders who put in the screen time.
                        </p>
                    </div>

                    <div className='dt__quotes'>
                        {QUOTES.map(q => (
                            <div className='dt__quote' key={q.name}>
                                <div className='dt__quote-rate'>★★★★★</div>
                                <p className='dt__quote-text'>{q.text}</p>
                                <div className='dt__quote-who'>
                                    <div className='dt__quote-avatar'>{q.initials}</div>
                                    <div>
                                        <div className='dt__quote-name'>{q.name}</div>
                                        <div className='dt__quote-role'>{q.role}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className='dt__section dt__section--cta' id='join'>
                <div className='dt__cta'>
                    <h2>
                        Ready to trade like a <em>legend?</em>
                    </h2>
                    <p>
                        Open a free demo account in under a minute, or sign in with your Deriv credentials and
                        jump straight into the dungeon.
                    </p>
                    <div className='dt__cta-actions'>
                        <button
                            className='dt__btn dt__btn--red'
                            onClick={handleEnter}
                            disabled={loggingIn}
                        >
                            <Icon.Rocket />
                            {loggingIn ? 'Opening Account…' : 'Create Free Trading Account'}
                            <Icon.Arrow />
                        </button>
                        <button className='dt__btn dt__btn--dark' onClick={handleSignup}>
                            Open Live Account
                        </button>
                        <button className='dt__btn dt__btn--ghost' onClick={handleExplore}>
                            Explore the Trading Hall <Icon.Arrow />
                        </button>
                    </div>
                </div>
            </section>

            <footer className='dt__foot'>
                <div className='dt__foot-inner'>
                    <div>© {new Date().getFullYear()} The Dungeon Traders · powered by the Deriv platform</div>
                    <small>
                        Trading carries risk. Live numbers and trader names on this page are illustrative and
                        regenerated locally for ambience.
                    </small>
                </div>
            </footer>
        </div>
    );
};

export default Landing;
