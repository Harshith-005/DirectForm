# ============================================================================
# ICT Smart Money Reversal — BTC-SPECIFIC Backtester
# For Google Colab — Focus on BTCUSD with OB, iFVG, and Confluence entries
# ============================================================================

# %% [markdown]
# # ICT SMR — Bitcoin Deep Backtest
# ### Testing OB, iFVG, and OB+iFVG Confluence Entries
# ---

# %% ========================================================================
# CELL 1: Install & Import
# ============================================================================
# !pip install yfinance pandas numpy matplotlib seaborn --quiet

import yfinance as yf
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
import seaborn as sns
from dataclasses import dataclass, field
from typing import List, Tuple, Optional, Dict
import warnings
warnings.filterwarnings('ignore')

plt.style.use('dark_background')
print("Imports loaded!")


# %% ========================================================================
# CELL 2: Download BTC Data
# ============================================================================

def download_btc(interval="5m", period="60d"):
    """Download BTCUSD data from yfinance."""
    print(f"Downloading BTC-USD | Interval: {interval} | Period: {period}")
    df = yf.download("BTC-USD", interval=interval, period=period, progress=False)

    if df is None or len(df) == 0:
        print("ERROR: No data returned!")
        return None

    if isinstance(df.columns, pd.MultiIndex):
        df.columns = df.columns.get_level_values(0)

    df.columns = [c.strip().capitalize() for c in df.columns]
    col_map = {}
    for c in df.columns:
        cl = c.lower()
        if cl == 'open': col_map[c] = 'Open'
        elif cl == 'high': col_map[c] = 'High'
        elif cl == 'low': col_map[c] = 'Low'
        elif cl == 'close': col_map[c] = 'Close'
        elif cl == 'volume': col_map[c] = 'Volume'
    df = df.rename(columns=col_map)
    df = df.dropna(subset=['Open', 'High', 'Low', 'Close'])

    days = (df.index[-1] - df.index[0]).days
    print(f"Downloaded {len(df)} bars over {days} days")
    print(f"Date range: {df.index[0]} to {df.index[-1]}")
    print(f"Price range: ${df['Low'].min():,.2f} - ${df['High'].max():,.2f}")

    return df


btc_data = download_btc(interval="5m", period="60d")


# %% ========================================================================
# CELL 3: Strategy Data Structures
# ============================================================================

@dataclass
class SwingPoint:
    index: int
    price: float
    is_high: bool

@dataclass
class LiquidityLevel:
    price: float
    bar_idx: int
    is_buyside: bool
    swept: bool = False
    swept_bar: int = -1

@dataclass
class OrderBlock:
    top: float
    bottom: float
    start_bar: int
    is_bullish: bool
    mitigated: bool = False
    mitigated_bar: int = -1

@dataclass
class FairValueGap:
    top: float
    bottom: float
    bar_idx: int
    is_bullish: bool
    mitigated: bool = False
    is_ifvg: bool = False
    ifvg_bar: int = -1

@dataclass
class SMRSignal:
    bar_idx: int
    is_bullish: bool
    sweep_bar: int = -1

@dataclass
class Trade:
    entry_bar: int
    entry_price: float
    sl_price: float
    tp_price: float
    is_long: bool
    exit_bar: int = -1
    exit_price: float = 0.0
    pnl_usd: float = 0.0
    pnl_r: float = 0.0
    result: str = ""
    entry_type: str = ""     # "OB", "FVG", "iFVG", "CONFLUENCE", "SWEEP"
    signal_type: str = ""    # "SMR", "SWEEP", "OB_ONLY", "IFVG_ONLY", "CONFLUENCE"
    hold_bars: int = 0


# %% ========================================================================
# CELL 4: ICT Strategy Engine (Enhanced for BTC)
# ============================================================================

def calc_atr(df, period=14):
    """Calculate ATR."""
    high = df['High'].values
    low = df['Low'].values
    close = df['Close'].values
    n = len(df)
    tr = np.zeros(n)
    for i in range(1, n):
        tr[i] = max(high[i] - low[i], abs(high[i] - close[i-1]), abs(low[i] - close[i-1]))
    atr = np.zeros(n)
    if n > period:
        atr[period] = np.mean(tr[1:period+1])
        for i in range(period+1, n):
            atr[i] = (atr[i-1] * (period-1) + tr[i]) / period
    return atr


