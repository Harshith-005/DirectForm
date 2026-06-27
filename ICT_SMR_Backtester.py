# ============================================================================
# ICT Smart Money Reversal (SMR) — Comprehensive Backtester
# For Google Colab — Copy this entire file into a Colab notebook
# ============================================================================
# Strategy: Liquidity Sweep → MSS → SMR Signal → Entry at OB/FVG zones
# Assets: Gold, Crypto, Forex, US Futures, Day Trading Stocks
# ============================================================================

# %% [markdown]
# # ICT Smart Money Reversal (SMR) — Backtester
# ### Strategy by @some_icy_tea | Backtester by Antigravity
# ---

# %% ========================================================================
# CELL 1: Install Dependencies
# ============================================================================
# !pip install yfinance pandas numpy matplotlib seaborn plotly tabulate --quiet

# %% ========================================================================
# CELL 2: Imports
# ============================================================================
import yfinance as yf
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
import seaborn as sns
from datetime import datetime, timedelta
from dataclasses import dataclass, field
from typing import List, Tuple, Optional, Dict
import warnings
warnings.filterwarnings('ignore')

plt.style.use('dark_background')
sns.set_palette("husl")

print("All imports loaded successfully!")

# %% ========================================================================
# CELL 3: Define Instruments
# ============================================================================

INSTRUMENTS = {
    # --- Gold ---
    "XAUUSD": {"ticker": "GC=F", "name": "Gold Futures", "category": "Commodities", "point_value": 1},

    # --- Crypto ---
    "BTCUSD": {"ticker": "BTC-USD", "name": "Bitcoin", "category": "Crypto", "point_value": 1},
    "ETHUSD": {"ticker": "ETH-USD", "name": "Ethereum", "category": "Crypto", "point_value": 1},
    "SOLUSD": {"ticker": "SOL-USD", "name": "Solana", "category": "Crypto", "point_value": 1},

    # --- Forex (Best 6 for trading) ---
    "EURUSD": {"ticker": "EURUSD=X", "name": "EUR/USD", "category": "Forex", "point_value": 100000},
    "GBPUSD": {"ticker": "GBPUSD=X", "name": "GBP/USD", "category": "Forex", "point_value": 100000},
    "USDJPY": {"ticker": "USDJPY=X", "name": "USD/JPY", "category": "Forex", "point_value": 1000},
    "AUDUSD": {"ticker": "AUDUSD=X", "name": "AUD/USD", "category": "Forex", "point_value": 100000},
    "USDCAD": {"ticker": "USDCAD=X", "name": "USD/CAD", "category": "Forex", "point_value": 100000},
    "NZDUSD": {"ticker": "NZDUSD=X", "name": "NZD/USD", "category": "Forex", "point_value": 100000},

    # --- US Futures ---
    "NQ": {"ticker": "NQ=F", "name": "Nasdaq 100 Futures", "category": "Futures", "point_value": 20},
    "ES": {"ticker": "ES=F", "name": "S&P 500 Futures", "category": "Futures", "point_value": 50},
    "YM": {"ticker": "YM=F", "name": "Dow Jones Futures", "category": "Futures", "point_value": 5},

    # --- Day Trading Stocks ---
    "AAPL":  {"ticker": "AAPL", "name": "Apple", "category": "Stocks", "point_value": 1},
    "TSLA":  {"ticker": "TSLA", "name": "Tesla", "category": "Stocks", "point_value": 1},
    "NVDA":  {"ticker": "NVDA", "name": "Nvidia", "category": "Stocks", "point_value": 1},
    "AMZN":  {"ticker": "AMZN", "name": "Amazon", "category": "Stocks", "point_value": 1},
    "META":  {"ticker": "META", "name": "Meta", "category": "Stocks", "point_value": 1},
    "MSFT":  {"ticker": "MSFT", "name": "Microsoft", "category": "Stocks", "point_value": 1},
}

print(f"Configured {len(INSTRUMENTS)} instruments across {len(set(v['category'] for v in INSTRUMENTS.values()))} categories")


# %% ========================================================================
# CELL 4: Download Data
# ============================================================================

def download_data(instruments: dict, interval: str = "5m", period: str = "60d") -> dict:
    """
    Download historical data for all instruments.
    yfinance limits:
      - 5m data: max 60 days
      - 15m data: max 60 days
      - 1h data: max 730 days
    """
    data = {}
    failed = []

    print(f"Downloading {interval} data for {len(instruments)} instruments...")
    print("=" * 60)

    for symbol, info in instruments.items():
        try:
            ticker = info["ticker"]
            df = yf.download(ticker, interval=interval, period=period, progress=False)

            if df is None or len(df) == 0:
                failed.append(symbol)
                print(f"  [FAIL] {symbol} ({info['name']}) — No data returned")
                continue

            # Flatten multi-level columns if present
            if isinstance(df.columns, pd.MultiIndex):
                df.columns = df.columns.get_level_values(0)

            # Ensure standard column names
            df.columns = [c.strip().capitalize() for c in df.columns]

            # Rename columns to standard OHLCV
            col_map = {}
            for c in df.columns:
                cl = c.lower()
                if cl == 'open': col_map[c] = 'Open'
                elif cl == 'high': col_map[c] = 'High'
                elif cl == 'low': col_map[c] = 'Low'
                elif cl == 'close': col_map[c] = 'Close'
                elif cl == 'volume': col_map[c] = 'Volume'
                elif cl == 'adj close': col_map[c] = 'Adj Close'
            df = df.rename(columns=col_map)

            required = ['Open', 'High', 'Low', 'Close']
            if not all(c in df.columns for c in required):
                failed.append(symbol)
                print(f"  [FAIL] {symbol} — Missing OHLC columns: {df.columns.tolist()}")
                continue

            df = df.dropna(subset=required)

            if len(df) < 100:
                failed.append(symbol)
                print(f"  [SKIP] {symbol} — Only {len(df)} bars (need 100+)")
                continue

            data[symbol] = df
            days = (df.index[-1] - df.index[0]).days
            print(f"  [OK]   {symbol:8s} ({info['name']:25s}) — {len(df):6d} bars, {days} days")

        except Exception as e:
            failed.append(symbol)
            print(f"  [FAIL] {symbol} — Error: {str(e)[:80]}")

    print("=" * 60)
    print(f"Success: {len(data)} | Failed: {len(failed)}")
    if failed:
        print(f"Failed instruments: {', '.join(failed)}")

    return data


# Download all data
print("Starting data download...\n")
all_data = download_data(INSTRUMENTS, interval="5m", period="60d")


# %% ========================================================================
# CELL 5: ICT Strategy Core — Signal Detection
# ============================================================================

@dataclass
class SwingPoint:
    index: int
    price: float
    bar_idx: int
    is_high: bool

