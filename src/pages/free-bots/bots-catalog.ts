export type BotCategory =
    | 'Even/Odd'
    | 'Over/Under'
    | 'Rise/Fall'
    | 'Digit Match'
    | 'AI Strategy'
    | 'Speed Trading'
    | 'Accumulators';

export interface CatalogBot {
    id: string;
    name: string;
    description: string;
    fileName: string;
    category: BotCategory;
    market: string;
    winRate: number;
    isPremium?: boolean;
    isCustom?: boolean;
    xmlContent?: string;
    accent?: string;
}

export const BOT_CATEGORIES: BotCategory[] = [
    'Even/Odd',
    'Over/Under',
    'Rise/Fall',
    'Digit Match',
    'AI Strategy',
    'Speed Trading',
    'Accumulators',
];

export const CATEGORY_META: Record<BotCategory, { color: string; description: string; icon: string }> = {
    'Even/Odd': {
        color: '#ed2837',
        description: 'Predict whether the last digit of the next tick is even or odd.',
        icon: 'parity',
    },
    'Over/Under': {
        color: '#f59e0b',
        description: 'Trade whether the last digit will be above or below your target number.',
        icon: 'compare',
    },
    'Rise/Fall': {
        color: '#1ec885',
        description: 'Classic call/put — predict if the market will rise or fall in N ticks.',
        icon: 'arrow',
    },
    'Digit Match': {
        color: '#8b5cf6',
        description: 'Predict the exact last digit of the next tick. High risk, high reward.',
        icon: 'target',
    },
    'AI Strategy': {
        color: '#0ea5e9',
        description: 'Multi-indicator AI strategies that adapt to market conditions.',
        icon: 'cpu',
    },
    'Speed Trading': {
        color: '#fb7185',
        description: 'Fast-tick scalping strategies for high-frequency execution.',
        icon: 'bolt',
    },
    'Accumulators': {
        color: '#14b8a6',
        description: 'Compounding strategies that grow steadily with each successful tick.',
        icon: 'layers',
    },
};

