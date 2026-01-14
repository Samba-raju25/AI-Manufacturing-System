import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-linear-to-br from-gray-900 via-gray-700 to-black text-white">
      {/* Hero */}
      <section className="flex flex-col items-center justify-center text-center px-6 py-32">
        <h1 className="text-5xl md:text-6xl font-extrabold mb-6">
          ProdFlow AI
        </h1>
        <p className="text-xl md:text-2xl text-gray-300 max-w-2xl mb-10">
          AI-Powered Manufacturing Intelligence for Demand Forecasting,
          Capacity Planning, and Bottleneck Detection.
        </p>

        <div className="flex gap-4">
          <Link
            href="/dashboard"
            className="bg-emerald-600 hover:bg-emerald-800 text-white px-6 py-3 rounded-xl font-semibold text-lg shadow-lg"
          >
            Open Dashboard
          </Link>
          <a
            href="#features"
            className="border border-gray-500 hover:border-gray-300 text-gray-200 px-6 py-3 rounded-xl font-semibold text-lg"
          >
            Explore Features
          </a>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-8 py-20 bg-gray-800">
        <h2 className="text-3xl font-extrabold text-center mb-12">
          Why ProdFlow AI?
        </h2>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <div className="p-6 bg-gray-900 border border-gray-700 rounded-2xl">
            <h3 className="text-xl font-bold mb-2">Demand Forecasting</h3>
            <p className="text-gray-400">
              Time-series AI models predict future demand with seasonality and
              trends.
            </p>
          </div>

          <div className="p-6 bg-gray-900 border border-gray-700 rounded-2xl">
            <h3 className="text-xl font-bold mb-2">What-If Simulation</h3>
            <p className="text-gray-400">
              Simulate adding machines or changing utilization limits before
              making real-world decisions.
            </p>
          </div>

          <div className="p-6 bg-gray-900 border border-gray-700 rounded-2xl">
            <h3 className="text-xl font-bold mb-2">Bottleneck Detection</h3>
            <p className="text-gray-400">
              Automatically detect the constraint that limits your throughput.
            </p>
          </div>

          <div className="p-6 bg-gray-900 border border-gray-700 rounded-2xl">
            <h3 className="text-xl font-bold mb-2">AI Suggestions</h3>
            <p className="text-gray-400">
              Get actionable recommendations like a virtual operations manager.
            </p>
          </div>

          <div className="p-6 bg-gray-900 border border-gray-700 rounded-2xl">
            <h3 className="text-xl font-bold mb-2">Scenario Planning</h3>
            <p className="text-gray-400">
              Save and compare multiple planning scenarios side-by-side.
            </p>
          </div>

          <div className="p-6 bg-gray-900 border border-gray-700 rounded-2xl">
            <h3 className="text-xl font-bold mb-2">Industry Ready</h3>
            <p className="text-gray-400">
              Designed like real manufacturing intelligence systems used in
              Industry 4.0.
            </p>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="px-6 py-24 text-center">
        <h2 className="text-3xl font-extrabold mb-4">
          Experience Intelligent Manufacturing
        </h2>
        <p className="text-gray-400 mb-8">
          Step into the future of factory planning with ProdFlow AI.
        </p>
        <Link
          href="/dashboard"
          className="bg-indigo-400 hover:bg-indigo-700 text-white px-8 py-4 rounded-xl font-bold text-lg shadow-lg"
        >
          Launch ProdFlow AI
        </Link>
      </section>
    </main>
  );
}