@dataclass
class LiquidityLevel:
    price: float
    bar_idx: int
    is_buyside: bool  # True = BSL (equal highs), False = SSL (equal lows)
    swept: bool = False
    swept_bar: int = -1

@dataclass
class OrderBlock:
    top: float
    bottom: float
    start_bar: int
    is_bullish: bool  # True = +OB, False = -OB
    mitigated: bool = False
    mitigated_bar: int = -1

@dataclass
class FairValueGap:
    top: float
    bottom: float
    bar_idx: int
    is_bullish: bool
    mitigated: bool = False

@dataclass
class SMRSignal:
    bar_idx: int
    is_bullish: bool  # True = SMR BUY, False = SMR SELL
    sweep_bar: int = -1
    mss_bar: int = -1

@dataclass
class Trade:
    entry_bar: int
    entry_price: float
    sl_price: float
    tp_price: float
    is_long: bool
    exit_bar: int = -1
    exit_price: float = 0.0
    pnl: float = 0.0
    pnl_r: float = 0.0  # P&L in R multiples
    result: str = ""  # "WIN", "LOSS", "TIMEOUT"
    entry_type: str = ""  # "OB", "FVG", "SWEEP"
    signal_type: str = ""  # "SMR", "SWEEP"


class ICTStrategy:
    """
    Implements the full ICT Smart Money Reversal strategy.
    """

    def __init__(self, pivot_len: int = 5, eq_threshold: float = 0.03,
                 smr_lookback: int = 15, sweep_cooldown: int = 5,
                 smr_cooldown: int = 20, rr_ratio: float = 2.0,
                 sl_buffer_atr: float = 0.3, max_hold_bars: int = 100,
                 min_fvg_atr: float = 0.15):
        self.pivot_len = pivot_len
        self.eq_threshold = eq_threshold
        self.smr_lookback = smr_lookback
        self.sweep_cooldown = sweep_cooldown
        self.smr_cooldown = smr_cooldown
        self.rr_ratio = rr_ratio
        self.sl_buffer_atr = sl_buffer_atr
        self.max_hold_bars = max_hold_bars
        self.min_fvg_atr = min_fvg_atr

    def detect_swings(self, df: pd.DataFrame) -> Tuple[List[SwingPoint], List[SwingPoint]]:
        """Detect swing highs and swing lows."""
        highs = []
        lows = []
        n = len(df)
        p = self.pivot_len

        high_arr = df['High'].values
        low_arr = df['Low'].values

        for i in range(p, n - p):
            # Swing High
            is_sh = True
            for j in range(1, p + 1):
                if high_arr[i] <= high_arr[i - j] or high_arr[i] <= high_arr[i + j]:
                    is_sh = False
                    break
            if is_sh:
                highs.append(SwingPoint(index=i, price=high_arr[i], bar_idx=i, is_high=True))

            # Swing Low
            is_sl = True
            for j in range(1, p + 1):
                if low_arr[i] >= low_arr[i - j] or low_arr[i] >= low_arr[i + j]:
                    is_sl = False
                    break
            if is_sl:
                lows.append(SwingPoint(index=i, price=low_arr[i], bar_idx=i, is_high=False))

        return highs, lows

    def detect_liquidity_levels(self, swing_highs: List[SwingPoint],
                                 swing_lows: List[SwingPoint]) -> List[LiquidityLevel]:
        """Detect Equal Highs (BSL) and Equal Lows (SSL)."""
        levels = []

        # Equal Highs (BSL)
        for i in range(1, len(swing_highs)):
            for j in range(max(0, i - 5), i):
                h1 = swing_highs[i].price
                h2 = swing_highs[j].price
                if h2 > 0 and abs(h1 - h2) / h2 * 100 < self.eq_threshold:
                    avg_price = (h1 + h2) / 2
                    levels.append(LiquidityLevel(
                        price=avg_price,
                        bar_idx=swing_highs[i].bar_idx,
                        is_buyside=True
                    ))
                    break

        # Equal Lows (SSL)
        for i in range(1, len(swing_lows)):
            for j in range(max(0, i - 5), i):
                l1 = swing_lows[i].price
                l2 = swing_lows[j].price
                if l2 > 0 and abs(l1 - l2) / l2 * 100 < self.eq_threshold:
                    avg_price = (l1 + l2) / 2
                    levels.append(LiquidityLevel(
                        price=avg_price,
                        bar_idx=swing_lows[i].bar_idx,
                        is_buyside=False
                    ))
                    break

        return levels

    def detect_sweeps(self, df: pd.DataFrame,
                       liquidity_levels: List[LiquidityLevel]) -> List[LiquidityLevel]:
        """Detect when price sweeps through liquidity levels."""
        high_arr = df['High'].values
        low_arr = df['Low'].values
        close_arr = df['Close'].values
        n = len(df)
        swept_levels = []

        for level in liquidity_levels:
            if level.swept:
                continue
            start = level.bar_idx + 1
            for i in range(start, min(start + 100, n)):
                if level.is_buyside:
                    # BSL sweep: wick above, close below
                    if high_arr[i] > level.price and close_arr[i] < level.price:
                        level.swept = True
                        level.swept_bar = i
                        swept_levels.append(level)
                        break
                else:
                    # SSL sweep: wick below, close above
                    if low_arr[i] < level.price and close_arr[i] > level.price:
                        level.swept = True
                        level.swept_bar = i
                        swept_levels.append(level)
                        break

        return swept_levels

    def detect_mss(self, df: pd.DataFrame, swing_highs: List[SwingPoint],
                    swing_lows: List[SwingPoint]) -> List[dict]:
        """Detect Market Structure Shifts."""
        close_arr = df['Close'].values
        n = len(df)
        mss_events = []
        trend = 0  # 1 = bullish, -1 = bearish

        # Build a timeline of swing points
        all_swings = []
        for sh in swing_highs:
            all_swings.append(('high', sh))
        for sl in swing_lows:
            all_swings.append(('low', sl))
        all_swings.sort(key=lambda x: x[1].bar_idx)

        last_high = None
        last_low = None

        for i in range(1, n):
            # Update last known swing points
            for stype, sp in all_swings:
                if sp.bar_idx == i:
                    if stype == 'high':
                        last_high = sp
                    else:
                        last_low = sp

            if last_high is None or last_low is None:
                continue

            # Break up: close above last swing high
            break_up = close_arr[i] > last_high.price and close_arr[i - 1] <= last_high.price
            # Break down: close below last swing low
            break_down = close_arr[i] < last_low.price and close_arr[i - 1] >= last_low.price

            if break_up and trend != 1:
                mss_events.append({
                    'bar_idx': i,
                    'is_bullish': True,
                    'level': last_high.price
                })
            if break_down and trend != -1:
                mss_events.append({
                    'bar_idx': i,
                    'is_bullish': False,
                    'level': last_low.price
                })

            if break_up:
                trend = 1
            if break_down:
                trend = -1

        return mss_events

    def detect_order_blocks(self, df: pd.DataFrame, mss_events: List[dict]) -> List[OrderBlock]:
        """Detect Order Blocks at MSS points."""
        open_arr = df['Open'].values
        high_arr = df['High'].values
        low_arr = df['Low'].values
        close_arr = df['Close'].values
        obs = []

        for mss in mss_events:
            bar = mss['bar_idx']
            if mss['is_bullish']:
                # Bullish OB: last bearish candle before bullish MSS
                for k in range(1, min(11, bar)):
                    idx = bar - k
                    if idx >= 0 and close_arr[idx] < open_arr[idx]:
                        obs.append(OrderBlock(
                            top=high_arr[idx],
                            bottom=low_arr[idx],
                            start_bar=idx,
                            is_bullish=True
                        ))
                        break
            else:
                # Bearish OB: last bullish candle before bearish MSS
                for k in range(1, min(11, bar)):
                    idx = bar - k
                    if idx >= 0 and close_arr[idx] > open_arr[idx]:
                        obs.append(OrderBlock(
                            top=high_arr[idx],
                            bottom=low_arr[idx],
                            start_bar=idx,
                            is_bullish=False
                        ))
                        break

        return obs

    def detect_fvgs(self, df: pd.DataFrame) -> List[FairValueGap]:
        """Detect Fair Value Gaps."""
        high_arr = df['High'].values
        low_arr = df['Low'].values
        close_arr = df['Close'].values
        open_arr = df['Open'].values
        n = len(df)
        fvgs = []

        # Calculate ATR for minimum size filter
        atr = self._calc_atr(df, 14)

        for i in range(2, n):
            min_size = atr[i] * self.min_fvg_atr if i < len(atr) else 0

            # Bullish FVG: low[i] > high[i-2] and middle candle is bullish
            if low_arr[i] > high_arr[i - 2] and close_arr[i - 1] > open_arr[i - 1]:
                gap_size = low_arr[i] - high_arr[i - 2]
                if gap_size > min_size:
                    fvgs.append(FairValueGap(
                        top=low_arr[i],
                        bottom=high_arr[i - 2],
                        bar_idx=i - 1,
                        is_bullish=True
                    ))

            # Bearish FVG: high[i] < low[i-2] and middle candle is bearish
            if high_arr[i] < low_arr[i - 2] and close_arr[i - 1] < open_arr[i - 1]:
                gap_size = low_arr[i - 2] - high_arr[i]
                if gap_size > min_size:
                    fvgs.append(FairValueGap(
                        top=low_arr[i - 2],
                        bottom=high_arr[i],
                        bar_idx=i - 1,
                        is_bullish=False
                    ))

        return fvgs

    def detect_smr_signals(self, swept_levels: List[LiquidityLevel],
                            mss_events: List[dict]) -> List[SMRSignal]:
        """Detect Smart Money Reversal signals (Sweep + MSS combo)."""
        signals = []
        last_smr_bar = -self.smr_cooldown - 1

        for mss in mss_events:
            if mss['bar_idx'] - last_smr_bar < self.smr_cooldown:
                continue

            for level in swept_levels:
                if not level.swept:
                    continue

                bars_diff = mss['bar_idx'] - level.swept_bar
                if bars_diff < 0 or bars_diff > self.smr_lookback:
                    continue

                # Bearish SMR: BSL swept + bearish MSS
                if level.is_buyside and not mss['is_bullish']:
                    signals.append(SMRSignal(
                        bar_idx=mss['bar_idx'],
                        is_bullish=False,
                        sweep_bar=level.swept_bar,
                        mss_bar=mss['bar_idx']
                    ))
                    last_smr_bar = mss['bar_idx']
                    break

                # Bullish SMR: SSL swept + bullish MSS
                if not level.is_buyside and mss['is_bullish']:
                    signals.append(SMRSignal(
                        bar_idx=mss['bar_idx'],
                        is_bullish=True,
                        sweep_bar=level.swept_bar,
                        mss_bar=mss['bar_idx']
                    ))
                    last_smr_bar = mss['bar_idx']
                    break

        return signals

    def _calc_atr(self, df: pd.DataFrame, period: int = 14) -> np.ndarray:
        """Calculate ATR."""
        high = df['High'].values
        low = df['Low'].values
        close = df['Close'].values
        n = len(df)

        tr = np.zeros(n)
        for i in range(1, n):
            tr[i] = max(high[i] - low[i],
                        abs(high[i] - close[i - 1]),
                        abs(low[i] - close[i - 1]))

        atr = np.zeros(n)
        if n > period:
            atr[period] = np.mean(tr[1:period + 1])
            for i in range(period + 1, n):
                atr[i] = (atr[i - 1] * (period - 1) + tr[i]) / period

        return atr

    def find_entry_zone(self, signal: SMRSignal, obs: List[OrderBlock],
                         fvgs: List[FairValueGap], df: pd.DataFrame) -> Optional[dict]:
        """Find the best entry zone (OB or FVG) after an SMR signal."""
        close_price = df['Close'].values[signal.bar_idx]
        best_zone = None
        best_distance = float('inf')

        if signal.is_bullish:
            # Look for +OB or +FVG BELOW current price
            for ob in obs:
                if ob.is_bullish and not ob.mitigated and ob.top < close_price:
                    dist = close_price - ob.top
                    if dist < best_distance:
                        best_distance = dist
                        best_zone = {'type': 'OB', 'top': ob.top, 'bottom': ob.bottom}

            for fvg in fvgs:
                if fvg.is_bullish and not fvg.mitigated and fvg.top < close_price:
                    dist = close_price - fvg.top
                    if dist < best_distance:
                        best_distance = dist
                        best_zone = {'type': 'FVG', 'top': fvg.top, 'bottom': fvg.bottom}
        else:
            # Look for -OB or -FVG ABOVE current price
            for ob in obs:
                if not ob.is_bullish and not ob.mitigated and ob.bottom > close_price:
                    dist = ob.bottom - close_price
                    if dist < best_distance:
                        best_distance = dist
                        best_zone = {'type': 'OB', 'top': ob.top, 'bottom': ob.bottom}

            for fvg in fvgs:
                if not fvg.is_bullish and not fvg.mitigated and fvg.bottom > close_price:
                    dist = fvg.bottom - close_price
                    if dist < best_distance:
                        best_distance = dist
                        best_zone = {'type': 'FVG', 'top': fvg.top, 'bottom': fvg.bottom}

        return best_zone

    def simulate_trades(self, df: pd.DataFrame, signals: List[SMRSignal],
                         obs: List[OrderBlock], fvgs: List[FairValueGap],
                         swept_levels: List[LiquidityLevel]) -> List[Trade]:
        """Simulate trades based on SMR signals + OB/FVG entries."""
        trades = []
        high_arr = df['High'].values
        low_arr = df['Low'].values
        close_arr = df['Close'].values
        n = len(df)
        atr = self._calc_atr(df)

        # ---- METHOD 1: SMR + OB/FVG Entry (Sniper) ----
        for signal in signals:
            zone = self.find_entry_zone(signal, obs, fvgs, df)
            if zone is None:
                continue

            # Wait for price to reach the zone
            entry_price = zone['top'] if signal.is_bullish else zone['bottom']

            for i in range(signal.bar_idx + 1, min(signal.bar_idx + 50, n)):
                entered = False

                if signal.is_bullish and low_arr[i] <= entry_price:
                    entered = True
                elif not signal.is_bullish and high_arr[i] >= entry_price:
                    entered = True

                if entered:
                    sl_dist = atr[i] * self.sl_buffer_atr if atr[i] > 0 else abs(zone['top'] - zone['bottom'])
                    if signal.is_bullish:
                        sl = zone['bottom'] - sl_dist
                        tp = entry_price + abs(entry_price - sl) * self.rr_ratio
                    else:
                        sl = zone['top'] + sl_dist
                        tp = entry_price - abs(sl - entry_price) * self.rr_ratio

                    trade = Trade(
                        entry_bar=i,
                        entry_price=entry_price,
                        sl_price=sl,
                        tp_price=tp,
                        is_long=signal.is_bullish,
                        entry_type=zone['type'],
                        signal_type="SMR"
                    )

                    # Simulate trade outcome
                    trade = self._resolve_trade(trade, df, atr)
                    trades.append(trade)
                    break

        # ---- METHOD 2: Sweep Entry (Aggressive) ----
        last_sweep_trade = -self.sweep_cooldown
        for level in swept_levels:
            if level.swept_bar - last_sweep_trade < self.sweep_cooldown:
                continue
            if level.swept_bar >= n - 2:
                continue

            i = level.swept_bar
            entry_price = close_arr[i]
            current_atr = atr[i] if atr[i] > 0 else abs(high_arr[i] - low_arr[i])

            if level.is_buyside:
                # BSL swept → SELL
                sl = high_arr[i] + current_atr * self.sl_buffer_atr
                tp = entry_price - abs(sl - entry_price) * self.rr_ratio
                trade = Trade(
                    entry_bar=i,
                    entry_price=entry_price,
                    sl_price=sl,
                    tp_price=tp,
                    is_long=False,
                    entry_type="SWEEP",
                    signal_type="SWEEP"
                )
            else:
                # SSL swept → BUY
                sl = low_arr[i] - current_atr * self.sl_buffer_atr
                tp = entry_price + abs(entry_price - sl) * self.rr_ratio
                trade = Trade(
                    entry_bar=i,
                    entry_price=entry_price,
                    sl_price=sl,
                    tp_price=tp,
                    is_long=True,
                    entry_type="SWEEP",
                    signal_type="SWEEP"
                )

            trade = self._resolve_trade(trade, df, atr)
            trades.append(trade)
            last_sweep_trade = level.swept_bar

        return trades

    def _resolve_trade(self, trade: Trade, df: pd.DataFrame, atr: np.ndarray) -> Trade:
        """Simulate trade from entry to exit."""
        high_arr = df['High'].values
        low_arr = df['Low'].values
        n = len(df)

        for i in range(trade.entry_bar + 1, min(trade.entry_bar + self.max_hold_bars, n)):
            if trade.is_long:
                # Check SL first (worst case)
                if low_arr[i] <= trade.sl_price:
                    trade.exit_bar = i
                    trade.exit_price = trade.sl_price
                    trade.pnl = trade.sl_price - trade.entry_price
                    trade.result = "LOSS"
                    break
                # Check TP
                if high_arr[i] >= trade.tp_price:
                    trade.exit_bar = i
                    trade.exit_price = trade.tp_price
                    trade.pnl = trade.tp_price - trade.entry_price
                    trade.result = "WIN"
                    break
            else:
                # Short: check SL
                if high_arr[i] >= trade.sl_price:
                    trade.exit_bar = i
                    trade.exit_price = trade.sl_price
                    trade.pnl = trade.entry_price - trade.sl_price
                    trade.result = "LOSS"
                    break
                # Check TP
                if low_arr[i] <= trade.tp_price:
                    trade.exit_bar = i
                    trade.exit_price = trade.tp_price
                    trade.pnl = trade.entry_price - trade.tp_price
                    trade.result = "WIN"
                    break
        else:
            # Timeout — close at last bar
            last = min(trade.entry_bar + self.max_hold_bars - 1, n - 1)
            trade.exit_bar = last
            close_arr = df['Close'].values
            trade.exit_price = close_arr[last]
            if trade.is_long:
                trade.pnl = trade.exit_price - trade.entry_price
            else:
                trade.pnl = trade.entry_price - trade.exit_price
            trade.result = "TIMEOUT"

        # Calculate R multiple
        risk = abs(trade.entry_price - trade.sl_price)
        if risk > 0:
            trade.pnl_r = trade.pnl / risk
        else:
            trade.pnl_r = 0

        return trade

    def run(self, df: pd.DataFrame) -> dict:
        """Run the full strategy on a dataframe."""
        # Step 1: Detect swings
        swing_highs, swing_lows = self.detect_swings(df)

        # Step 2: Detect liquidity levels
        liquidity_levels = self.detect_liquidity_levels(swing_highs, swing_lows)

        # Step 3: Detect sweeps
        swept_levels = self.detect_sweeps(df, liquidity_levels)

        # Step 4: Detect MSS
        mss_events = self.detect_mss(df, swing_highs, swing_lows)

        # Step 5: Detect Order Blocks
        order_blocks = self.detect_order_blocks(df, mss_events)

        # Step 6: Detect FVGs
        fvgs = self.detect_fvgs(df)

        # Step 7: Detect SMR signals
        smr_signals = self.detect_smr_signals(swept_levels, mss_events)

        # Step 8: Simulate trades
        trades = self.simulate_trades(df, smr_signals, order_blocks, fvgs, swept_levels)

        return {
            'swing_highs': swing_highs,
            'swing_lows': swing_lows,
            'liquidity_levels': liquidity_levels,
            'swept_levels': swept_levels,
            'mss_events': mss_events,
            'order_blocks': order_blocks,
            'fvgs': fvgs,
            'smr_signals': smr_signals,
            'trades': trades
        }