def detect_swings(df, pivot_len=5):
    """Detect swing highs and lows."""
    highs, lows = [], []
    high_arr = df['High'].values
    low_arr = df['Low'].values
    n = len(df)

    for i in range(pivot_len, n - pivot_len):
        is_sh = all(high_arr[i] > high_arr[i-j] and high_arr[i] > high_arr[i+j] for j in range(1, pivot_len+1))
        is_sl = all(low_arr[i] < low_arr[i-j] and low_arr[i] < low_arr[i+j] for j in range(1, pivot_len+1))

        if is_sh:
            highs.append(SwingPoint(i, high_arr[i], True))
        if is_sl:
            lows.append(SwingPoint(i, low_arr[i], False))

    return highs, lows


def detect_liquidity(swing_highs, swing_lows, eq_threshold=0.03):
    """Detect equal highs (BSL) and equal lows (SSL)."""
    levels = []

    for i in range(1, len(swing_highs)):
        for j in range(max(0, i-5), i):
            h1, h2 = swing_highs[i].price, swing_highs[j].price
            if h2 > 0 and abs(h1-h2)/h2*100 < eq_threshold:
                levels.append(LiquidityLevel((h1+h2)/2, swing_highs[i].index, True))
                break

    for i in range(1, len(swing_lows)):
        for j in range(max(0, i-5), i):
            l1, l2 = swing_lows[i].price, swing_lows[j].price
            if l2 > 0 and abs(l1-l2)/l2*100 < eq_threshold:
                levels.append(LiquidityLevel((l1+l2)/2, swing_lows[i].index, False))
                break

    return levels


def detect_sweeps(df, levels):
    """Detect liquidity sweeps."""
    high_arr, low_arr, close_arr = df['High'].values, df['Low'].values, df['Close'].values
    n = len(df)
    swept = []

    for level in levels:
        for i in range(level.bar_idx + 1, min(level.bar_idx + 100, n)):
            if level.is_buyside and high_arr[i] > level.price and close_arr[i] < level.price:
                level.swept = True
                level.swept_bar = i
                swept.append(level)
                break
            elif not level.is_buyside and low_arr[i] < level.price and close_arr[i] > level.price:
                level.swept = True
                level.swept_bar = i
                swept.append(level)
                break

    return swept


def detect_mss(df, swing_highs, swing_lows):
    """Detect Market Structure Shifts."""
    close_arr = df['Close'].values
    n = len(df)
    events = []
    trend = 0

    all_swings = [(True, s) for s in swing_highs] + [(False, s) for s in swing_lows]
    all_swings.sort(key=lambda x: x[1].index)

    last_high, last_low = None, None

    for i in range(1, n):
        for is_h, sp in all_swings:
            if sp.index == i:
                if is_h:
                    last_high = sp
                else:
                    last_low = sp

        if last_high is None or last_low is None:
            continue

        if close_arr[i] > last_high.price and close_arr[i-1] <= last_high.price:
            if trend != 1:
                events.append({'bar': i, 'bullish': True, 'level': last_high.price})
            trend = 1

        if close_arr[i] < last_low.price and close_arr[i-1] >= last_low.price:
            if trend != -1:
                events.append({'bar': i, 'bullish': False, 'level': last_low.price})
            trend = -1

    return events


def detect_order_blocks(df, mss_events):
    """Detect Order Blocks at MSS."""
    open_arr, high_arr, low_arr, close_arr = df['Open'].values, df['High'].values, df['Low'].values, df['Close'].values
    obs = []

    for mss in mss_events:
        bar = mss['bar']
        for k in range(1, min(11, bar)):
            idx = bar - k
            if mss['bullish'] and close_arr[idx] < open_arr[idx]:
                obs.append(OrderBlock(high_arr[idx], low_arr[idx], idx, True))
                break
            elif not mss['bullish'] and close_arr[idx] > open_arr[idx]:
                obs.append(OrderBlock(high_arr[idx], low_arr[idx], idx, False))
                break

    return obs


def detect_fvgs(df, atr):
    """Detect Fair Value Gaps."""
    high_arr, low_arr = df['High'].values, df['Low'].values
    close_arr, open_arr = df['Close'].values, df['Open'].values
    n = len(df)
    fvgs = []

    for i in range(2, n):
        min_size = atr[i] * 0.15

        if low_arr[i] > high_arr[i-2] and close_arr[i-1] > open_arr[i-1]:
            if low_arr[i] - high_arr[i-2] > min_size:
                fvgs.append(FairValueGap(low_arr[i], high_arr[i-2], i-1, True))

        if high_arr[i] < low_arr[i-2] and close_arr[i-1] < open_arr[i-1]:
            if low_arr[i-2] - high_arr[i] > min_size:
                fvgs.append(FairValueGap(low_arr[i-2], high_arr[i], i-1, False))

    return fvgs


