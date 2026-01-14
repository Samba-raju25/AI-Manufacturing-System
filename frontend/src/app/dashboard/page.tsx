"use client";

import { useEffect, useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";


export default function Dashboard() {
  const [factory, setFactory] = useState<string | null>(null);
  const [line, setLine] = useState<string | null>(null);
  const [factories, setFactories] = useState<string[]>([]);
  const [lines, setLines] = useState<string[]>([]);

  const [product, setProduct] = useState("GearBox");
  const [forecast, setForecast] = useState<any[]>([]);
  const [utilization, setUtilization] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [insights, setInsights] = useState<any[]>([]);
  const [bottleneck, setBottleneck] = useState<any>(null);

  const [addMachines, setAddMachines] = useState(0);
  const [utilCap, setUtilCap] = useState(80);
  const [simulation, setSimulation] = useState<any>(null);

  const [scenarioName, setScenarioName] = useState("");
  const [scenarios, setScenarios] = useState<any[]>([]);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/factories")
      .then((r) => r.json())
      .then((data) => {
        setFactories(data);
        if (data.length > 0) setFactory(data[0]);
      });
  }, []);

  useEffect(() => {
    if (!factory) return;
    fetch(`http://127.0.0.1:8000/lines?factory=${factory}`)
      .then((r) => r.json())
      .then((data) => {
        setLines(data);
        setLine(data.length > 0 ? data[0] : null);
      });
  }, [factory]);

  useEffect(() => {
    if (!factory || !line) return;
    const ctx = `factory=${factory}&line=${line}`;

    fetch(`http://127.0.0.1:8000/forecast/${product}?days=5&${ctx}`)
      .then((r) => r.json())
      .then((d) => setForecast(d.forecast));

    fetch(`http://127.0.0.1:8000/utilization?${ctx}`)
      .then((r) => r.json())
      .then(setUtilization);

    fetch(`http://127.0.0.1:8000/alerts?${ctx}`)
      .then((r) => r.json())
      .then(setAlerts);

    fetch(`http://127.0.0.1:8000/insights?${ctx}`)
      .then((r) => r.json())
      .then(setInsights);

    fetch(`http://127.0.0.1:8000/bottleneck?${ctx}`)
      .then((r) => r.json())
      .then(setBottleneck);

    fetch("http://127.0.0.1:8000/scenarios")
      .then((r) => r.json())
      .then(setScenarios);
  }, [factory, line, product]);

  useEffect(() => {
    if (!factory || !line) return;
    const ctx = `factory=${factory}&line=${line}`;
    fetch(
      `http://127.0.0.1:8000/simulate?add_machines=${addMachines}&util_cap=${utilCap}&${ctx}`
    )
      .then((r) => r.json())
      .then(setSimulation);
  }, [addMachines, utilCap, factory, line]);

  const saveScenario = () => {
    if (!scenarioName.trim() || !factory || !line) return;
    fetch(
      `http://127.0.0.1:8000/scenarios/save?name=${encodeURIComponent(
        scenarioName
      )}&add_machines=${addMachines}&util_cap=${utilCap}&factory=${factory}&line=${line}`
    )
      .then((r) => r.json())
      .then((s) => {
        setScenarios((p) => [...p, s]);
        setScenarioName("");
      });
  };

  const avgUtil = useMemo(() => {
    if (!utilization.length) return 0;
    return (
      utilization.reduce((a, b) => a + b.utilization_percent, 0) /
      utilization.length
    ).toFixed(1);
  }, [utilization]);

  const totalForecast = useMemo(() => {
    return forecast.reduce((a, b) => a + b.predicted_units, 0).toFixed(0);
  }, [forecast]);

  const healthScore = alerts.length === 0 ? "Healthy" : "Attention";

  return (
    <div className="min-h-screen bg-gray-100 p-8 text-gray-900">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold">ProdFlow AI</h1>
          <p className="text-sm text-gray-600">
            {factory} / {line}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          <select
            value={factory ?? ""}
            onChange={(e) => setFactory(e.target.value)}
            className="border-2 rounded-xl px-3 py-2 font-semibold bg-white"
          >
            {factories.map((f) => (
              <option key={f}>{f}</option>
            ))}
          </select>

          <select
            value={line ?? ""}
            onChange={(e) => setLine(e.target.value)}
            className="border-2 rounded-xl px-3 py-2 font-semibold bg-white"
          >
            {lines.map((l) => (
              <option key={l}>{l}</option>
            ))}
          </select>

          <select
            value={product}
            onChange={(e) => setProduct(e.target.value)}
            className="border-2 rounded-xl px-3 py-2 font-semibold bg-white"
          >
            <option value="GearBox">GearBox</option>
            <option value="Axle">Axle</option>
          </select>

          <button
            onClick={() => {
              if (!factory || !line || !product) return;
              const url = `http://127.0.0.1:8000/report/excel?factory=${factory}&line=${line}&product=${product}`;
              window.open(url, "_blank");
            }}
            className="ml-2 bg-emerald-400 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl font-bold shadow"
          >
            Export Excel
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-4 rounded-xl border-2">
          <div className="text-sm text-gray-600">Avg Utilization</div>
          <div className="text-2xl font-bold text-blue-700">
            {avgUtil}%
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border-2">
          <div className="text-sm text-gray-600">Total Forecast (5 days)</div>
          <div className="text-2xl font-bold text-emerald-700">
            {totalForecast}
          </div>
        </div>
        <div className="bg-white p-4 rounded-xl border-2">
          <div className="text-sm text-gray-600">Factory Health</div>
          <div
            className={`text-2xl font-bold ${healthScore === "Healthy" ? "text-green-700" : "text-red-700"
              }`}
          >
            {healthScore}
          </div>
        </div>
      </div>

      {/* What-If Simulation */}
      <div className="bg-blue-50 p-5 rounded-2xl border-2 border-black-100 mb-8">
        <h2 className="text-xl font-extrabold mb-4 text-dark-300">
          What-If Simulation
        </h2>

        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block font-semibold">
              Add Machines: {addMachines}
            </label>
            <input
              type="range"
              min="0"
              max="5"
              value={addMachines}
              onChange={(e) => setAddMachines(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div>
            <label className="block font-semibold">
              Utilization Cap: {utilCap}%
            </label>
            <input
              type="range"
              min="50"
              max="100"
              value={utilCap}
              onChange={(e) => setUtilCap(Number(e.target.value))}
              className="w-full"
            />
          </div>
        </div>

        {simulation && (
          <div className="mt-4 p-4 bg-white rounded-xl border-2">
            <p className="font-semibold">{simulation.message}</p>
            <div className="text-sm text-gray-700 mt-2">
              Effective Capacity: {simulation.effective_capacity_hours} hrs/day |
              Avg Demand: {simulation.avg_daily_demand_units} units/day
            </div>
          </div>
        )}

        <div className="mt-4 flex gap-2">
          <input
            value={scenarioName}
            onChange={(e) => setScenarioName(e.target.value)}
            placeholder="Scenario name"
            className="flex-1 border-2 rounded-lg px-3 py-2"
          />
          <button
            onClick={saveScenario}
            className="bg-blue-400 text-white px-4 py-2 rounded-lg font-bold"
          >
            Save
          </button>
        </div>
      </div>

      {/* Scenario Comparison */}
      <div className="bg-white p-5 rounded-2xl border-2 mb-8">
        <h2 className="text-xl font-extrabold mb-4">Scenarios</h2>
        {scenarios.length === 0 ? (
          <p className="text-gray-600">No scenarios saved yet.</p>
        ) : (
          <div className="grid md:grid-cols-3 gap-4">
            {scenarios.map((s) => (
              <div key={s.id} className="p-4 border-2 rounded-xl bg-gray-50">
                <div className="font-bold">{s.name}</div>
                <div className="text-sm text-gray-700 mt-1">
                  +Machines: {s.add_machines} | Cap: {s.util_cap}%
                </div>
                <div className="mt-2 text-sm">
                  Capacity: {s.result.effective_capacity_hours} hrs/day
                </div>
                <div
                  className={`mt-1 font-bold ${s.result.can_meet_demand
                    ? "text-green-700"
                    : "text-red-700"
                    }`}
                >
                  {s.result.can_meet_demand
                    ? "Can meet demand"
                    : "Cannot meet demand"}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottleneck Detection */}
      {bottleneck && (
        <div className="bg-blue-50 p-6 rounded-2xl border-2 border-dark-100 mb-8">
          <h2 className="text-xl font-extrabold mb-4 text-dark-300">
            Bottleneck Detection
          </h2>

          <div className="mb-4 p-4 bg-white border-2 border-dark-100 rounded-xl">
            <p className="font-bold">{bottleneck.message}</p>
            <p className="text-sm text-gray-700 mt-1">
              Spare Capacity: {bottleneck.spare_capacity}%
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-blue-50 text-blue-500">
                  <th className="p-2 border">Machine</th>
                  <th className="p-2 border">Avg Utilization (%)</th>
                  <th className="p-2 border">Spare Capacity (%)</th>
                </tr>
              </thead>
              <tbody>
                {bottleneck.all_machines.map((m: any, idx: number) => (
                  <tr
                    key={idx}
                    className={`text-center ${m.machine === bottleneck.bottleneck_machine
                      ? "bg-gray-50 font-bold"
                      : "bg-gray"
                      }`}
                  >
                    <td className="p-2 border">{m.machine}</td>
                    <td className="p-2 border">{m.avg_utilization}</td>
                    <td className="p-2 border">{m.spare_capacity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* AI Suggestions */}
      <div className="bg-indigo-50 p-6 rounded-2xl border-2 border-indigo-200 mb-8">
        <h2 className="text-xl font-extrabold mb-4 text-indigo-400">
          🤖 AI Suggestions
        </h2>
        <ul className="space-y-3">
          {insights.map((i, idx) => (
            <li
              key={idx}
              className="p-4 bg-white border-2 border-indigo-300 rounded-xl font-semibold"
            >
              {i.message}
            </li>
          ))}
        </ul>
      </div>

      {/* Alerts */}
      <div className="bg-white p-5 rounded-2xl border-2 mb-8">
        <h2 className="text-xl font-extrabold mb-4">Alerts</h2>
        {alerts.length === 0 ? (
          <p className="text-green-500 font-semibold">
            No issues detected. Factory healthy.
          </p>
        ) : (
          <ul className="space-y-2">
            {alerts.map((a, i) => (
              <li
                key={i}
                className="p-3 border-l-4 border-red-600 bg-red-50 rounded"
              >
                <strong>{a.type}</strong> – {a.message} ({a.utilization}%)
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Forecast Chart */}
      <div className="bg-white p-5 rounded-2xl border-2 mb-8">
        <h2 className="text-xl font-extrabold mb-4">
          Demand Forecast ({product})
        </h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={forecast}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="predicted_units"
                stroke="#1d4ed8"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Utilization Chart */}
      <div className="bg-white p-5 rounded-2xl border-2">
        <h2 className="text-xl font-extrabold mb-4">
          Machine Utilization
        </h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={utilization}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="machine" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="utilization_percent" fill="#047857" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