print("ICT Strategy engine loaded!")


# %% ========================================================================
# CELL 6: Run Backtest on All Instruments
# ============================================================================

def run_backtest_all(data: dict, instruments: dict, rr_ratio: float = 2.0) -> dict:
    """Run backtest on all instruments."""
    results = {}
    strategy = ICTStrategy(
        pivot_len=5,
        eq_threshold=0.03,
        smr_lookback=15,
        sweep_cooldown=5,
        smr_cooldown=20,
        rr_ratio=rr_ratio,
        sl_buffer_atr=0.3,
        max_hold_bars=100
    )

    print(f"\nRunning ICT SMR Backtest (R:R = 1:{rr_ratio})")
    print("=" * 80)

    for symbol, df in data.items():
        try:
            info = instruments[symbol]
            result = strategy.run(df)
            trades = result['trades']

            # Calculate metrics
            metrics = calculate_metrics(trades, symbol, info)
            metrics['raw'] = result
            results[symbol] = metrics

            win_rate = metrics['win_rate']
            total = metrics['total_trades']
            smr_trades = metrics['smr_trades']
            sweep_trades = metrics['sweep_trades']
            total_r = metrics['total_r']

            status = "PROFITABLE" if total_r > 0 else "LOSING"
            color = "\033[92m" if total_r > 0 else "\033[91m"

            print(f"  {symbol:8s} | {info['name']:25s} | Trades: {total:3d} (SMR:{smr_trades}, Sweep:{sweep_trades}) | "
                  f"WR: {win_rate:5.1f}% | Total R: {color}{total_r:+7.1f}R\033[0m | {status}")

        except Exception as e:
            print(f"  {symbol:8s} | ERROR: {str(e)[:60]}")

    print("=" * 80)
    return results