def detect_ifvgs(df, fvgs):
    """Detect which FVGs become inverse FVGs (mitigated but not broken)."""
    high_arr, low_arr, close_arr = df['High'].values, df['Low'].values, df['Close'].values
    n = len(df)
    ifvgs = []

    for fvg in fvgs:
        if fvg.mitigated:
            continue
        for i in range(fvg.bar_idx + 2, min(fvg.bar_idx + 100, n)):
            if fvg.is_bullish:
                mitigated = low_arr[i] <= fvg.top and low_arr[i] >= fvg.bottom
                broken = close_arr[i] < fvg.bottom
            else:
                mitigated = high_arr[i] >= fvg.bottom and high_arr[i] <= fvg.top
                broken = close_arr[i] > fvg.top

            if broken:
                fvg.mitigated = True
                break
            if mitigated:
                fvg.mitigated = True
                fvg.is_ifvg = True
                fvg.ifvg_bar = i
                ifvgs.append(fvg)
                break

    return ifvgs


def detect_smr(swept_levels, mss_events, lookback=15, cooldown=20):
    """Detect SMR signals."""
    signals = []
    last_bar = -cooldown - 1

    for mss in mss_events:
        if mss['bar'] - last_bar < cooldown:
            continue
        for level in swept_levels:
            if not level.swept:
                continue
            diff = mss['bar'] - level.swept_bar
            if diff < 0 or diff > lookback:
                continue
            if level.is_buyside and not mss['bullish']:
                signals.append(SMRSignal(mss['bar'], False, level.swept_bar))
                last_bar = mss['bar']
                break
            if not level.is_buyside and mss['bullish']:
                signals.append(SMRSignal(mss['bar'], True, level.swept_bar))
                last_bar = mss['bar']
                break

    return signals


def find_confluence_zones(obs, ifvgs):
    """Find zones where OB and iFVG overlap."""
    confluences = []

    for ob in obs:
        if ob.mitigated:
            continue
        for ifvg in ifvgs:
            if not ifvg.is_ifvg:
                continue
            # Check overlap
            overlaps = ob.top >= ifvg.bottom and ifvg.top >= ob.bottom
            # Check same direction (bearish iFVG from bullish FVG + bullish OB = buy confluence)
            same_side = (ob.is_bullish and ifvg.is_bullish) or (not ob.is_bullish and not ifvg.is_bullish)
            # Actually for iFVG: a bullish FVG that gets mitigated becomes a bearish iFVG
            # So bullish OB + bearish iFVG (from bullish FVG) = they're in the same zone
            if overlaps:
                conf_top = min(ob.top, ifvg.top)
                conf_bot = max(ob.bottom, ifvg.bottom)
                confluences.append({
                    'top': conf_top,
                    'bottom': conf_bot,
                    'ob': ob,
                    'ifvg': ifvg,
                    'is_bullish': ob.is_bullish,
                    'bar': max(ob.start_bar, ifvg.ifvg_bar)
                })

    return confluences


print("Strategy engine loaded!")


# %% ========================================================================
# CELL 5: Trade Simulation — 4 Entry Methods
# ============================================================================

def resolve_trade(trade, df, max_hold=20):
    """Simulate trade from entry to exit."""
    high_arr, low_arr, close_arr = df['High'].values, df['Low'].values, df['Close'].values
    n = len(df)

    for i in range(trade.entry_bar + 1, min(trade.entry_bar + max_hold, n)):
        if trade.is_long:
            if low_arr[i] <= trade.sl_price:
                trade.exit_bar = i
                trade.exit_price = trade.sl_price
                trade.pnl_usd = trade.sl_price - trade.entry_price
                trade.result = "LOSS"
                break
            if high_arr[i] >= trade.tp_price:
                trade.exit_bar = i
                trade.exit_price = trade.tp_price
                trade.pnl_usd = trade.tp_price - trade.entry_price
                trade.result = "WIN"
                break
        else:
            if high_arr[i] >= trade.sl_price:
                trade.exit_bar = i
                trade.exit_price = trade.sl_price
                trade.pnl_usd = trade.entry_price - trade.sl_price
                trade.result = "LOSS"
                break
            if low_arr[i] <= trade.tp_price:
                trade.exit_bar = i
                trade.exit_price = trade.tp_price
                trade.pnl_usd = trade.entry_price - trade.tp_price
                trade.result = "WIN"
                break
    else:
        last = min(trade.entry_bar + max_hold - 1, n - 1)
        trade.exit_bar = last
        trade.exit_price = close_arr[last]
        trade.pnl_usd = (trade.exit_price - trade.entry_price) if trade.is_long else (trade.entry_price - trade.exit_price)
        trade.result = "TIMEOUT"

    risk = abs(trade.entry_price - trade.sl_price)
    trade.pnl_r = trade.pnl_usd / risk if risk > 0 else 0
    trade.hold_bars = trade.exit_bar - trade.entry_bar
    return trade


