import { useEffect, useMemo, useState } from 'react';
import { observer } from 'mobx-react-lite';
import { useStore } from '@/hooks/useStore';
import { load, save_types } from '@/external/bot-skeleton';
import {
    BOT_CATEGORIES,
    BotCategory,
    CATEGORY_META,
    CatalogBot,
    getAllBots,
} from './bots-catalog';
import './free-bots.scss';

const PENDING_KEY = 'dt_pending_bot_v1';

const CategoryIcon = ({ icon }: { icon: string }) => {
    switch (icon) {
        case 'parity':
            return (
                <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
                    <circle cx='8' cy='12' r='4' />
                    <circle cx='16' cy='12' r='4' />
                </svg>
            );
        case 'compare':
            return (
                <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
                    <path d='M3 12h18M9 6l-6 6 6 6M15 6l6 6-6 6' />
                </svg>
            );
        case 'arrow':
            return (
                <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
                    <path d='m3 17 5-5 4 4 9-10' />
                    <path d='M14 6h7v7' />
                </svg>
            );
        case 'target':
            return (
                <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
                    <circle cx='12' cy='12' r='9' />
                    <circle cx='12' cy='12' r='5' />
                    <circle cx='12' cy='12' r='1.5' fill='currentColor' />
                </svg>
            );
        case 'cpu':
            return (
                <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
                    <rect x='5' y='5' width='14' height='14' rx='2' />
                    <rect x='9' y='9' width='6' height='6' />
                </svg>
            );
        case 'bolt':
            return (
                <svg viewBox='0 0 24 24' fill='currentColor'>
                    <path d='M13 2 4 14h6l-1 8 9-12h-6l1-8z' />
                </svg>
            );
        case 'layers':
            return (
                <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
                    <path d='M12 2 2 8l10 6 10-6-10-6z' />
                    <path d='M2 16l10 6 10-6M2 12l10 6 10-6' />
                </svg>
            );
        default:
            return null;
    }
};