def calculate_metrics(trades: List[Trade], symbol: str, info: dict) -> dict:
    """Calculate performance metrics for a list of trades."""
    if not trades:
        return {
            'symbol': symbol, 'name': info['name'], 'category': info['category'],
            'total_trades': 0, 'wins': 0, 'losses': 0, 'timeouts': 0,
            'win_rate': 0, 'total_r': 0, 'avg_r': 0, 'max_win_r': 0,
            'max_loss_r': 0, 'profit_factor': 0, 'smr_trades': 0,
            'sweep_trades': 0, 'smr_win_rate': 0, 'sweep_win_rate': 0,
            'expectancy': 0, 'avg_hold_bars': 0, 'trades': trades
        }

    wins = [t for t in trades if t.result == "WIN"]
    losses = [t for t in trades if t.result == "LOSS"]
    timeouts = [t for t in trades if t.result == "TIMEOUT"]

    smr_trades = [t for t in trades if t.signal_type == "SMR"]
    sweep_trades = [t for t in trades if t.signal_type == "SWEEP"]

    smr_wins = [t for t in smr_trades if t.result == "WIN"]
    sweep_wins = [t for t in sweep_trades if t.result == "WIN"]

    total_r = sum(t.pnl_r for t in trades)
    gross_profit = sum(t.pnl_r for t in wins)
    gross_loss = abs(sum(t.pnl_r for t in losses))

    avg_hold = np.mean([t.exit_bar - t.entry_bar for t in trades if t.exit_bar > 0]) if trades else 0

    # Equity curve
    equity = [0]
    for t in sorted(trades, key=lambda x: x.entry_bar):
        equity.append(equity[-1] + t.pnl_r)

    # Max drawdown in R
    peak = 0
    max_dd = 0
    for val in equity:
        if val > peak:
            peak = val
        dd = peak - val
        if dd > max_dd:
            max_dd = dd

    return {
        'symbol': symbol,
        'name': info['name'],
        'category': info['category'],
        'total_trades': len(trades),
        'wins': len(wins),
        'losses': len(losses),
        'timeouts': len(timeouts),
        'win_rate': len(wins) / len(trades) * 100 if trades else 0,
        'total_r': total_r,
        'avg_r': total_r / len(trades) if trades else 0,
        'max_win_r': max((t.pnl_r for t in trades), default=0),
        'max_loss_r': min((t.pnl_r for t in trades), default=0),
        'profit_factor': gross_profit / gross_loss if gross_loss > 0 else float('inf'),
        'smr_trades': len(smr_trades),
        'sweep_trades': len(sweep_trades),
        'smr_win_rate': len(smr_wins) / len(smr_trades) * 100 if smr_trades else 0,
        'sweep_win_rate': len(sweep_wins) / len(sweep_trades) * 100 if sweep_trades else 0,
        'expectancy': total_r / len(trades) if trades else 0,
        'avg_hold_bars': avg_hold,
        'max_drawdown_r': max_dd,
        'equity_curve': equity,
        'trades': trades
    }


