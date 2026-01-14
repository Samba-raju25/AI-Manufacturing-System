from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from openpyxl import Workbook
import os
from datetime import datetime

from backend.ai_engine import (
    load_data,
    forecast_demand,
    compute_utilization,
    generate_alerts,
    generate_insights,
    simulate_scenario,
    save_scenario,
    list_scenarios,
    clear_scenarios,
    detect_bottlenecks,
    get_factories,
    get_lines,
    generate_report,
)

app = FastAPI(title="AI-Based Manufacturing System")

# 👇 Add this block
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # frontend origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"message": "AI Manufacturing System Running"}

@app.get("/history")
def get_history():
    df = load_data()
    return df.to_dict(orient="records")

@app.get("/forecast/{product}")
def get_forecast(
    product: str,
    days: int = 5,
    factory: str = None,
    line: str = None,
):
    forecast = forecast_demand(product, days, factory, line)
    return {
        "product": product,
        "days": days,
        "factory": factory,
        "line": line,
        "forecast": forecast,
    }


@app.get("/utilization")
def get_utilization():
    return compute_utilization()

@app.get("/alerts")
def get_alerts():
    return generate_alerts()

@app.get("/insights")
def get_insights():
    return generate_insights()

@app.get("/simulate")
def simulate(add_machines: int = 0, util_cap: float = 80):
    return simulate_scenario(add_machines, util_cap)

@app.get("/scenarios/save")
def save(name: str, add_machines: int = 0, util_cap: float = 80):
    return save_scenario(name, add_machines, util_cap)


@app.get("/scenarios")
def get_scenarios():
    return list_scenarios()


@app.delete("/scenarios/clear")
def clear_all():
    return clear_scenarios()

@app.get("/bottleneck")
def get_bottleneck():
    return detect_bottlenecks()

@app.get("/factories")
def factories():
    return get_factories()


@app.get("/lines")
def lines(factory: str):
    return get_lines(factory)

@app.get("/report")
def get_report(
    factory: str = None,
    line: str = None,
    product: str = None,
    days: int = 5,
):
    return generate_report(factory, line, product, days)

