import React from 'react';

interface Props {
    size?: number;
    showText?: boolean;
    color?: string;
    className?: string;
}

/**
 * The Dungeon Traders / Digital Panthers logo.
 * A stylised panther head inside a hex shield with a subtle chart-arrow tail.
 */
const DTLogo: React.FC<Props> = ({ size = 36, showText = true, color = '#ed2837', className }) => {
    return (
        <div className={`dt-logo ${className || ''}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
            <svg width={size} height={size} viewBox='0 0 64 64' fill='none' xmlns='http://www.w3.org/2000/svg'>
                <defs>
                    <linearGradient id='dt-shield' x1='0' y1='0' x2='1' y2='1'>
                        <stop offset='0%' stopColor={color} />
                        <stop offset='100%' stopColor='#7a0d17' />
                    </linearGradient>
                    <linearGradient id='dt-glow' x1='0' y1='0' x2='0' y2='1'>
                        <stop offset='0%' stopColor='#ffffff' stopOpacity='0.18' />
                        <stop offset='100%' stopColor='#ffffff' stopOpacity='0' />
                    </linearGradient>
                </defs>
                {/* Hex shield */}
                <path
                    d='M32 2 L58 16 L58 48 L32 62 L6 48 L6 16 Z'
                    fill='url(#dt-shield)'
                    stroke='#ffffff'
                    strokeOpacity='0.08'
                />
                <path d='M32 2 L58 16 L58 48 L32 62 L6 48 L6 16 Z' fill='url(#dt-glow)' />

                {/* Panther head silhouette */}
                <g transform='translate(32 34)' fill='#0b0d12'>
                    <path d='M-15 2 c-1 -7 4 -13 8 -14 c1 -3 2 -5 4 -5 c1 1 1 3 1 4 c1 -1 3 -2 5 -2 c2 0 4 1 5 2 c0 -1 0 -3 1 -4 c2 0 3 2 4 5 c4 1 9 7 8 14 c0 4 -3 7 -7 8 c-3 1 -8 2 -11 2 c-3 0 -8 -1 -11 -2 c-4 -1 -7 -4 -7 -8 z' />
                </g>

                {/* Eyes */}
                <circle cx='25' cy='30' r='1.6' fill='#ed2837' />
                <circle cx='39' cy='30' r='1.6' fill='#ed2837' />

                {/* Whisker accents (subtle chart arrow) */}
                <path
                    d='M14 50 L24 44 L30 47 L40 40 L50 44'
                    stroke='#1ec885'
                    strokeWidth='1.2'
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    fill='none'
                    opacity='0.85'
                />
                <path d='M48 42 L52 44 L50 48' stroke='#1ec885' strokeWidth='1.2' strokeLinecap='round' fill='none' />
            </svg>

            {showText && (
                <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.05 }}>
                    <span style={{ fontWeight: 800, fontSize: 14, letterSpacing: '0.02em', color: '#ffffff' }}>
                        THE DUNGEON
                    </span>
                    <span style={{ fontWeight: 700, fontSize: 11, letterSpacing: '0.22em', color }}>TRADERS</span>
                </div>
            )}
        </div>
    );
};

export default DTLogo;
