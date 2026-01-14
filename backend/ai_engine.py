import pandas as pd
from statsmodels.tsa.arima.model import ARIMA
from datetime import datetime

DATA_PATH = "data/daily_production.csv"

# In-memory scenario store
SCENARIOS = []


def load_data():
    df = pd.read_csv(DATA_PATH, parse_dates=["date"])
    return df


# ---------- Factory & Line Helpers ----------

def get_factories():
    df = load_data()
    return sorted(df["factory"].dropna().unique().tolist())


def get_lines(factory: str):
    df = load_data()
    return sorted(
        df[df["factory"] == factory]["line"]
        .dropna()
        .unique()
        .tolist()
    )


# ---------- Forecasting ----------

def forecast_demand(product_name, days_ahead=7, factory=None, line=None):
    df = load_data()

    if factory:
        df = df[df["factory"] == factory]
    if line:
        df = df[df["line"] == line]

    product_df = df[df["product"] == product_name]

    if product_df.empty:
        return []

    daily = product_df.groupby("date")["units_produced"].sum().reset_index()
    daily = daily.sort_values("date")

    ts = daily.set_index("date")["units_produced"]

    # 🔐 Safety: small dataset fallback
    if len(ts) < 4:
        last_value = ts.iloc[-1]
        future_dates = pd.date_range(
            start=ts.index[-1] + pd.Timedelta(days=1),
            periods=days_ahead
        )
        return [
            {
                "date": str(d.date()),
                "predicted_units": round(float(last_value), 2)
            }
            for d in future_dates
        ]

    # Normal ARIMA path
    model = ARIMA(ts, order=(1, 1, 1))
    fitted = model.fit()
    forecast = fitted.forecast(steps=days_ahead)

    future_dates = pd.date_range(
        start=ts.index[-1] + pd.Timedelta(days=1),
        periods=days_ahead
    )

    result = []
    for d, p in zip(future_dates, forecast):
        result.append({
            "date": str(d.date()),
            "predicted_units": round(float(p), 2)
        })

    return result



# ---------- Utilization ----------

def compute_utilization(factory=None, line=None):
    df = load_data()

    if factory:
        df = df[df["factory"] == factory]
    if line:
        df = df[df["line"] == line]

    df["hours_used"] = pd.to_numeric(df["hours_used"], errors="coerce").fillna(0)
    df["utilization_percent"] = (df["hours_used"] / 8) * 100

    return (
        df.groupby(["machine", "date"])["utilization_percent"]
        .mean()
        .reset_index()
        .to_dict(orient="records")
    )


# ---------- Alerts ----------

def generate_alerts(factory=None, line=None):
    util = compute_utilization(factory, line)
    alerts = []

    for u in util:
        if u["utilization_percent"] > 85:
            alerts.append({
                "type": "OVERLOAD",
                "message": f"{u['machine']} is overloaded",
                "utilization": round(u["utilization_percent"], 1)
            })
        elif u["utilization_percent"] < 40:
            alerts.append({
                "type": "IDLE",
                "message": f"{u['machine']} is underutilized",
                "utilization": round(u["utilization_percent"], 1)
            })

    return alerts


# ---------- AI Insights ----------

def generate_insights(factory=None, line=None):
    df = load_data()

    if factory:
        df = df[df["factory"] == factory]
    if line:
        df = df[df["line"] == line]

    df["hours_used"] = pd.to_numeric(df["hours_used"], errors="coerce").fillna(0)
    df["utilization_percent"] = (df["hours_used"] / 8) * 100

    insights = []

    machine_stats = df.groupby("machine")["utilization_percent"].mean()

    for machine, util in machine_stats.items():
        if util < 60:
            insights.append({
                "type": "OPTIMIZE",
                "message": f"Machine {machine} is underutilized ({util:.1f}%). Consider shifting workload here."
            })
        elif util > 85:
            insights.append({
                "type": "SCALE",
                "message": f"Machine {machine} is highly utilized ({util:.1f}%). Consider adding capacity."
            })

    return insights


# ---------- What-If Simulation ----------

