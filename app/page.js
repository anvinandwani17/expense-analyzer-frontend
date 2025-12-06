"use client";
import { useState, useEffect } from "react";

export default function Home() {
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [message, setMessage] = useState("");

  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({
    total_spent: 0,
    category_summary: {},
  });
  const [loading, setLoading] = useState(false);

  // Local backend URL – change to Render URL after deployment
 const BACKEND_URL = "https://expense-analyzer-backend-390x.onrender.com";


  // ---------- API CALLS ----------

  const fetchData = async () => {
    try {
      setLoading(true);

      const [expRes, sumRes] = await Promise.all([
        fetch(`${BACKEND_URL}/get_expenses`),
        fetch(`${BACKEND_URL}/get_summary`),
      ]);

      const expData = await expRes.json();
      const sumData = await sumRes.json();

      setExpenses(expData);
      setSummary(sumData);
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const data = { amount: Number(amount), category, date, note };

    const res = await fetch(`${BACKEND_URL}/add_expense`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await res.json();
    setMessage(result.message);

    setAmount("");
    setCategory("");
    setDate("");
    setNote("");

    // refresh summary + list
    fetchData();
  };

  // ---------- UI ----------

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl bg-white/95 rounded-2xl shadow-2xl border border-slate-200 p-8 space-y-8">
        {/* Heading */}
        <div className="text-center">
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900">
            Expense Analyzer
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Add your daily expenses and get instant insights.
          </p>
        </div>

        {/* Top section: Form + Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Form */}
          <div className="md:col-span-2">
            <h2 className="text-lg font-semibold text-slate-800 mb-3">
              Add New Expense
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Amount */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter amount"
                    required
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Food, Travel, Shopping..."
                    required
                  />
                </div>
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>

              {/* Note */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Note (optional)
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  placeholder="Short note about this expense..."
                  rows={3}
                />
              </div>

              {/* Button */}
              <button
                type="submit"
                className="mt-2 w-full inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-blue-700 hover:shadow-lg transition-all duration-150"
              >
                Add Expense
              </button>
            </form>

            {message && (
              <p className="mt-3 text-sm font-medium text-emerald-600">
                {message}
              </p>
            )}
          </div>

          {/* Summary Card */}
          <div className="bg-slate-900 text-white rounded-xl p-5 shadow-lg flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-semibold mb-2">Summary</h2>
              <p className="text-sm text-slate-300 mb-4">
                Quick view of your total and category-wise spending.
              </p>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-300">Total Spent</span>
                  <span className="text-xl font-bold">
                    ₹{summary.total_spent?.toFixed(2) || "0.00"}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 border-t border-slate-700 pt-3">
              <p className="text-xs text-slate-400 mb-1">By Category</p>
              <div className="space-y-1 max-h-32 overflow-auto pr-1">
                {Object.keys(summary.category_summary || {}).length === 0 && (
                  <p className="text-xs text-slate-500">
                    No expenses yet. Add some to see insights.
                  </p>
                )}
                {Object.entries(summary.category_summary || {}).map(
                  ([cat, val]) => (
                    <div
                      key={cat}
                      className="flex items-center justify-between text-xs"
                    >
                      <span className="text-slate-200">{cat}</span>
                      <span className="font-semibold">₹{val.toFixed(2)}</span>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Recent Expenses Table */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-slate-800">
              Recent Expenses
            </h2>
            {loading && (
              <span className="text-xs text-slate-500">Refreshing…</span>
            )}
          </div>

          {expenses.length === 0 ? (
            <p className="text-sm text-slate-500">
              No expenses added yet. Start by adding one above.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm border border-slate-200 rounded-lg overflow-hidden">
                <thead className="bg-slate-200 text-slate-800">
                  <tr>
                    <th className="px-3 py-2 text-left font-medium text-slate-800">
                      Date
                    </th>
                    <th className="px-3 py-2 text-left font-medium text-slate-800">
                      Category
                    </th>
                    <th className="px-3 py-2 text-right font-medium text-slate-800">
                      Amount (₹)
                    </th>
                    <th className="px-3 py-2 text-left font-medium text-slate-800">
                      Note
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.slice(0, 8).map((exp) => (
                    <tr
                      key={exp.id}
                      className="border-t border-slate-200 hover:bg-slate-50"
                    >
                      <td className="px-3 py-2 text-slate-800">{exp.date}</td>
                      <td className="px-3 py-2 text-slate-800">
                        {exp.category}
                      </td>
                      <td className="px-3 py-2 text-right text-slate-900 font-medium">
                        ₹{exp.amount.toFixed(2)}
                      </td>
                      <td className="px-3 py-2 text-slate-700 text-sm">
                        {exp.note || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