# Run backtest
all_results = run_backtest_all(all_data, INSTRUMENTS, rr_ratio=2.0)


# %% ========================================================================
# CELL 7: Performance Summary Report
# ============================================================================

def print_summary_report(results: dict):
    """Print a comprehensive summary report."""

    print("\n" + "=" * 100)
    print("                    ICT SMART MONEY REVERSAL — BACKTEST REPORT")
    print("=" * 100)

    # --- Overall Summary ---
    all_trades = []
    for r in results.values():
        all_trades.extend(r.get('trades', []))

    total_trades = len(all_trades)
    total_wins = sum(1 for t in all_trades if t.result == "WIN")
    total_r = sum(t.pnl_r for t in all_trades)

    print(f"\n  Total Instruments Tested: {len(results)}")
    print(f"  Total Trades Taken:      {total_trades}")
    print(f"  Overall Win Rate:        {total_wins/total_trades*100:.1f}%" if total_trades > 0 else "  No trades")
    print(f"  Overall Total R:         {total_r:+.1f}R")
    print(f"  Profitable Instruments:  {sum(1 for r in results.values() if r['total_r'] > 0)}/{len(results)}")

    # --- By Category ---
    categories = {}
    for r in results.values():
        cat = r['category']
        if cat not in categories:
            categories[cat] = {'trades': [], 'instruments': 0, 'profitable': 0}
        categories[cat]['trades'].extend(r.get('trades', []))
        categories[cat]['instruments'] += 1
        if r['total_r'] > 0:
            categories[cat]['profitable'] += 1

    print(f"\n{'─' * 100}")
    print(f"  {'Category':<15} {'Instruments':<14} {'Trades':<10} {'Win Rate':<12} {'Total R':<12} {'Profitable'}")
    print(f"{'─' * 100}")

    for cat, data in sorted(categories.items()):
        trades = data['trades']
        wins = sum(1 for t in trades if t.result == "WIN")
        wr = wins / len(trades) * 100 if trades else 0
        tr = sum(t.pnl_r for t in trades)
        print(f"  {cat:<15} {data['instruments']:<14} {len(trades):<10} {wr:<12.1f}% {tr:<+12.1f}R {data['profitable']}/{data['instruments']}")

    # --- Top/Bottom Performers ---
    sorted_results = sorted(results.values(), key=lambda x: x['total_r'], reverse=True)

    print(f"\n{'─' * 100}")
    print("  TOP 5 PERFORMERS")
    print(f"{'─' * 100}")
    for r in sorted_results[:5]:
        print(f"  {r['symbol']:8s} {r['name']:25s} | WR: {r['win_rate']:5.1f}% | R: {r['total_r']:+7.1f} | "
              f"Trades: {r['total_trades']:3d} | PF: {r['profit_factor']:.2f}")

    print(f"\n{'─' * 100}")
    print("  BOTTOM 5 PERFORMERS")
    print(f"{'─' * 100}")
    for r in sorted_results[-5:]:
        print(f"  {r['symbol']:8s} {r['name']:25s} | WR: {r['win_rate']:5.1f}% | R: {r['total_r']:+7.1f} | "
              f"Trades: {r['total_trades']:3d} | PF: {r['profit_factor']:.2f}")

    # --- SMR vs Sweep comparison ---
    smr_trades = [t for t in all_trades if t.signal_type == "SMR"]
    sweep_trades = [t for t in all_trades if t.signal_type == "SWEEP"]

    print(f"\n{'─' * 100}")
    print("  ENTRY METHOD COMPARISON")
    print(f"{'─' * 100}")
    smr_wins = sum(1 for t in smr_trades if t.result == "WIN")
    sweep_wins = sum(1 for t in sweep_trades if t.result == "WIN")
    smr_r = sum(t.pnl_r for t in smr_trades)
    sweep_r = sum(t.pnl_r for t in sweep_trades)

    print(f"  {'Method':<20} {'Trades':<10} {'Win Rate':<12} {'Total R':<12} {'Avg R/Trade':<12}")
    print(f"  {'SMR + OB/FVG':<20} {len(smr_trades):<10} {smr_wins/len(smr_trades)*100 if smr_trades else 0:<12.1f}% {smr_r:<+12.1f}R {smr_r/len(smr_trades) if smr_trades else 0:<+12.2f}R")
    print(f"  {'Sweep Entry':<20} {len(sweep_trades):<10} {sweep_wins/len(sweep_trades)*100 if sweep_trades else 0:<12.1f}% {sweep_r:<+12.1f}R {sweep_r/len(sweep_trades) if sweep_trades else 0:<+12.2f}R")

    # --- OB vs FVG entry ---
    ob_trades = [t for t in all_trades if t.entry_type == "OB"]
    fvg_trades = [t for t in all_trades if t.entry_type == "FVG"]

    print(f"\n  {'Entry Zone':<20} {'Trades':<10} {'Win Rate':<12} {'Total R':<12}")
    ob_wins = sum(1 for t in ob_trades if t.result == "WIN")
    fvg_wins = sum(1 for t in fvg_trades if t.result == "WIN")
    print(f"  {'Order Block':<20} {len(ob_trades):<10} {ob_wins/len(ob_trades)*100 if ob_trades else 0:<12.1f}% {sum(t.pnl_r for t in ob_trades):<+12.1f}R")
    print(f"  {'Fair Value Gap':<20} {len(fvg_trades):<10} {fvg_wins/len(fvg_trades)*100 if fvg_trades else 0:<12.1f}% {sum(t.pnl_r for t in fvg_trades):<+12.1f}R")

    print(f"\n{'=' * 100}")