def simulate_all_methods(df, rr_ratio=2.0, max_hold=20, sl_buffer_atr=0.3):
    """Run 4 entry methods and collect all trades."""
    atr = calc_atr(df)
    swing_highs, swing_lows = detect_swings(df)
    liquidity = detect_liquidity(swing_highs, swing_lows)
    swept = detect_sweeps(df, liquidity)
    mss_events = detect_mss(df, swing_highs, swing_lows)
    obs = detect_order_blocks(df, mss_events)
    fvgs = detect_fvgs(df, atr)
    ifvgs = detect_ifvgs(df, fvgs)
    smr_signals = detect_smr(swept, mss_events)
    confluences = find_confluence_zones(obs, ifvgs)

    high_arr, low_arr, close_arr = df['High'].values, df['Low'].values, df['Close'].values
    n = len(df)

    all_trades = {
        'METHOD_1_SMR_OB': [],      # SMR signal → entry at OB
        'METHOD_2_SMR_IFVG': [],    # SMR signal → entry at iFVG
        'METHOD_3_CONFLUENCE': [],   # Entry at OB+iFVG confluence (no SMR needed)
        'METHOD_4_SWEEP': [],        # Aggressive sweep entry
    }

    # ---- METHOD 1: SMR → OB Entry ----
    for sig in smr_signals:
        best_ob = None
        best_dist = float('inf')
        cp = close_arr[sig.bar_idx]

        for ob in obs:
            if ob.mitigated or ob.start_bar > sig.bar_idx:
                continue
            if sig.is_bullish and ob.is_bullish and ob.top < cp:
                dist = cp - ob.top
                if dist < best_dist:
                    best_dist = dist
                    best_ob = ob
            elif not sig.is_bullish and not ob.is_bullish and ob.bottom > cp:
                dist = ob.bottom - cp
                if dist < best_dist:
                    best_dist = dist
                    best_ob = ob

        if best_ob:
            entry_p = best_ob.top if sig.is_bullish else best_ob.bottom
            for i in range(sig.bar_idx + 1, min(sig.bar_idx + 50, n)):
                hit = (sig.is_bullish and low_arr[i] <= entry_p) or (not sig.is_bullish and high_arr[i] >= entry_p)
                if hit:
                    sl_d = atr[i] * sl_buffer_atr if atr[i] > 0 else abs(best_ob.top - best_ob.bottom)
                    if sig.is_bullish:
                        sl = best_ob.bottom - sl_d
                        tp = entry_p + abs(entry_p - sl) * rr_ratio
                    else:
                        sl = best_ob.top + sl_d
                        tp = entry_p - abs(sl - entry_p) * rr_ratio
                    t = Trade(i, entry_p, sl, tp, sig.is_bullish, entry_type="OB", signal_type="SMR_OB")
                    t = resolve_trade(t, df, max_hold)
                    all_trades['METHOD_1_SMR_OB'].append(t)
                    best_ob.mitigated = True
                    break

    # Reset OB mitigation for other methods
    for ob in obs:
        ob.mitigated = False

    # ---- METHOD 2: SMR → iFVG Entry ----
    for sig in smr_signals:
        best_ifvg = None
        best_dist = float('inf')
        cp = close_arr[sig.bar_idx]

        for ifvg in ifvgs:
            if ifvg.ifvg_bar > sig.bar_idx or ifvg.ifvg_bar < sig.bar_idx - 30:
                continue
            # For bullish SMR, look for iFVG below (bearish iFVG from mitigated bullish FVG)
            if sig.is_bullish and ifvg.top < cp:
                dist = cp - ifvg.top
                if dist < best_dist:
                    best_dist = dist
                    best_ifvg = ifvg
            elif not sig.is_bullish and ifvg.bottom > cp:
                dist = ifvg.bottom - cp
                if dist < best_dist:
                    best_dist = dist
                    best_ifvg = ifvg

        if best_ifvg:
            entry_p = best_ifvg.top if sig.is_bullish else best_ifvg.bottom
            for i in range(sig.bar_idx + 1, min(sig.bar_idx + 50, n)):
                hit = (sig.is_bullish and low_arr[i] <= entry_p) or (not sig.is_bullish and high_arr[i] >= entry_p)
                if hit:
                    sl_d = atr[i] * sl_buffer_atr if atr[i] > 0 else abs(best_ifvg.top - best_ifvg.bottom)
                    if sig.is_bullish:
                        sl = best_ifvg.bottom - sl_d
                        tp = entry_p + abs(entry_p - sl) * rr_ratio
                    else:
                        sl = best_ifvg.top + sl_d
                        tp = entry_p - abs(sl - entry_p) * rr_ratio
                    t = Trade(i, entry_p, sl, tp, sig.is_bullish, entry_type="iFVG", signal_type="SMR_IFVG")
                    t = resolve_trade(t, df, max_hold)
                    all_trades['METHOD_2_SMR_IFVG'].append(t)
                    break

    # ---- METHOD 3: CONFLUENCE (OB + iFVG overlap — no SMR needed) ----
    last_conf_bar = -30
    for conf in confluences:
        if conf['bar'] - last_conf_bar < 20:
            continue

        entry_p = conf['top'] if conf['is_bullish'] else conf['bottom']
        start = conf['bar'] + 1

        for i in range(start, min(start + 50, n)):
            hit = (conf['is_bullish'] and low_arr[i] <= entry_p) or (not conf['is_bullish'] and high_arr[i] >= entry_p)
            if hit:
                zone_size = conf['top'] - conf['bottom']
                sl_d = atr[i] * sl_buffer_atr if atr[i] > 0 else zone_size
                if conf['is_bullish']:
                    sl = conf['bottom'] - sl_d
                    tp = entry_p + abs(entry_p - sl) * rr_ratio
                else:
                    sl = conf['top'] + sl_d
                    tp = entry_p - abs(sl - entry_p) * rr_ratio
                t = Trade(i, entry_p, sl, tp, conf['is_bullish'], entry_type="CONFLUENCE", signal_type="CONFLUENCE")
                t = resolve_trade(t, df, max_hold)
                all_trades['METHOD_3_CONFLUENCE'].append(t)
                last_conf_bar = i
                break

    # ---- METHOD 4: SWEEP (Aggressive) ----
    last_sweep = -10
    for level in swept:
        if level.swept_bar - last_sweep < 10 or level.swept_bar >= n - 2:
            continue
        i = level.swept_bar
        ep = close_arr[i]
        a = atr[i] if atr[i] > 0 else abs(high_arr[i] - low_arr[i])

        if level.is_buyside:
            sl = high_arr[i] + a * sl_buffer_atr
            tp = ep - abs(sl - ep) * rr_ratio
            t = Trade(i, ep, sl, tp, False, entry_type="SWEEP", signal_type="SWEEP")
        else:
            sl = low_arr[i] - a * sl_buffer_atr
            tp = ep + abs(ep - sl) * rr_ratio
            t = Trade(i, ep, sl, tp, True, entry_type="SWEEP", signal_type="SWEEP")

        t = resolve_trade(t, df, max_hold)
        all_trades['METHOD_4_SWEEP'].append(t)
        last_sweep = i

    return all_trades, {
        'swings': (swing_highs, swing_lows),
        'liquidity': liquidity,
        'swept': swept,
        'mss': mss_events,
        'obs': obs,
        'fvgs': fvgs,
        'ifvgs': ifvgs,
        'smr': smr_signals,
        'confluences': confluences
    }


