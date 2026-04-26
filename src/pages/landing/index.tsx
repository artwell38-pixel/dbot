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
    seedDelta: number;
};

type Victory = {
    id: number;
    name: string;
    instrument: string;
    side: 'WON' | 'LOST';
    amount: number;
};

const INSTRUMENTS: Instrument[] = [
    { sym: 'BTC/USD', price: 67_240, seedDelta: 0.7 },
    { sym: 'ETH/USD', price: 3_512, seedDelta: -0.2 },
    { sym: 'XAU/USD', price: 2_348, seedDelta: 0.3 },
    { sym: 'EUR/USD', price: 1.0843, seedDelta: 0.05 },
    { sym: 'GBP/USD', price: 1.2671, seedDelta: -0.04 },
    { sym: 'USD/JPY', price: 154.23, seedDelta: 0.12 },
    { sym: 'V75 INDEX', price: 312_487, seedDelta: 1.4 },
    { sym: 'BOOM 1000', price: 8_412.6, seedDelta: -0.3 },
    { sym: 'CRASH 500', price: 6_103.4, seedDelta: 0.6 },
    { sym: 'SOL/USD', price: 168.42, seedDelta: -0.5 },
];

const WARRIOR_NAMES = [
    'Kael the Bold',
    'Mira Stormcaller',
    'Goro Ironfist',
    'Lyra Nightshade',
    'Brann Wolfheart',
    'Thalia Dawnstrike',
    'Vex Hexblade',
    'Aric Sunspear',
    'Nyx Voidwalker',
    'Roric Emberhand',
    'Sira Bladewind',
    'Daku Stormrune',
    'Cyra Goldveil',
    'Helga Pricewright',
    'Ozzun the Quick',
    'Ravia Pipfist',
];

const TOP_GUILDS = [
    { name: 'The Iron Pip', points: 184_220 },
    { name: 'House Volatility', points: 162_408 },
    { name: 'Order of the Candle', points: 148_902 },
    { name: 'The Bollinger Knights', points: 121_550 },
    { name: 'Golden Cross Cabal', points: 108_730 },
];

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

const Particles: React.FC = () => {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const canvas = ref.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let raf = 0;
        let w = 0;
        let h = 0;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        type Spark = {
            x: number;
            y: number;
            vy: number;
            r: number;
            hue: number;
            life: number;
        };
        const sparks: Spark[] = [];

        const resize = () => {
            w = canvas.clientWidth;
            h = canvas.clientHeight;
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();
        window.addEventListener('resize', resize);

        const spawn = () => {
            sparks.push({
                x: Math.random() * w,
                y: h + 10,
                vy: 0.2 + Math.random() * 0.6,
                r: 0.5 + Math.random() * 1.6,
                hue: Math.random() < 0.5 ? 38 : Math.random() < 0.7 ? 18 : 285,
                life: 1,
            });
        };

        const tick = () => {
            ctx.clearRect(0, 0, w, h);
            if (sparks.length < 90 && Math.random() < 0.4) spawn();
            for (let i = sparks.length - 1; i >= 0; i--) {
                const s = sparks[i];
                s.y -= s.vy;
                s.x += Math.sin(s.y * 0.01) * 0.3;
                s.life -= 0.0025;
                if (s.life <= 0 || s.y < -10) {
                    sparks.splice(i, 1);
                    continue;
                }
                const alpha = Math.max(0, s.life) * 0.85;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fillStyle = `hsla(${s.hue}, 90%, 65%, ${alpha})`;
                ctx.shadowBlur = 12;
                ctx.shadowColor = `hsla(${s.hue}, 90%, 60%, ${alpha})`;
                ctx.fill();
            }
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);

        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', resize);
        };
    }, []);
    return <canvas ref={ref} className='dungeon__particles' />;
};

const useTicker = () => {
    const [items, setItems] = useState<Instrument[]>(() => INSTRUMENTS.map(i => ({ ...i })));
    const [deltas, setDeltas] = useState<Record<string, number>>(() =>
        Object.fromEntries(INSTRUMENTS.map(i => [i.sym, i.seedDelta]))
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
        }, 1100);
        return () => clearInterval(id);
    }, []);

    return { items, deltas };
};