print_summary_report(all_results)


# %% ========================================================================
# CELL 8: Detailed Per-Instrument Table
# ============================================================================

def print_instrument_table(results: dict):
    """Print detailed results for each instrument."""
    print(f"\n{'=' * 120}")
    print("  DETAILED INSTRUMENT BREAKDOWN")
    print(f"{'=' * 120}")
    print(f"  {'Symbol':<8} {'Name':<22} {'Cat':<10} {'Trades':<7} {'Wins':<5} {'Loss':<5} "
          f"{'WR%':<7} {'Total R':<9} {'Avg R':<8} {'PF':<6} {'MaxDD':<7} {'SMR WR':<8} {'Sweep WR':<8}")
    print(f"{'─' * 120}")

    for r in sorted(results.values(), key=lambda x: x['total_r'], reverse=True):
        print(f"  {r['symbol']:<8} {r['name'][:20]:<22} {r['category']:<10} "
              f"{r['total_trades']:<7} {r['wins']:<5} {r['losses']:<5} "
              f"{r['win_rate']:<7.1f} {r['total_r']:<+9.1f} {r['avg_r']:<+8.2f} "
              f"{r['profit_factor']:<6.2f} {r.get('max_drawdown_r', 0):<7.1f} "
              f"{r['smr_win_rate']:<8.1f} {r['sweep_win_rate']:<8.1f}")

    print(f"{'=' * 120}")


print_instrument_table(all_results)


# %% ========================================================================
# CELL 9: Visualizations
# ============================================================================