print("Trade simulation engine loaded!")


# %% ========================================================================
# CELL 6: Run BTC Backtest — Multiple R:R Ratios
# ============================================================================

def run_btc_backtest(df, rr_ratios=[1.5, 2.0, 2.5, 3.0], max_hold=20):
    """Run BTC backtest across multiple R:R ratios."""
    all_results = {}

    print("\n" + "=" * 90)
    print("                   BTC-USD ICT SMR BACKTEST RESULTS")
    print("=" * 90)

    for rr in rr_ratios:
        trades_by_method, details = simulate_all_methods(df, rr_ratio=rr, max_hold=max_hold)

        print(f"\n{'─' * 90}")
        print(f"  R:R = 1:{rr}  |  Max Hold = {max_hold} bars ({max_hold*5} min)")
        print(f"{'─' * 90}")
        print(f"  {'Method':<28} {'Trades':<8} {'Wins':<6} {'Loss':<6} {'WR%':<8} {'Total R':<10} {'Avg R':<8} {'PF':<6}")
        print(f"  {'─'*82}")

        method_results = {}
        for method, trades in trades_by_method.items():
            wins = sum(1 for t in trades if t.result == "WIN")
            losses = sum(1 for t in trades if t.result == "LOSS")
            wr = wins / len(trades) * 100 if trades else 0
            total_r = sum(t.pnl_r for t in trades)
            avg_r = total_r / len(trades) if trades else 0
            gross_win = sum(t.pnl_r for t in trades if t.result == "WIN")
            gross_loss = abs(sum(t.pnl_r for t in trades if t.result == "LOSS"))
            pf = gross_win / gross_loss if gross_loss > 0 else float('inf')

            color = "\033[92m" if total_r > 0 else "\033[91m"
            name = method.replace("METHOD_", "").replace("_", " ")

            print(f"  {name:<28} {len(trades):<8} {wins:<6} {losses:<6} "
                  f"{wr:<8.1f} {color}{total_r:<+10.1f}\033[0m {avg_r:<+8.2f} {pf:<6.2f}")

            method_results[method] = {
                'trades': trades,
                'wins': wins,
                'losses': losses,
                'win_rate': wr,
                'total_r': total_r,
                'avg_r': avg_r,
                'pf': pf,
                'avg_hold': np.mean([t.hold_bars for t in trades]) if trades else 0
            }

        all_results[rr] = {'methods': method_results, 'details': details}

    print(f"\n{'=' * 90}")
    return all_results