const FreeBots = observer(() => {
    const store = useStore();
    const dashboard = store?.dashboard;
    const [loadingBotId, setLoadingBotId] = useState<string | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<BotCategory | 'All'>('All');
    const [search, setSearch] = useState('');
    const [allBots, setAllBots] = useState<CatalogBot[]>(() => getAllBots());

    useEffect(() => {
        const refresh = () => setAllBots(getAllBots());
        window.addEventListener('storage', refresh);
        window.addEventListener('dt-bots-updated', refresh);
        return () => {
            window.removeEventListener('storage', refresh);
            window.removeEventListener('dt-bots-updated', refresh);
        };
    }, []);

    const filteredBots = useMemo(() => {
        const term = search.trim().toLowerCase();
        return allBots.filter(bot => {
            if (selectedCategory !== 'All' && bot.category !== selectedCategory) return false;
            if (!term) return true;
            return (
                bot.name.toLowerCase().includes(term) ||
                bot.description.toLowerCase().includes(term) ||
                bot.market.toLowerCase().includes(term)
            );
        });
    }, [allBots, selectedCategory, search]);

    const grouped = useMemo(() => {
        const map: Record<string, CatalogBot[]> = { Premium: [] };
        BOT_CATEGORIES.forEach(c => (map[c] = []));
        filteredBots.forEach(bot => {
            if (bot.isPremium) map['Premium'].push(bot);
            else map[bot.category]?.push(bot);
        });
        return map;
    }, [filteredBots]);

    const totalCount = allBots.length;

    const loadBot = async (bot: CatalogBot) => {
        try {
            setLoadingBotId(bot.id);
            let xmlContent = bot.xmlContent;

            if (!xmlContent) {
                const response = await fetch(`/bots/${bot.fileName}`);
                if (!response.ok) throw new Error('Failed to fetch bot file');
                xmlContent = await response.text();
            }

            const workspaceReady =
                Boolean((window as any).Blockly?.derivWorkspace) && Boolean(dashboard);

            if (workspaceReady) {
                await load({
                    block_string: xmlContent,
                    file_name: bot.name,
                    workspace: (window as any).Blockly.derivWorkspace,
                    from: save_types.LOCAL,
                    drop_event: null,
                    strategy_id: null,
                    showIncompatibleStrategyDialog: null,
                });
                dashboard?.setActiveTab(1);
                window.location.hash = 'bot_builder';
            } else {
                // Stash the bot and redirect to dashboard — it will auto-load there
                sessionStorage.setItem(
                    PENDING_KEY,
                    JSON.stringify({ name: bot.name, xml: xmlContent })
                );
                window.location.href = `/dashboard${window.location.search}#bot_builder`;
            }
        } catch (error) {
            console.error('Error loading bot:', error);
        } finally {
            setLoadingBotId(null);
        }
    };

    const renderCard = (bot: CatalogBot) => {
        const meta = CATEGORY_META[bot.category];
        const accent = bot.accent || meta.color;
        return (
            <div
                key={bot.id}
                className={`fb-card ${bot.isPremium ? 'fb-card--premium' : ''}`}
                style={{ ['--accent' as any]: accent }}
            >
                {bot.isPremium && <div className='fb-card__premium-flag'>PREMIUM · 98% WIN RATE</div>}
                <div className='fb-card__top'>
                    <div className='fb-card__icon'>
                        <CategoryIcon icon={meta.icon} />
                    </div>
                    <div className='fb-card__rate'>
                        <div className='fb-card__rate-value'>{bot.winRate}%</div>
                        <div className='fb-card__rate-label'>Win-Rate</div>
                    </div>
                </div>
                <div className='fb-card__cat'>{bot.category}</div>
                <h3 className='fb-card__title'>{bot.name}</h3>
                <p className='fb-card__desc'>{bot.description}</p>
                <div className='fb-card__market'>
                    <span className='fb-card__market-dot' />
                    {bot.market}
                </div>
                <button
                    className='fb-card__btn'
                    onClick={() => loadBot(bot)}
                    disabled={loadingBotId === bot.id}
                >
                    {loadingBotId === bot.id ? (
                        <>
                            <span className='fb-card__spin' /> Loading…
                        </>
                    ) : (
                        <>
                            Load into Bot Builder
                            <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
                                <path d='M5 12h14M12 5l7 7-7 7' />
                            </svg>
                        </>
                    )}
                </button>
            </div>
        );
    };

    return (
        <div className='fb'>
            <div className='fb__hero'>
                <div className='fb__hero-eyebrow'>Strategy Vault</div>
                <h1 className='fb__hero-title'>
                    {totalCount}+ battle-tested bots, <em>ready to deploy.</em>
                </h1>
                <p className='fb__hero-sub'>
                    Pick a strategy that matches your style — Even/Odd, Over/Under, Rise/Fall, Digit Match,
                    AI ensembles, speed scalpers and accumulators. Tap a card and the bot loads straight into the
                    Bot Builder.
                </p>

                <div className='fb__toolbar'>
                    <div className='fb__search'>
                        <svg width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2'>
                            <circle cx='11' cy='11' r='7' />
                            <path d='m21 21-4.3-4.3' />
                        </svg>
                        <input
                            type='text'
                            placeholder='Search bots, markets, strategies…'
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                    <div className='fb__cats'>
                        <button
                            className={`fb__cat ${selectedCategory === 'All' ? 'is-active' : ''}`}
                            onClick={() => setSelectedCategory('All')}
                        >
                            All ({totalCount})
                        </button>
                        {BOT_CATEGORIES.map(cat => {
                            const count = allBots.filter(b => b.category === cat).length;
                            if (count === 0) return null;
                            return (
                                <button
                                    key={cat}
                                    className={`fb__cat ${selectedCategory === cat ? 'is-active' : ''}`}
                                    style={{ ['--cat' as any]: CATEGORY_META[cat].color }}
                                    onClick={() => setSelectedCategory(cat)}
                                >
                                    {cat} ({count})
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {grouped['Premium'].length > 0 && (
                <section className='fb__section'>
                    <div className='fb__sec-head'>
                        <h2>
                            🐆 Panther Premium <em>· 98% Win-Rate Edition</em>
                        </h2>
                        <p>House-grade bots curated by The Dungeon Traders. Best risk-to-reward we ship.</p>
                    </div>
                    <div className='fb__grid'>{grouped['Premium'].map(renderCard)}</div>
                </section>
            )}

            {BOT_CATEGORIES.map(cat => {
                if (!grouped[cat]?.length) return null;
                const meta = CATEGORY_META[cat];
                return (
                    <section className='fb__section' key={cat}>
                        <div className='fb__sec-head'>
                            <h2 style={{ ['--accent' as any]: meta.color }}>
                                <span className='fb__sec-icon'>
                                    <CategoryIcon icon={meta.icon} />
                                </span>
                                {cat}
                            </h2>
                            <p>{meta.description}</p>
                        </div>
                        <div className='fb__grid'>{grouped[cat].map(renderCard)}</div>
                    </section>
                );
            })}

            {filteredBots.length === 0 && (
                <div className='fb__empty'>
                    No bots match your filters. Try clearing search or selecting <strong>All</strong>.
                </div>
            )}

            <div className='fb__foot'>
                Trading carries risk. Always test on a demo account before going live.
            </div>
        </div>
    );
});

export default FreeBots;