const useLiveStats = () => {
    const [warriors, setWarriors] = useState(2_184);
    const [trades, setTrades] = useState(184_722);
    const [gold, setGold] = useState(48_320_410);
    const [winRate, setWinRate] = useState(67.2);

    useEffect(() => {
        const id = setInterval(() => {
            setWarriors(w => Math.max(1_400, Math.min(3_200, w + Math.round((Math.random() - 0.45) * 18))));
            setTrades(t => t + Math.floor(2 + Math.random() * 7));
            setGold(g => g + Math.floor(80 + Math.random() * 1_400));
            setWinRate(r => Math.max(58, Math.min(74, r + (Math.random() - 0.5) * 0.18)));
        }, 1200);
        return () => clearInterval(id);
    }, []);

    return { warriors, trades, gold, winRate };
};

const useVictoriesFeed = (instruments: Instrument[]) => {
    const [feed, setFeed] = useState<Victory[]>([]);
    const idRef = useRef(0);
    const instrumentsRef = useRef(instruments);

    useEffect(() => {
        instrumentsRef.current = instruments;
    }, [instruments]);

    useEffect(() => {
        const push = () => {
            const list = instrumentsRef.current;
            const ins = list[Math.floor(Math.random() * list.length)];
            const wonRoll = Math.random();
            const side: Victory['side'] = wonRoll < 0.68 ? 'WON' : 'LOST';
            const amount =
                side === 'WON' ? 12 + Math.random() * 1_240 : -(8 + Math.random() * 740);
            idRef.current += 1;
            const entry = {
                id: idRef.current,
                name: WARRIOR_NAMES[Math.floor(Math.random() * WARRIOR_NAMES.length)],
                instrument: ins.sym,
                side,
                amount,
            };
            setFeed(prev => [entry, ...prev].slice(0, 8));
        };
        // seed initial feed
        for (let i = 0; i < 6; i++) push();
        const id = setInterval(push, 2_400);
        return () => clearInterval(id);
    }, []);

    return feed;
};

