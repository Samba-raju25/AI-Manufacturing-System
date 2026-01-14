import pandas as pd

# Load dataset
df = pd.read_csv("data/daily_production.csv")

# Convert date column
df["date"] = pd.to_datetime(df["date"])

print("\n--- RAW DATA ---")
print(df)

print("\n--- BASIC INFO ---")
print(df.info())

print("\n--- SUMMARY STATS ---")
print(df.describe())

# Group by date & product (for demand forecasting)
daily_demand = df.groupby(["date", "product"])["units_produced"].sum().reset_index()

print("\n--- DAILY DEMAND ---")
print(daily_demand)

# Machine utilization calculation (assume 8 hours/day)
MAX_HOURS = 8
df["utilization_percent"] = (df["hours_used"] / MAX_HOURS) * 100

print("\n--- MACHINE UTILIZATION ---")
print(df[["date", "machine", "hours_used", "utilization_percent"]])