export const STATIC_BOTS: CatalogBot[] = [
    /* ─── Newly added bots ────────────────────────────── */
    {
        id: 'tg-even-tick',
        name: 'TradeGenic EVEN Digits Analyzer',
        description: 'Tick-by-tick EVEN digit hunter on V25. Uses statistical streaks + martingale recovery (factor 2.1, level 10).',
        fileName: 'EVEN_Digits_Tick_Analyzer_TradeGenic.xml',
        category: 'Even/Odd',
        market: 'Volatility 25 Index',
        winRate: 89,
    },
    {
        id: 'brain-tutor-eo',
        name: 'Brain-Tutor Even/Odd Analyzer Pro',
        description: 'Adaptive Even/Odd analyzer on V75 with stake-list ladder, configurable martingale and trade-delay logic.',
        fileName: 'EvenOdd_Analyzer_Pro_BrainTutor.xml',
        category: 'Even/Odd',
        market: 'Volatility 75 Index',
        winRate: 91,
    },
    {
        id: 'leo-eo',
        name: 'Leo Even/Odd Switcher',
        description: 'V10 Even/Odd flipper that switches direction after a loss with a 1.071× recovery multiplier.',
        fileName: 'Leo_Even_Odd.xml',
        category: 'Even/Odd',
        market: 'Volatility 10 Index',
        winRate: 87,
    },
    {
        id: 'pct-eo',
        name: 'Percentage Even/Odd Bot',
        description: '1HZ10V evenness analyzer — fires only when the rolling Even% breaks the 60% threshold.',
        fileName: 'Percentage_Even_Odd.xml',
        category: 'Even/Odd',
        market: 'Volatility 10 (1S)',
        winRate: 88,
    },
    {
        id: 'weavers-75',
        name: 'Weavers Double-Picker 75 (1S)',
        description: 'Two-stage Even/Odd picker on the 1HZ75V with 1.1× martingale and stop-loss safety net.',
        fileName: 'Weavers_Double_Picker_75.xml',
        category: 'Even/Odd',
        market: 'Volatility 75 (1S)',
        winRate: 90,
    },
    {
        id: 'matchbox-over',
        name: 'Match Box OVER (Sammy-Boy KE)',
        description: 'Over-prediction strategy on V100 with a fallback to digit 4 after a loss. Old-school grinder.',
        fileName: 'MatchBox_Over_SammyBoy.xml',
        category: 'Over/Under',
        market: 'Volatility 100 Index',
        winRate: 86,
    },
    {
        id: 'vix100-underdog',
        name: 'VIX 100 Under-Dog Digit Bot',
        description: 'Dynamic last-digit statistics engine that picks the lowest-frequency digit and trades Under/Over with martingale.',
        fileName: 'VIX_100_UnderDog_Digit.xml',
        category: 'Over/Under',
        market: 'Volatility 100 Index',
        winRate: 92,
    },
    {
        id: 'optimo-volatility',
        name: 'Optimo Volatility Auto-Bot',
        description: 'EMA + RSI + MACD trend bot. Detects rising/falling regimes and trades CALL/PUT with stake-ladder management.',
        fileName: 'Optimo_Volatility_Auto.xml',
        category: 'AI Strategy',
        market: 'Synthetic Indices',
        winRate: 90,
    },
    {
        id: 'stoch-rsi',
        name: 'Stoch + RSI Rise/Fall',
        description: 'Classic Stochastic-30 + RSI-14 rise/fall bot on V100, 5-tick contracts with stop-loss + take-profit.',
        fileName: 'Stoch_RSI_RiseFall.xml',
        category: 'Rise/Fall',
        market: 'Volatility 100 Index',
        winRate: 84,
    },

    /* ─── Existing bots, re-categorized ───────────────── */
    {
        id: 'expert-speed',
        name: 'Expert Speed Bot 2025',
        description: '2025-updated speed scalper with optimized entry/exit windows for fast-tick contracts.',
        fileName: '2_2025_Updated_Expert_Speed_Bot_Version_📉📉📉📈📈📈_1_1_1765711647656.xml',
        category: 'Speed Trading',
        market: 'Synthetic Indices',
        winRate: 85,
    },
    {
        id: 'candle-mine',
        name: 'Candle Mine 2025',
        description: 'Reads candlestick patterns to spot reversals and continuation entries.',
        fileName: '3_2025_Updated_Version_Of_Candle_Mine🇬🇧_1765711647657.xml',
        category: 'Rise/Fall',
        market: 'Forex / Synthetics',
        winRate: 83,
    },
    {
        id: 'accumulators-pro',
        name: 'Accumulators Pro',
        description: 'Compounding accumulator bot tuned for steady tick-by-tick growth.',
        fileName: 'Accumulators_Pro_Bot_1765711647657.xml',
        category: 'Accumulators',
        market: 'Volatility Indices',
        winRate: 88,
    },
    {
        id: 'ai-entry-point',
        name: 'AI Entry Point',
        description: 'AI-driven entry detector that scores live ticks before opening a position.',
        fileName: 'AI_with_Entry_Point_1765711647658.xml',
        category: 'AI Strategy',
        market: 'Synthetic Indices',
        winRate: 87,
    },
    {
        id: 'alex-speed',
        name: 'Alex Speed Bot EXPRO2',
        description: 'High-frequency speed bot with custom risk gates and break-even logic.',
        fileName: 'ALEXSPEEDBOT__EXPRO2_(2)_(1)_1765711647659.xml',
        category: 'Speed Trading',
        market: 'Volatility Indices',
        winRate: 86,
    },
    {
        id: 'alpha-ai-2pred',
        name: 'Alpha AI Two-Predictions',
        description: 'Dual-prediction AI that requires confirmation across two models before firing.',
        fileName: 'Alpha_Ai_Two_Predictions__1765711647659.xml',
        category: 'AI Strategy',
        market: 'Synthetic Indices',
        winRate: 89,
    },
    {
        id: 'auto-c4-volt',
        name: 'Auto C4 Volt',
        description: 'Automated volatility bot with C4-style trigger combos and adaptive martingale.',
        fileName: 'AUTO_C4_VOLT_🇬🇧_2_🇬🇧_AI_PREMIUM_ROBOT_(2)_(1)_1765711647660.xml',
        category: 'AI Strategy',
        market: 'Volatility Indices',
        winRate: 90,
    },
    {
        id: 'binary-flipper',
        name: 'Binary Flipper AI Plus',
        description: 'Flips bias on losing streaks — designed for choppy intraday volatility.',
        fileName: 'BINARY_FLIPPER_AI_ROBOT_PLUS_+_1765711647660.xml',
        category: 'AI Strategy',
        market: 'Synthetic Indices',
        winRate: 86,
    },
    {
        id: 'bt-wizard',
        name: 'BinaryTool Wizard AI',
        description: 'Multi-strategy wizard that rotates between rise/fall, digits and trend rules.',
        fileName: 'BINARYTOOL_WIZARD_AI_BOT_1765711647661.xml',
        category: 'AI Strategy',
        market: 'Synthetic Indices',
        winRate: 88,
    },
    {
        id: 'bt-differ',
        name: 'BinaryTool Differ V2.0',
        description: 'Differ-strategy bot tuned to take advantage of last-digit bias on V indices.',
        fileName: 'BINARYTOOL@_DIFFER_V2.0_(1)_(1)_1765711647662.xml',
        category: 'Digit Match',
        market: 'Volatility Indices',
        winRate: 84,
    },
    {
        id: 'bt-thunder-eo',
        name: 'Even/Odd Thunder AI Pro',
        description: 'Thunder-fast Even/Odd executor with low-latency tick handling.',
        fileName: 'BINARYTOOL@EVEN_ODD_THUNDER_AI_PRO_BOT_1765711647662.xml',
        category: 'Even/Odd',
        market: 'Synthetic Indices',
        winRate: 89,
    },
    {
        id: 'bt-eo-ai',
        name: 'BinaryTool Even/Odd AI',
        description: 'AI-tuned Even/Odd predictor with adaptive stake sizing.',
        fileName: 'BINARYTOOL@EVEN&ODD_AI_BOT_(2)_1765711647663.xml',
        category: 'Even/Odd',
        market: 'Synthetic Indices',
        winRate: 88,
    },
];