def plot_equity_curves(results: dict):
    """Plot equity curves for all instruments."""
    fig, axes = plt.subplots(2, 2, figsize=(18, 12))
    fig.suptitle('ICT SMR Strategy — Equity Curves by Category', fontsize=16, fontweight='bold', color='white')

    categories = {}
    for r in results.values():
        cat = r['category']
        if cat not in categories:
            categories[cat] = []
        categories[cat].append(r)

    cat_list = sorted(categories.keys())
    colors = plt.cm.Set2(np.linspace(0, 1, 8))

    for idx, cat in enumerate(cat_list):
        if idx >= 4:
            break
        ax = axes[idx // 2][idx % 2]
        ax.set_title(cat, fontsize=13, fontweight='bold', color='white')
        ax.set_xlabel('Trade #', fontsize=10)
        ax.set_ylabel('Cumulative R', fontsize=10)
        ax.axhline(y=0, color='white', linewidth=0.5, alpha=0.3)

        for i, r in enumerate(categories[cat]):
            eq = r.get('equity_curve', [0])
            c = colors[i % len(colors)]
            ax.plot(eq, label=r['symbol'], color=c, linewidth=1.5)

        ax.legend(loc='upper left', fontsize=8)
        ax.grid(True, alpha=0.15)

    # If fewer than 4 categories, remove empty subplots
    for idx in range(len(cat_list), 4):
        axes[idx // 2][idx % 2].set_visible(False)

    plt.tight_layout()
    plt.show()


def plot_win_rate_comparison(results: dict):
    """Bar chart comparing win rates across instruments."""
    symbols = []
    win_rates = []
    total_rs = []
    cats = []

    for r in sorted(results.values(), key=lambda x: x['total_r'], reverse=True):
        if r['total_trades'] > 0:
            symbols.append(r['symbol'])
            win_rates.append(r['win_rate'])
            total_rs.append(r['total_r'])
            cats.append(r['category'])

    fig, (ax1, ax2) = plt.subplots(2, 1, figsize=(18, 10))
    fig.suptitle('ICT SMR Strategy — Performance Comparison', fontsize=16, fontweight='bold', color='white')

    # Win Rate bars
    colors1 = ['#089981' if wr >= 50 else '#f23645' for wr in win_rates]
    ax1.barh(symbols, win_rates, color=colors1, alpha=0.8)
    ax1.set_xlabel('Win Rate (%)')
    ax1.set_title('Win Rate by Instrument', fontsize=13, color='white')
    ax1.axvline(x=50, color='yellow', linewidth=1, linestyle='--', alpha=0.5, label='50% threshold')
    ax1.legend()
    ax1.grid(True, alpha=0.15)

    # Total R bars
    colors2 = ['#089981' if r > 0 else '#f23645' for r in total_rs]
    ax2.barh(symbols, total_rs, color=colors2, alpha=0.8)
    ax2.set_xlabel('Total R Profit')
    ax2.set_title('Total R Profit by Instrument', fontsize=13, color='white')
    ax2.axvline(x=0, color='white', linewidth=1, alpha=0.3)
    ax2.grid(True, alpha=0.15)

    plt.tight_layout()
    plt.show()


def plot_entry_method_comparison(results: dict):
    """Compare SMR vs Sweep entry methods."""
    all_trades = []
    for r in results.values():
        all_trades.extend(r.get('trades', []))

    smr = [t for t in all_trades if t.signal_type == "SMR"]
    sweep = [t for t in all_trades if t.signal_type == "SWEEP"]

    fig, axes = plt.subplots(1, 3, figsize=(18, 5))
    fig.suptitle('Entry Method Comparison: SMR vs Sweep', fontsize=14, fontweight='bold', color='white')

    # 1. Win Rate pie charts
    for i, (name, trades) in enumerate([("SMR + OB/FVG", smr), ("Sweep Entry", sweep)]):
        ax = axes[i]
        if trades:
            wins = sum(1 for t in trades if t.result == "WIN")
            losses = sum(1 for t in trades if t.result == "LOSS")
            timeouts = sum(1 for t in trades if t.result == "TIMEOUT")
            sizes = [wins, losses, timeouts]
            labels = [f'Win ({wins})', f'Loss ({losses})', f'Timeout ({timeouts})']
            colors = ['#089981', '#f23645', '#787b86']
            ax.pie(sizes, labels=labels, colors=colors, autopct='%1.1f%%', textprops={'color': 'white', 'fontsize': 9})
        ax.set_title(name, fontsize=12, color='white')

    # 3. R Distribution
    ax = axes[2]
    if smr:
        ax.hist([t.pnl_r for t in smr], bins=20, alpha=0.6, label='SMR', color='#26a69a')
    if sweep:
        ax.hist([t.pnl_r for t in sweep], bins=20, alpha=0.6, label='Sweep', color='#ff9800')
    ax.set_title('P&L Distribution (R)', fontsize=12, color='white')
    ax.set_xlabel('R Multiple')
    ax.set_ylabel('Frequency')
    ax.axvline(x=0, color='white', linewidth=1, alpha=0.3)
    ax.legend()
    ax.grid(True, alpha=0.15)

    plt.tight_layout()
    plt.show()


def plot_category_heatmap(results: dict):
    """Heatmap of key metrics by category."""
    data = []
    for r in results.values():
        if r['total_trades'] > 0:
            data.append({
                'Symbol': r['symbol'],
                'Category': r['category'],
                'Win Rate': r['win_rate'],
                'Total R': r['total_r'],
                'Avg R': r['avg_r'],
                'Profit Factor': min(r['profit_factor'], 5),
                'Trades': r['total_trades']
            })

    if not data:
        print("No data to plot")
        return

    df_metrics = pd.DataFrame(data)

    fig, ax = plt.subplots(figsize=(12, max(6, len(data) * 0.4)))
    fig.suptitle('Performance Heatmap', fontsize=14, fontweight='bold', color='white')

    pivot = df_metrics.set_index('Symbol')[['Win Rate', 'Total R', 'Avg R', 'Profit Factor']]
    sns.heatmap(pivot, annot=True, fmt='.1f', cmap='RdYlGn', center=0, ax=ax,
                linewidths=0.5, cbar_kws={'label': 'Value'})
    ax.set_title('Metrics by Instrument', fontsize=12, color='white')

    plt.tight_layout()
    plt.show()


# Generate all charts
print("\nGenerating visualizations...\n")

if all_results:
    plot_equity_curves(all_results)
    plot_win_rate_comparison(all_results)
    plot_entry_method_comparison(all_results)
    plot_category_heatmap(all_results)
else:
    print("No results to plot. Check data download.")


# %% ========================================================================
# CELL 10: R:R Sensitivity Analysis
# ============================================================================

def rr_sensitivity_analysis(data: dict, instruments: dict):
    """Test different Risk:Reward ratios to find optimal setting."""
    rr_ratios = [1.0, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0]
    results_by_rr = {}

    print("\nR:R Sensitivity Analysis")
    print("=" * 80)

    for rr in rr_ratios:
        strategy = ICTStrategy(rr_ratio=rr)
        total_r = 0
        total_trades = 0
        total_wins = 0

        for symbol, df in data.items():
            try:
                result = strategy.run(df)
                trades = result['trades']
                total_trades += len(trades)
                total_wins += sum(1 for t in trades if t.result == "WIN")
                total_r += sum(t.pnl_r for t in trades)
            except:
                pass

        wr = total_wins / total_trades * 100 if total_trades > 0 else 0
        avg_r = total_r / total_trades if total_trades > 0 else 0
        results_by_rr[rr] = {'total_r': total_r, 'trades': total_trades, 'win_rate': wr, 'avg_r': avg_r}
        print(f"  R:R 1:{rr:<4.1f} | Trades: {total_trades:4d} | WR: {wr:5.1f}% | Total R: {total_r:+8.1f} | Avg R: {avg_r:+.2f}")

    # Plot
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 5))
    fig.suptitle('R:R Ratio Sensitivity Analysis', fontsize=14, fontweight='bold', color='white')

    rrs = list(results_by_rr.keys())
    total_rs = [results_by_rr[rr]['total_r'] for rr in rrs]
    win_rates = [results_by_rr[rr]['win_rate'] for rr in rrs]

    colors = ['#089981' if r > 0 else '#f23645' for r in total_rs]
    ax1.bar([f"1:{rr}" for rr in rrs], total_rs, color=colors, alpha=0.8)
    ax1.set_xlabel('Risk:Reward Ratio')
    ax1.set_ylabel('Total R')
    ax1.set_title('Total R by R:R Ratio', color='white')
    ax1.axhline(y=0, color='white', linewidth=0.5, alpha=0.3)
    ax1.grid(True, alpha=0.15)

    ax2.plot([f"1:{rr}" for rr in rrs], win_rates, 'o-', color='#ff9800', linewidth=2, markersize=8)
    ax2.set_xlabel('Risk:Reward Ratio')
    ax2.set_ylabel('Win Rate (%)')
    ax2.set_title('Win Rate by R:R Ratio', color='white')
    ax2.axhline(y=50, color='yellow', linewidth=1, linestyle='--', alpha=0.5)
    ax2.grid(True, alpha=0.15)

    plt.tight_layout()
    plt.show()

    # Best R:R
    best_rr = max(results_by_rr.items(), key=lambda x: x[1]['total_r'])
    print(f"\n  BEST R:R RATIO: 1:{best_rr[0]} (Total R: {best_rr[1]['total_r']:+.1f})")
    print("=" * 80)