# Run the backtest
btc_results = run_btc_backtest(btc_data, rr_ratios=[1.5, 2.0, 2.5, 3.0], max_hold=20)


# %% ========================================================================
# CELL 7: Head-to-Head Comparison Chart
# ============================================================================

def plot_method_comparison(results):
    """Compare all 4 methods visually."""
    # Use R:R 2.0 as baseline
    rr = 2.0
    if rr not in results:
        rr = list(results.keys())[0]

    methods = results[rr]['methods']

    fig, axes = plt.subplots(2, 2, figsize=(16, 12))
    fig.suptitle(f'BTC-USD: Entry Method Comparison (R:R = 1:{rr})', fontsize=16, fontweight='bold', color='white')

    names = []
    for m in methods:
        names.append(m.replace("METHOD_", "").replace("_", " "))

    # 1. Win Rate
    ax = axes[0][0]
    wrs = [methods[m]['win_rate'] for m in methods]
    colors = ['#089981' if wr >= 45 else '#f23645' for wr in wrs]
    bars = ax.bar(names, wrs, color=colors, alpha=0.85)
    ax.set_ylabel('Win Rate (%)')
    ax.set_title('Win Rate', fontsize=13, color='white')
    ax.axhline(y=50, color='yellow', linestyle='--', alpha=0.5)
    ax.grid(True, alpha=0.15)
    for bar, val in zip(bars, wrs):
        ax.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 1, f'{val:.1f}%', ha='center', va='bottom', fontsize=10, color='white')

    # 2. Total R
    ax = axes[0][1]
    trs = [methods[m]['total_r'] for m in methods]
    colors = ['#089981' if r > 0 else '#f23645' for r in trs]
    bars = ax.bar(names, trs, color=colors, alpha=0.85)
    ax.set_ylabel('Total R')
    ax.set_title('Total R Profit', fontsize=13, color='white')
    ax.axhline(y=0, color='white', alpha=0.3)
    ax.grid(True, alpha=0.15)
    for bar, val in zip(bars, trs):
        ax.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 0.3, f'{val:+.1f}R', ha='center', va='bottom', fontsize=10, color='white')

    # 3. Equity Curves
    ax = axes[1][0]
    method_colors = ['#26a69a', '#42a5f5', '#ff9800', '#ab47bc']
    for idx, (m, data) in enumerate(methods.items()):
        trades = sorted(data['trades'], key=lambda t: t.entry_bar)
        eq = [0]
        for t in trades:
            eq.append(eq[-1] + t.pnl_r)
        name = m.replace("METHOD_", "").replace("_", " ")
        ax.plot(eq, label=name, color=method_colors[idx % len(method_colors)], linewidth=2)
    ax.set_xlabel('Trade #')
    ax.set_ylabel('Cumulative R')
    ax.set_title('Equity Curves', fontsize=13, color='white')
    ax.legend(fontsize=9)
    ax.axhline(y=0, color='white', alpha=0.3)
    ax.grid(True, alpha=0.15)

    # 4. Profit Factor
    ax = axes[1][1]
    pfs = [min(methods[m]['pf'], 5) for m in methods]
    colors = ['#089981' if pf > 1 else '#f23645' for pf in pfs]
    bars = ax.bar(names, pfs, color=colors, alpha=0.85)
    ax.set_ylabel('Profit Factor')
    ax.set_title('Profit Factor (capped at 5)', fontsize=13, color='white')
    ax.axhline(y=1, color='yellow', linestyle='--', alpha=0.5, label='Breakeven')
    ax.legend()
    ax.grid(True, alpha=0.15)
    for bar, val in zip(bars, pfs):
        ax.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 0.1, f'{val:.2f}', ha='center', va='bottom', fontsize=10, color='white')

    plt.tight_layout()
    plt.show()


