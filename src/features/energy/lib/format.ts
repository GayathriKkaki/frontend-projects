const whole = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const oneDecimal = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });

export const formatCount = (value: number) => whole.format(value);
export const formatMw = (mw: number) => `${oneDecimal.format(mw)} MW`;
export const formatGw = (mw: number) => `${oneDecimal.format(mw / 1000)} GW`;
export const formatCapacity = (mw: number) => (mw >= 1000 ? formatGw(mw) : formatMw(mw));
export const formatTwh = (twh: number) => `${oneDecimal.format(twh)} TWh`;
export const formatPercent = (share: number) => `${oneDecimal.format(share * 100)}%`;