rr_sensitivity_analysis(all_data, INSTRUMENTS)


# %% ========================================================================
# CELL 11: Best Time of Day Analysis (for intraday data)
# ============================================================================

def time_of_day_analysis(results: dict, data: dict):
    """Analyze which hours produce the best trades."""
    hourly_stats = {}

    for symbol, r in results.items():
        if symbol not in data:
            continue
        df = data[symbol]
        for trade in r.get('trades', []):
            if trade.entry_bar < len(df):
                ts = df.index[trade.entry_bar]
                if hasattr(ts, 'hour'):
                    hour = ts.hour
                    if hour not in hourly_stats:
                        hourly_stats[hour] = {'trades': 0, 'wins': 0, 'total_r': 0}
                    hourly_stats[hour]['trades'] += 1
                    if trade.result == "WIN":
                        hourly_stats[hour]['wins'] += 1
                    hourly_stats[hour]['total_r'] += trade.pnl_r

    if not hourly_stats:
        print("No hourly data available (data may not have timezone info)")
        return

    hours = sorted(hourly_stats.keys())
    trades = [hourly_stats[h]['trades'] for h in hours]
    win_rates = [hourly_stats[h]['wins'] / hourly_stats[h]['trades'] * 100 if hourly_stats[h]['trades'] > 0 else 0 for h in hours]
    total_rs = [hourly_stats[h]['total_r'] for h in hours]

    fig, (ax1, ax2, ax3) = plt.subplots(3, 1, figsize=(14, 10))
    fig.suptitle('Time of Day Analysis', fontsize=14, fontweight='bold', color='white')

    ax1.bar([f"{h}:00" for h in hours], trades, color='#42a5f5', alpha=0.8)
    ax1.set_ylabel('Number of Trades')
    ax1.set_title('Trade Frequency by Hour', color='white')
    ax1.grid(True, alpha=0.15)

    ax2.bar([f"{h}:00" for h in hours], win_rates, color=['#089981' if wr >= 50 else '#f23645' for wr in win_rates], alpha=0.8)
    ax2.set_ylabel('Win Rate (%)')
    ax2.set_title('Win Rate by Hour', color='white')
    ax2.axhline(y=50, color='yellow', linewidth=1, linestyle='--', alpha=0.5)
    ax2.grid(True, alpha=0.15)

    ax3.bar([f"{h}:00" for h in hours], total_rs, color=['#089981' if r > 0 else '#f23645' for r in total_rs], alpha=0.8)
    ax3.set_ylabel('Total R')
    ax3.set_title('Profitability by Hour', color='white')
    ax3.axhline(y=0, color='white', linewidth=0.5, alpha=0.3)
    ax3.grid(True, alpha=0.15)

    plt.tight_layout()
    plt.show()

    # Print best hours
    print("\nBest Trading Hours:")
    best = sorted(hourly_stats.items(), key=lambda x: x[1]['total_r'], reverse=True)[:5]
    for hour, stats in best:
        wr = stats['wins'] / stats['trades'] * 100 if stats['trades'] > 0 else 0
        print(f"  {hour:02d}:00 UTC | Trades: {stats['trades']:3d} | WR: {wr:5.1f}% | R: {stats['total_r']:+.1f}")


time_of_day_analysis(all_results, all_data)


# %% ========================================================================
# CELL 12: Final Recommendations
# ============================================================================

def print_recommendations(results: dict):
    """Print final trading recommendations based on backtest."""
    print("\n" + "=" * 80)
    print("          FINAL RECOMMENDATIONS")
    print("=" * 80)

    # Best instruments
    profitable = sorted(
        [r for r in results.values() if r['total_r'] > 0 and r['total_trades'] >= 5],
        key=lambda x: x['total_r'], reverse=True
    )

    if profitable:
        print("\n  BEST INSTRUMENTS TO TRADE:")
        for r in profitable[:8]:
            print(f"    {r['symbol']:8s} ({r['category']}) — WR: {r['win_rate']:.1f}%, "
                  f"R: {r['total_r']:+.1f}, PF: {r['profit_factor']:.2f}")
    else:
        print("\n  No clearly profitable instruments found in this test period.")
        print("  Consider adjusting parameters or testing on different timeframes.")

    # Entry method recommendation
    all_trades = []
    for r in results.values():
        all_trades.extend(r.get('trades', []))

    smr_trades = [t for t in all_trades if t.signal_type == "SMR"]
    sweep_trades = [t for t in all_trades if t.signal_type == "SWEEP"]

    smr_r = sum(t.pnl_r for t in smr_trades)
    sweep_r = sum(t.pnl_r for t in sweep_trades)

    print(f"\n  ENTRY METHOD:")
    if smr_r > sweep_r:
        print(f"    SMR + OB/FVG is more profitable ({smr_r:+.1f}R vs {sweep_r:+.1f}R)")
        print(f"    Recommendation: Use SMR entries as primary, sweeps as secondary")
    else:
        print(f"    Sweep entries are more profitable ({sweep_r:+.1f}R vs {smr_r:+.1f}R)")
        print(f"    Recommendation: Sweep entries work well as aggressive entries")

    # Risk management
    print(f"\n  RISK MANAGEMENT:")
    print(f"    - Risk 1-2% of account per trade")
    print(f"    - Always use stop loss beyond the OB/FVG zone")
    print(f"    - Take 2-5 trades per day maximum")
    print(f"    - Stop trading after 3 consecutive losses")

    print(f"\n{'=' * 80}")
    print("  NOTE: Past performance does not guarantee future results.")
    print("  Always practice on a demo account before trading live.")
    print(f"{'=' * 80}\n")


print_recommendations(all_results)

print("\n BACKTEST COMPLETE! Review the results above.")