plot_method_comparison(btc_results)


# %% ========================================================================
# CELL 8: R:R Sensitivity Heatmap
# ============================================================================

def plot_rr_sensitivity(results):
    """Heatmap of Total R across methods and R:R ratios."""
    methods = list(list(results.values())[0]['methods'].keys())
    rr_vals = sorted(results.keys())

    data = np.zeros((len(methods), len(rr_vals)))
    for j, rr in enumerate(rr_vals):
        for i, m in enumerate(methods):
            data[i][j] = results[rr]['methods'][m]['total_r']

    method_names = [m.replace("METHOD_", "").replace("_", " ") for m in methods]
    rr_labels = [f"1:{rr}" for rr in rr_vals]

    fig, ax = plt.subplots(figsize=(12, 5))
    sns.heatmap(data, annot=True, fmt='.1f', cmap='RdYlGn', center=0,
                xticklabels=rr_labels, yticklabels=method_names,
                linewidths=1, ax=ax, cbar_kws={'label': 'Total R'})
    ax.set_xlabel('Risk:Reward Ratio')
    ax.set_title('BTC-USD: Total R by Method and R:R Ratio', fontsize=14, fontweight='bold', color='white')

    plt.tight_layout()
    plt.show()

    # Find best combo
    best_r = -999
    best_combo = ""
    for rr in rr_vals:
        for m in methods:
            r = results[rr]['methods'][m]['total_r']
            if r > best_r:
                best_r = r
                best_combo = f"{m.replace('METHOD_', '').replace('_', ' ')} at R:R 1:{rr}"

    print(f"\n  BEST COMBINATION: {best_combo} (Total R: {best_r:+.1f})")


plot_rr_sensitivity(btc_results)


# %% ========================================================================
# CELL 9: Trade Distribution Analysis
# ============================================================================

def plot_trade_analysis(results):
    """Detailed trade analysis for R:R 2.0."""
    rr = 2.0
    if rr not in results:
        rr = list(results.keys())[0]

    all_trades = []
    for m, data in results[rr]['methods'].items():
        for t in data['trades']:
            all_trades.append({
                'method': m.replace("METHOD_", "").replace("_", " "),
                'pnl_r': t.pnl_r,
                'hold_bars': t.hold_bars,
                'result': t.result,
                'is_long': t.is_long,
                'pnl_usd': t.pnl_usd
            })

    if not all_trades:
        print("No trades to analyze")
        return

    df_trades = pd.DataFrame(all_trades)

    fig, axes = plt.subplots(2, 2, figsize=(16, 10))
    fig.suptitle('BTC-USD: Trade Analysis (R:R 1:2)', fontsize=16, fontweight='bold', color='white')

    # 1. PnL Distribution by method
    ax = axes[0][0]
    for method in df_trades['method'].unique():
        subset = df_trades[df_trades['method'] == method]
        ax.hist(subset['pnl_r'], bins=15, alpha=0.5, label=method)
    ax.set_xlabel('P&L (R)')
    ax.set_ylabel('Count')
    ax.set_title('P&L Distribution', color='white')
    ax.axvline(x=0, color='white', alpha=0.3)
    ax.legend(fontsize=8)
    ax.grid(True, alpha=0.15)

    # 2. Hold time
    ax = axes[0][1]
    for method in df_trades['method'].unique():
        subset = df_trades[df_trades['method'] == method]
        ax.hist(subset['hold_bars'], bins=15, alpha=0.5, label=method)
    ax.set_xlabel(f'Hold Time (bars = {5}min each)')
    ax.set_ylabel('Count')
    ax.set_title('Hold Time Distribution', color='white')
    ax.legend(fontsize=8)
    ax.grid(True, alpha=0.15)

    # 3. Long vs Short
    ax = axes[1][0]
    longs = df_trades[df_trades['is_long'] == True]
    shorts = df_trades[df_trades['is_long'] == False]
    long_wins = sum(longs['result'] == 'WIN')
    short_wins = sum(shorts['result'] == 'WIN')
    long_wr = long_wins / len(longs) * 100 if len(longs) > 0 else 0
    short_wr = short_wins / len(shorts) * 100 if len(shorts) > 0 else 0
    long_r = longs['pnl_r'].sum()
    short_r = shorts['pnl_r'].sum()

    x = ['LONG', 'SHORT']
    wr_vals = [long_wr, short_wr]
    r_vals = [long_r, short_r]

    bars = ax.bar(x, r_vals, color=['#089981', '#f23645'], alpha=0.85)
    ax.set_ylabel('Total R')
    ax.set_title(f'Long vs Short | WR: {long_wr:.0f}% / {short_wr:.0f}%', color='white')
    ax.axhline(y=0, color='white', alpha=0.3)
    ax.grid(True, alpha=0.15)
    for bar, val in zip(bars, r_vals):
        ax.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 0.2, f'{val:+.1f}R', ha='center', fontsize=11, color='white')

    # 4. Win/Loss/Timeout breakdown
    ax = axes[1][1]
    outcomes = df_trades['result'].value_counts()
    colors_map = {'WIN': '#089981', 'LOSS': '#f23645', 'TIMEOUT': '#787b86'}
    colors_list = [colors_map.get(o, '#787b86') for o in outcomes.index]
    ax.pie(outcomes.values, labels=[f"{o} ({v})" for o, v in zip(outcomes.index, outcomes.values)],
           colors=colors_list, autopct='%1.1f%%', textprops={'color': 'white', 'fontsize': 10})
    ax.set_title('Trade Outcomes', color='white')

    plt.tight_layout()
    plt.show()