def simulate_scenario(add_machines: int = 0, util_cap: float = 80, factory=None, line=None):
    df = load_data()

    if factory:
        df = df[df["factory"] == factory]
    if line:
        df = df[df["line"] == line]

    df["hours_used"] = pd.to_numeric(df["hours_used"], errors="coerce").fillna(0)
    df["utilization_percent"] = (df["hours_used"] / 8) * 100

    machines = df["machine"].dropna().unique()
    base_capacity = len(machines) * 8

    added_capacity = max(add_machines, 0) * 8
    total_capacity = base_capacity + added_capacity

    effective_capacity = total_capacity * (float(util_cap) / 100)

    demand = df.groupby("date")["units_produced"].sum().mean()
    demand = float(demand) if pd.notna(demand) else 0

    can_meet = effective_capacity >= demand

    return {
        "base_capacity_hours": base_capacity,
        "added_machines": add_machines,
        "total_capacity_hours": total_capacity,
        "utilization_cap": util_cap,
        "effective_capacity_hours": round(effective_capacity, 2),
        "avg_daily_demand_units": round(demand, 2),
        "can_meet_demand": can_meet,
        "message": (
            "Capacity is sufficient to meet demand."
            if can_meet
            else "Capacity is NOT sufficient. Consider adding machines or extending shifts."
        ),
    }


# ---------- Scenario Store ----------

def save_scenario(name: str, add_machines: int, util_cap: float):
    result = simulate_scenario(add_machines, util_cap)

    scenario = {
        "id": len(SCENARIOS) + 1,
        "name": name,
        "add_machines": add_machines,
        "util_cap": util_cap,
        "result": result,
    }

    SCENARIOS.append(scenario)
    return scenario


def list_scenarios():
    return SCENARIOS


def clear_scenarios():
    global SCENARIOS
    SCENARIOS = []
    return {"message": "All scenarios cleared"}


# ---------- Bottleneck Detection ----------

def detect_bottlenecks(factory=None, line=None):
    df = load_data()

    if factory:
        df = df[df["factory"] == factory]
    if line:
        df = df[df["line"] == line]

    df["hours_used"] = pd.to_numeric(df["hours_used"], errors="coerce").fillna(0)
    df["utilization_percent"] = (df["hours_used"] / 8) * 100

    machine_stats = (
        df.groupby("machine")
        .agg(
            avg_utilization=("utilization_percent", "mean"),
        )
        .reset_index()
    )

    if machine_stats.empty:
        return None

    machine_stats["avg_utilization"] = machine_stats["avg_utilization"].round(2)
    machine_stats["spare_capacity"] = (100 - machine_stats["avg_utilization"]).round(2)

    bottleneck = machine_stats.sort_values(
        by="avg_utilization", ascending=False
    ).iloc[0]

    return {
        "bottleneck_machine": bottleneck["machine"],
        "avg_utilization": float(bottleneck["avg_utilization"]),
        "spare_capacity": float(bottleneck["spare_capacity"]),
        "message": (
            f"Machine {bottleneck['machine']} is the bottleneck with "
            f"{bottleneck['avg_utilization']}% average utilization. "
            f"It limits overall throughput."
        ),
        "all_machines": machine_stats.to_dict(orient="records"),
    }

def generate_report(factory=None, line=None, product=None, days=5):
    forecast = forecast_demand(product, days, factory, line)
    utilization = compute_utilization(factory, line)
    alerts = generate_alerts(factory, line)
    insights = generate_insights(factory, line)
    bottleneck = detect_bottlenecks(factory, line)
    simulation_base = simulate_scenario(0, 80, factory, line)

    avg_util = 0
    if utilization:
        avg_util = round(
            sum(u["utilization_percent"] for u in utilization) / len(utilization), 2
        )

    total_forecast = round(
        sum(f["predicted_units"] for f in forecast), 2
    ) if forecast else 0

    health = "Healthy" if not alerts else "Attention"

    return {
        "generated_at": datetime.now().isoformat(),
        "context": {
            "factory": factory,
            "line": line,
            "product": product,
            "days": days,
        },
        "summary": {
            "avg_utilization": avg_util,
            "total_forecast_units": total_forecast,
            "health": health,
            "bottleneck_machine": bottleneck["bottleneck_machine"] if bottleneck else None,
            "can_meet_demand": simulation_base["can_meet_demand"],
        },
        "forecast": forecast,
        "utilization": utilization,
        "alerts": alerts,
        "insights": insights,
        "bottleneck": bottleneck,
    }
