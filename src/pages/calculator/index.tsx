import React, { useMemo, useState } from 'react';
import DTLogo from '@/components/dt-logo';
import './calculator.scss';

interface DayProjection {
    day: number;
    date: Date;
    startBalance: number;
    profit: number;
    endBalance: number;
}

const Calculator: React.FC = () => {
    const [capital, setCapital] = useState<number>(500);
    const [dailyTargetPct, setDailyTargetPct] = useState<number>(5);
    const [winRate, setWinRate] = useState<number>(85);
    const [riskPerTradePct, setRiskPerTradePct] = useState<number>(2);
    const [tradesPerDay, setTradesPerDay] = useState<number>(15);
    const [compound, setCompound] = useState<boolean>(true);
    const [startDate] = useState<Date>(new Date());

    const recommendations = useMemo(() => {
        const stake = (capital * riskPerTradePct) / 100;
        const dailyTarget = (capital * dailyTargetPct) / 100;
        const stopLoss = capital * 0.1; // hard daily stop = 10% of capital
        const takeProfit = dailyTarget * 2; // walk-away at 2× daily target
        const expectedPerTrade = stake * (winRate / 100) - stake * (1 - winRate / 100);

        return {
            stake,
            dailyTarget,
            stopLoss,
            takeProfit,
            expectedPerTrade,
            estTradesNeeded: expectedPerTrade > 0 ? Math.ceil(dailyTarget / expectedPerTrade) : Infinity,
        };
    }, [capital, dailyTargetPct, winRate, riskPerTradePct]);

    const projection = useMemo<DayProjection[]>(() => {
        const days: DayProjection[] = [];
        let balance = capital;
        for (let i = 1; i <= 30; i++) {
            const start = balance;
            const dayTarget = compound ? (start * dailyTargetPct) / 100 : (capital * dailyTargetPct) / 100;
            const date = new Date(startDate);
            date.setDate(date.getDate() + (i - 1));

            // simple: assume daily target is hit if expected value is positive
            const profit = recommendations.expectedPerTrade > 0 ? dayTarget : -dayTarget * 0.5;
            const end = start + profit;
            days.push({ day: i, date, startBalance: start, profit, endBalance: end });
            balance = end;
        }
        return days;
    }, [capital, dailyTargetPct, compound, recommendations.expectedPerTrade, startDate]);

    const finalBalance = projection[projection.length - 1]?.endBalance ?? capital;
    const totalProfit = finalBalance - capital;
    const roi = (totalProfit / capital) * 100;

    const fmt = (n: number) =>
        new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n);

    return (
        <div className='dt-calc'>
            <header className='dt-calc__header'>
                <a href='/' className='dt-calc__brand'>
                    <DTLogo size={32} />
                </a>
                <nav className='dt-calc__nav'>
                    <a href='/'>Home</a>
                    <a href='/free-bots'>Free Bots</a>
                    <a href='/calculator' className='is-active'>
                        Calculator
                    </a>
                    <a href='/dashboard'>Bot Builder</a>
                </nav>
            </header>

            <main className='dt-calc__main'>
                <section className='dt-calc__hero'>
                    <div className='dt-calc__eyebrow'>Risk Planner</div>
                    <h1>
                        30-Day <em>Profit Calculator</em>
                    </h1>
                    <p>
                        Enter your starting capital and we'll compute a recommended stake, stop-loss, take-profit and
                        daily target — then project your account growth over 30 trading days.
                    </p>
                </section>

                <div className='dt-calc__grid'>
                    {/* Inputs */}
                    <div className='dt-calc__panel'>
                        <h2>Your inputs</h2>
                        <div className='dt-calc__field'>
                            <label>Starting capital (USD)</label>
                            <input
                                type='number'
                                min={10}
                                value={capital}
                                onChange={e => setCapital(Math.max(10, Number(e.target.value)))}
                            />
                        </div>

                        <div className='dt-calc__field'>
                            <label>
                                Daily profit target <span className='dt-calc__pct'>{dailyTargetPct}%</span>
                            </label>
                            <input
                                type='range'
                                min={1}
                                max={20}
                                step={0.5}
                                value={dailyTargetPct}
                                onChange={e => setDailyTargetPct(Number(e.target.value))}
                            />
                        </div>

                        <div className='dt-calc__field'>
                            <label>
                                Estimated win-rate <span className='dt-calc__pct'>{winRate}%</span>
                            </label>
                            <input
                                type='range'
                                min={50}
                                max={99}
                                value={winRate}
                                onChange={e => setWinRate(Number(e.target.value))}
                            />
                        </div>

                        <div className='dt-calc__field'>
                            <label>
                                Risk per trade <span className='dt-calc__pct'>{riskPerTradePct}%</span>
                            </label>
                            <input
                                type='range'
                                min={0.5}
                                max={10}
                                step={0.5}
                                value={riskPerTradePct}
                                onChange={e => setRiskPerTradePct(Number(e.target.value))}
                            />
                        </div>

                        <div className='dt-calc__field'>
                            <label>Trades per day (limit)</label>
                            <input
                                type='number'
                                min={1}
                                max={500}
                                value={tradesPerDay}
                                onChange={e => setTradesPerDay(Math.max(1, Number(e.target.value)))}
                            />
                        </div>

                        <label className='dt-calc__check'>
                            <input
                                type='checkbox'
                                checked={compound}
                                onChange={e => setCompound(e.target.checked)}
                            />
                            Compound daily profits into next day's stake
                        </label>
                    </div>

                    {/* Recommendations */}
                    <div className='dt-calc__panel'>
                        <h2>Recommended risk plan</h2>
                        <div className='dt-calc__stats'>
                            <div className='dt-stat'>
                                <div className='dt-stat__label'>Stake / trade</div>
                                <div className='dt-stat__value'>{fmt(recommendations.stake)}</div>
                                <div className='dt-stat__sub'>{riskPerTradePct}% of capital</div>
                            </div>
                            <div className='dt-stat'>
                                <div className='dt-stat__label'>Daily target</div>
                                <div className='dt-stat__value' style={{ color: '#1ec885' }}>
                                    {fmt(recommendations.dailyTarget)}
                                </div>
                                <div className='dt-stat__sub'>{dailyTargetPct}% of capital</div>
                            </div>
                            <div className='dt-stat'>
                                <div className='dt-stat__label'>Stop-loss (daily)</div>
                                <div className='dt-stat__value' style={{ color: '#ed2837' }}>
                                    {fmt(recommendations.stopLoss)}
                                </div>
                                <div className='dt-stat__sub'>10% of capital — stop trading</div>
                            </div>
                            <div className='dt-stat'>
                                <div className='dt-stat__label'>Take-profit (daily)</div>
                                <div className='dt-stat__value' style={{ color: '#1ec885' }}>
                                    {fmt(recommendations.takeProfit)}
                                </div>
                                <div className='dt-stat__sub'>2× target — walk away</div>
                            </div>
                            <div className='dt-stat'>
                                <div className='dt-stat__label'>Expected per trade</div>
                                <div
                                    className='dt-stat__value'
                                    style={{
                                        color: recommendations.expectedPerTrade > 0 ? '#1ec885' : '#ed2837',
                                    }}
                                >
                                    {fmt(recommendations.expectedPerTrade)}
                                </div>
                                <div className='dt-stat__sub'>at {winRate}% win-rate</div>
                            </div>
                            <div className='dt-stat'>
                                <div className='dt-stat__label'>Trades to hit target</div>
                                <div className='dt-stat__value'>
                                    {Number.isFinite(recommendations.estTradesNeeded)
                                        ? `${recommendations.estTradesNeeded} / ${tradesPerDay}`
                                        : '—'}
                                </div>
                                <div className='dt-stat__sub'>per day, on average</div>
                            </div>
                        </div>

                        {recommendations.expectedPerTrade <= 0 && (
                            <div className='dt-calc__warning'>
                                Your win-rate is too low for this risk profile — expected value per trade is negative.
                                Increase win-rate or reduce risk per trade.
                            </div>
                        )}
                    </div>
                </div>

                {/* Summary banner */}
                <section className='dt-calc__summary'>
                    <div className='dt-calc__summary-block'>
                        <div className='dt-calc__summary-label'>Starting capital</div>
                        <div className='dt-calc__summary-value'>{fmt(capital)}</div>
                    </div>
                    <div className='dt-calc__summary-arrow'>→</div>
                    <div className='dt-calc__summary-block'>
                        <div className='dt-calc__summary-label'>Day 30 balance</div>
                        <div
                            className='dt-calc__summary-value'
                            style={{ color: totalProfit >= 0 ? '#1ec885' : '#ed2837' }}
                        >
                            {fmt(finalBalance)}
                        </div>
                    </div>
                    <div className='dt-calc__summary-block'>
                        <div className='dt-calc__summary-label'>Net profit</div>
                        <div
                            className='dt-calc__summary-value'
                            style={{ color: totalProfit >= 0 ? '#1ec885' : '#ed2837' }}
                        >
                            {totalProfit >= 0 ? '+' : ''}
                            {fmt(totalProfit)}
                        </div>
                    </div>
                    <div className='dt-calc__summary-block'>
                        <div className='dt-calc__summary-label'>30-day ROI</div>
                        <div
                            className='dt-calc__summary-value'
                            style={{ color: roi >= 0 ? '#1ec885' : '#ed2837' }}
                        >
                            {roi >= 0 ? '+' : ''}
                            {roi.toFixed(1)}%
                        </div>
                    </div>
                </section>

                {/* Calendar */}
                <section className='dt-calc__panel'>
                    <h2>30-day projection calendar</h2>
                    <p className='dt-calc__panel-sub'>
                        Each cell shows the projected end-of-day balance. {compound ? 'Compounded' : 'Flat-stake'}{' '}
                        model · daily target {dailyTargetPct}%.
                    </p>
                    <div className='dt-calc__calendar'>
                        {projection.map(d => {
                            const profitable = d.profit >= 0;
                            return (
                                <div
                                    key={d.day}
                                    className={`dt-cal-day ${profitable ? 'is-up' : 'is-down'}`}
                                >
                                    <div className='dt-cal-day__head'>
                                        <span className='dt-cal-day__num'>Day {d.day}</span>
                                        <span className='dt-cal-day__date'>
                                            {d.date.toLocaleDateString('en-US', {
                                                month: 'short',
                                                day: 'numeric',
                                            })}
                                        </span>
                                    </div>
                                    <div className='dt-cal-day__balance'>{fmt(d.endBalance)}</div>
                                    <div className='dt-cal-day__profit'>
                                        {profitable ? '+' : ''}
                                        {fmt(d.profit)}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                <section className='dt-calc__cta'>
                    <h3>Ready to deploy your strategy?</h3>
                    <p>Pick a battle-tested bot from the Strategy Vault and load it into the Bot Builder.</p>
                    <div className='dt-calc__cta-row'>
                        <a href='/free-bots' className='dt-calc__btn dt-calc__btn--primary'>
                            Browse Free Bots
                        </a>
                        <a href='/dashboard' className='dt-calc__btn dt-calc__btn--ghost'>
                            Open Bot Builder
                        </a>
                    </div>
                </section>
            </main>

            <footer className='dt-calc__footer'>
                © {new Date().getFullYear()} The Dungeon Traders · Trading carries risk · Always test on demo first.
            </footer>
        </div>
    );
};

export default Calculator;