plot_trade_analysis(btc_results)


# %% ========================================================================
# CELL 10: Final Verdict
# ============================================================================

def print_btc_verdict(results):
    """Print final recommendations for BTC trading."""
    print("\n" + "=" * 80)
    print("             BTC-USD ICT SMR — FINAL VERDICT")
    print("=" * 80)

    best_method = ""
    best_rr = 0
    best_total_r = -999

    for rr, data in results.items():
        for m, mdata in data['methods'].items():
            if mdata['total_r'] > best_total_r and mdata['trades']:
                best_total_r = mdata['total_r']
                best_method = m.replace("METHOD_", "").replace("_", " ")
                best_rr = rr

    print(f"\n  BEST ENTRY METHOD:   {best_method}")
    print(f"  BEST R:R RATIO:      1:{best_rr}")
    print(f"  TOTAL R PROFIT:      {best_total_r:+.1f}R")

    # Get details of best method
    best_data = results[best_rr]['methods']
    for m, mdata in best_data.items():
        if m.replace("METHOD_", "").replace("_", " ") == best_method:
            print(f"  WIN RATE:            {mdata['win_rate']:.1f}%")
            print(f"  PROFIT FACTOR:       {mdata['pf']:.2f}")
            print(f"  TOTAL TRADES:        {len(mdata['trades'])}")
            print(f"  AVG HOLD:            {mdata['avg_hold']:.1f} bars ({mdata['avg_hold']*5:.0f} min)")
            break

    print(f"\n  TRADING RULES FOR BTC:")
    print(f"  1. Use {best_method} as your primary entry method")
    print(f"  2. Set Risk:Reward to 1:{best_rr}")
    print(f"  3. Max hold time: 20 bars (100 minutes)")
    print(f"  4. Risk 1% of account per trade")
    print(f"  5. Max 3 trades per session")
    print(f"  6. Stop after 2 consecutive losses")

    # Compare all methods at best R:R
    print(f"\n  METHOD RANKINGS at R:R 1:{best_rr}:")
    print(f"  {'─'*60}")
    ranked = sorted(best_data.items(), key=lambda x: x[1]['total_r'], reverse=True)
    for rank, (m, mdata) in enumerate(ranked, 1):
        name = m.replace("METHOD_", "").replace("_", " ")
        star = " <-- BEST" if rank == 1 else ""
        print(f"  #{rank} {name:<25} R: {mdata['total_r']:+7.1f} | WR: {mdata['win_rate']:5.1f}%{star}")

    print(f"\n{'=' * 80}")
    print("  NOTE: Backtest covers ~60 days of 5-min data.")
    print("  Results may vary. Always test on demo first.")
    print(f"{'=' * 80}\n")


print_btc_verdict(btc_results)
print("\n BTC BACKTEST COMPLETE!")