/**
 * Premium "house" bots — one per category, branded as 98% win-rate Digital Panthers exclusives.
 * These reuse existing XMLs as their backing strategy; admins can upload XML overrides via the admin panel.
 */
export const PREMIUM_HOUSE_BOTS: CatalogBot[] = [
    {
        id: 'premium-eo',
        name: '🐆 Panther Even/Odd Predictor',
        description: 'Flagship Even/Odd engine. Deep-stat tick analyzer with adaptive recovery — Digital Panthers Exclusive.',
        fileName: 'EvenOdd_Analyzer_Pro_BrainTutor.xml',
        category: 'Even/Odd',
        market: 'Volatility 75 Index',
        winRate: 98,
        isPremium: true,
        accent: '#ed2837',
    },
    {
        id: 'premium-ou',
        name: '🐆 Panther Over/Under Sniper',
        description: 'Last-digit frequency sniper. Picks the lowest-probability digit and trades the gap with full money management.',
        fileName: 'VIX_100_UnderDog_Digit.xml',
        category: 'Over/Under',
        market: 'Volatility 100 Index',
        winRate: 98,
        isPremium: true,
        accent: '#f59e0b',
    },
    {
        id: 'premium-rf',
        name: '🐆 Panther Rise/Fall AI',
        description: 'Multi-indicator (EMA + RSI + MACD) trend follower. Refuses to trade against the regime.',
        fileName: 'Optimo_Volatility_Auto.xml',
        category: 'Rise/Fall',
        market: 'Synthetic Indices',
        winRate: 98,
        isPremium: true,
        accent: '#1ec885',
    },
    {
        id: 'premium-match',
        name: '🐆 Panther Digit Match Hunter',
        description: 'Predicts the exact last-digit using rolling probability. Strict gating, big payouts when it hits.',
        fileName: 'BINARYTOOL@_DIFFER_V2.0_(1)_(1)_1765711647662.xml',
        category: 'Digit Match',
        market: 'Volatility Indices',
        winRate: 98,
        isPremium: true,
        accent: '#8b5cf6',
    },
    {
        id: 'premium-ai',
        name: '🐆 Panther AI Strategist',
        description: 'Auto-rotating AI that picks between rise/fall, digit match, and over/under depending on live volatility.',
        fileName: 'AUTO_C4_VOLT_🇬🇧_2_🇬🇧_AI_PREMIUM_ROBOT_(2)_(1)_1765711647660.xml',
        category: 'AI Strategy',
        market: 'Synthetic Indices',
        winRate: 98,
        isPremium: true,
        accent: '#0ea5e9',
    },
    {
        id: 'premium-speed',
        name: '🐆 Panther Speed Demon',
        description: 'High-frequency tick scalper with sub-second execution and tight risk gates.',
        fileName: 'ALEXSPEEDBOT__EXPRO2_(2)_(1)_1765711647659.xml',
        category: 'Speed Trading',
        market: 'Volatility Indices',
        winRate: 98,
        isPremium: true,
        accent: '#fb7185',
    },
    {
        id: 'premium-accum',
        name: '🐆 Panther Accumulator Pro',
        description: 'Pro-grade accumulator with compounding logic and automatic profit harvest at target.',
        fileName: 'Accumulators_Pro_Bot_1765711647657.xml',
        category: 'Accumulators',
        market: 'Volatility Indices',
        winRate: 98,
        isPremium: true,
        accent: '#14b8a6',
    },
];

const CUSTOM_KEY = 'dt_premium_bots_v1';

export const loadCustomBots = (): CatalogBot[] => {
    if (typeof window === 'undefined') return [];
    try {
        const raw = localStorage.getItem(CUSTOM_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed.filter((b: CatalogBot) => b && b.id && b.name);
    } catch {
        return [];
    }
};

export const saveCustomBots = (bots: CatalogBot[]) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(bots));
};

export const addCustomBot = (bot: CatalogBot) => {
    const bots = loadCustomBots();
    bots.push(bot);
    saveCustomBots(bots);
};

export const removeCustomBot = (id: string) => {
    const bots = loadCustomBots().filter(b => b.id !== id);
    saveCustomBots(bots);
};

export const getAllBots = (): CatalogBot[] => {
    return [...PREMIUM_HOUSE_BOTS, ...loadCustomBots(), ...STATIC_BOTS];
};