const Landing: React.FC = () => {
    const navigate = useNavigate();
    const { items, deltas } = useTicker();
    const stats = useLiveStats();
    const feed = useVictoriesFeed(items);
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

    return (
        <div className='dungeon'>
            <div className='dungeon__noise' />
            <Particles />

            {/* live ticker */}
            <div className='dungeon__ticker'>
                <div className='dungeon__ticker-label'>Live Oracle</div>
                <div className='dungeon__ticker-track'>
                    <div className='dungeon__ticker-stream'>
                        {tickerItems.map((it, idx) => {
                            const d = deltas[it.sym] || 0;
                            const dir = d >= 0 ? 'up' : 'down';
                            const decimals = it.price > 1000 ? 2 : 4;
                            return (
                                <div className='dungeon__ticker-item' key={`${it.sym}-${idx}`}>
                                    <span className='dungeon__ticker-item__sym'>{it.sym}</span>
                                    <span className='dungeon__ticker-item__price'>{fmt(it.price, decimals)}</span>
                                    <span className={`dungeon__ticker-item__delta ${dir}`}>
                                        {d >= 0 ? '+' : ''}
                                        {d.toFixed(2)}%
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className='dungeon__shell'>
                {/* nav */}
                <nav className='dungeon__nav'>
                    <div className='dungeon__nav-brand'>
                        <div className='dungeon__nav-sigil'>D</div>
                        <div className='dungeon__nav-title'>The Dungeon Traders</div>
                    </div>
                    <div className='dungeon__nav-links'>
                        <a href='#tomes'>The Tomes</a>
                        <a href='#hall'>Hall of Heroes</a>
                        <a href='#rite'>The Rite</a>
                    </div>
                    <div className='dungeon__nav-cta'>
                        <button className='dungeon__btn dungeon__btn--ghost' onClick={handleSignup}>
                            Become a Warrior
                        </button>
                        <button
                            className='dungeon__btn dungeon__btn--gold'
                            onClick={handleEnter}
                            disabled={loggingIn}
                        >
                            {loggingIn ? 'Opening Gate…' : 'Log In'}
                        </button>
                    </div>
                </nav>

                {/* hero */}
                <section className='dungeon__hero'>
                    <div>
                        <div className='dungeon__hero-eyebrow'>
                            <span /> Markets are open · forge your strategy
                        </div>
                        <h1 className='dungeon__hero-title'>
                            Brave the markets. <em>Conquer the volatility.</em> Claim your treasure.
                        </h1>
                        <p className='dungeon__hero-sub'>
                            The Dungeon Traders is where strategists become legends. Forge automated battle-bots,
                            scout the live charts, and battle synthetic indices and FX pairs around the clock —
                            no coding spells required.
                        </p>
                        <div className='dungeon__hero-cta'>
                            <button
                                className='dungeon__btn dungeon__btn--ember'
                                onClick={handleEnter}
                                disabled={loggingIn}
                            >
                                {loggingIn ? 'Summoning Portal…' : 'Enter The Dungeon'}
                            </button>
                            <button className='dungeon__btn dungeon__btn--ghost' onClick={handleExplore}>
                                Explore Trading Hall
                            </button>
                        </div>
                        <div className='dungeon__hero-trust'>
                            <span className='dungeon__hero-trust-pip' />
                            {stats.warriors.toLocaleString()} warriors online · markets streaming live
                        </div>
                    </div>

                    <div className='dungeon__orb' aria-hidden>
                        <div className='dungeon__orb-ring' />
                        <div className='dungeon__orb-ring dungeon__orb-ring--mid' />
                        <div className='dungeon__orb-ring dungeon__orb-ring--inner' />
                        <span className='dungeon__orb-rune dungeon__orb-rune--n'>᛫ ᚠ ᛫</span>
                        <span className='dungeon__orb-rune dungeon__orb-rune--e'>᛫ ᚱ ᛫</span>
                        <span className='dungeon__orb-rune dungeon__orb-rune--s'>᛫ ᚷ ᛫</span>
                        <span className='dungeon__orb-rune dungeon__orb-rune--w'>᛫ ᛟ ᛫</span>
                        <div className='dungeon__orb-core' />
                        <div className='dungeon__orb-stat'>
                            Win-rate · <b>{stats.winRate.toFixed(1)}%</b>
                        </div>
                    </div>
                </section>

                {/* live stats */}
                <section className='dungeon__stats'>
                    <div className='dungeon__stats-card'>
                        <div className='dungeon__stats-label'>Warriors Online</div>
                        <div className='dungeon__stats-value'>{stats.warriors.toLocaleString()}</div>
                        <div className='dungeon__stats-foot'>● Streaming live</div>
                    </div>
                    <div className='dungeon__stats-card'>
                        <div className='dungeon__stats-label'>Trades Cast (24h)</div>
                        <div className='dungeon__stats-value'>{stats.trades.toLocaleString()}</div>
                        <div className='dungeon__stats-foot'>▲ +{Math.floor(2 + Math.random() * 6)} just now</div>
                    </div>
                    <div className='dungeon__stats-card'>
                        <div className='dungeon__stats-label'>Gold Mined (USD)</div>
                        <div className='dungeon__stats-value'>${fmtCompact(stats.gold)}</div>
                        <div className='dungeon__stats-foot'>▲ Treasury growing</div>
                    </div>
                    <div className='dungeon__stats-card'>
                        <div className='dungeon__stats-label'>Guild Win-Rate</div>
                        <div className='dungeon__stats-value'>{stats.winRate.toFixed(1)}%</div>
                        <div
                            className={`dungeon__stats-foot ${stats.winRate < 65 ? 'down' : ''}`}
                        >
                            {stats.winRate >= 65 ? '▲' : '▼'} Last 1,000 contracts
                        </div>
                    </div>
                </section>

                {/* features */}
                <section id='tomes' className='dungeon__section'>
                    <div className='dungeon__section-eyebrow'>The Sacred Tomes</div>
                    <h2 className='dungeon__section-title'>Three artifacts. Endless strategies.</h2>
                    <p className='dungeon__section-sub'>
                        Every dungeoneer needs the right gear. These are the relics that turn raw market chaos
                        into repeatable, battle-tested loot.
                    </p>

                    <div className='dungeon__tomes'>
                        <div className='dungeon__tome'>
                            <div className='dungeon__tome-icon'>⚒</div>
                            <h3 className='dungeon__tome-title'>The Forge</h3>
                            <p className='dungeon__tome-text'>
                                Drag &amp; drop blocks to craft trading bots without writing a single rune of code.
                                Stack quick strategies, save your blueprints, and unleash them on demo or real markets.
                            </p>
                            <div className='dungeon__tome-tag'>● Bot Builder</div>
                        </div>

                        <div className='dungeon__tome'>
                            <div className='dungeon__tome-icon'>🜔</div>
                            <h3 className='dungeon__tome-title'>The Battlemap</h3>
                            <p className='dungeon__tome-text'>
                                Live candlestick charts, indicators, and tick-by-tick depth on synthetics, FX,
                                and crypto. Scout the next move before you swing your blade.
                            </p>
                            <div className='dungeon__tome-tag'>● Live Charting</div>
                        </div>

                        <div className='dungeon__tome'>
                            <div className='dungeon__tome-icon'>✦</div>
                            <h3 className='dungeon__tome-title'>The Auto-Quests</h3>
                            <p className='dungeon__tome-text'>
                                Curated bot templates from veteran adventurers. Load a quest, tweak your stake,
                                and let the dungeon do the heavy lifting around the clock.
                            </p>
                            <div className='dungeon__tome-tag'>● Free Bots Library</div>
                        </div>
                    </div>
                </section>

                {/* live feed + leaderboard */}
                <section id='hall' className='dungeon__section'>
                    <div className='dungeon__section-eyebrow'>Hall of Heroes</div>
                    <h2 className='dungeon__section-title'>Victories streaming from the deep.</h2>
                    <p className='dungeon__section-sub'>
                        Every blow landed, every pip claimed. Watch the dungeon breathe in real time.
                    </p>

                    <div className='dungeon__victories'>
                        <div className='dungeon__feed'>
                            <div className='dungeon__feed-head'>
                                <div className='dungeon__feed-title'>Live Battle Feed</div>
                                <div className='dungeon__feed-live'>Live</div>
                            </div>
                            <ul className='dungeon__feed-list'>
                                {feed.map(v => (
                                    <li key={v.id} className='dungeon__feed-item'>
                                        <div className='dungeon__feed-item__name'>{v.name}</div>
                                        <div className='dungeon__feed-item__action'>
                                            {v.side === 'WON' ? 'claimed treasure on' : 'fell to'} {v.instrument}
                                        </div>
                                        <div
                                            className={`dungeon__feed-item__amount ${v.amount >= 0 ? 'up' : 'down'}`}
                                        >
                                            {v.amount >= 0 ? '+' : '−'}${fmt(Math.abs(v.amount), 2)}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className='dungeon__rank'>
                            <h3 className='dungeon__rank-title'>Top Guilds (Season VII)</h3>
                            {TOP_GUILDS.map((g, i) => (
                                <div className='dungeon__rank-row' key={g.name}>
                                    <div className='dungeon__rank-pos'>{String(i + 1).padStart(2, '0')}</div>
                                    <div className='dungeon__rank-name'>{g.name}</div>
                                    <div className='dungeon__rank-points'>
                                        {(g.points + Math.floor(stats.trades / 18)).toLocaleString()} XP
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* CTA */}
                <section id='rite' className='dungeon__cta'>
                    <h2>The gate stands open. Will you cross?</h2>
                    <p>
                        Sign in with your Deriv keystone or carve a new identity into the stone. Either path
                        leads to the same hall — the markets, the bots, the loot.
                    </p>
                    <div className='dungeon__cta-actions'>
                        <button
                            className='dungeon__btn dungeon__btn--ember'
                            onClick={handleEnter}
                            disabled={loggingIn}
                        >
                            {loggingIn ? 'Opening Gate…' : 'Enter The Dungeon'}
                        </button>
                        <button className='dungeon__btn dungeon__btn--gold' onClick={handleSignup}>
                            Become a Warrior
                        </button>
                        <button className='dungeon__btn dungeon__btn--ghost' onClick={handleExplore}>
                            Peek the Trading Hall
                        </button>
                    </div>
                </section>

                <footer className='dungeon__foot'>
                    <div>The Dungeon Traders · forged on the Deriv keep</div>
                    <small>
                        Trading involves risk. Names and figures in the Hall of Heroes are illustrative and
                        regenerated locally for ambience.
                    </small>
                </footer>
            </div>
        </div>
    );
};

export default Landing;
