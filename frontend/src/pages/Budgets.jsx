import React, { useEffect, useState } from "react";
import axios from "axios";
import { AlertTriangle, Plus, Trash2, Wallet } from "lucide-react";
import { EXPENSE_CATEGORY_ICONS } from "../assets/color";

const API_BASE = "http://localhost:4000/api/v1";

const getAuthHeader = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const CATEGORY_OPTIONS = Object.keys(EXPENSE_CATEGORY_ICONS);

const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState(CATEGORY_OPTIONS[0]);
  const [limit, setLimit] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchBudgets = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${API_BASE}/budget/get`, {
        headers: getAuthHeader(),
      });
      setBudgets(res.data?.data || []);
    } catch (err) {
      console.error(err);
      setError("Could not load budgets. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgets();
  }, []);

  const handleSetBudget = async (e) => {
    e.preventDefault();
    if (!category || !limit || Number(limit) <= 0) return;

    setSubmitting(true);
    try {
      await axios.post(
        `${API_BASE}/budget/set`,
        { category, limit: Number(limit) },
        { headers: getAuthHeader() }
      );
      setLimit("");
      await fetchBudgets();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Could not save budget.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      setBudgets((prev) => prev.filter((b) => b._id !== id));
      await axios.delete(`${API_BASE}/budget/delete/${id}`, {
        headers: getAuthHeader(),
      });
    } catch (err) {
      console.error(err);
      fetchBudgets(); // re-sync if the delete failed
    }
  };

  const barColor = (b) => {
    if (b.isOverBudget) return "bg-red-500";
    if (b.isNearLimit) return "bg-amber-500";
    return "bg-teal-500";
  };

  const overBudgetCount = budgets.filter((b) => b.isOverBudget).length;

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6">
      <div className="flex items-center gap-2 mb-6">
        <Wallet className="w-6 h-6 text-teal-600" />
        <h1 className="text-xl font-bold text-gray-800">Monthly Budgets</h1>
      </div>

      {overBudgetCount > 0 && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <p className="text-sm text-red-700">
            You're over budget in {overBudgetCount}{" "}
            {overBudgetCount === 1 ? "category" : "categories"} this month.
          </p>
        </div>
      )}

      {/* Set / update a budget */}
      <form
        onSubmit={handleSetBudget}
        className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-5 mb-6 flex flex-col sm:flex-row gap-3 sm:items-end"
      >
        <div className="flex-1">
          <label className="block text-xs font-medium text-gray-500 mb-1">
            Category
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            {CATEGORY_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex-1">
          <label className="block text-xs font-medium text-gray-500 mb-1">
            Monthly limit
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={limit}
            onChange={(e) => setLimit(e.target.value)}
            placeholder="e.g. 300"
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex items-center justify-center gap-1.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
        >
          <Plus className="w-4 h-4" />
          {submitting ? "Saving..." : "Set Budget"}
        </button>
      </form>

      {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

      {/* Budget list */}
      {loading ? (
        <p className="text-sm text-gray-500">Loading budgets...</p>
      ) : budgets.length === 0 ? (
        <p className="text-sm text-gray-500">
          No budgets set yet. Add one above to start tracking spend against a limit.
        </p>
      ) : (
        <div className="space-y-3">
          {budgets.map((b) => (
            <div
              key={b._id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 p-4"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  {EXPENSE_CATEGORY_ICONS[b.category] || (
                    <Wallet className="w-5 h-5 text-gray-400" />
                  )}
                  <span className="font-medium text-gray-800">{b.category}</span>
                  {b.isOverBudget && (
                    <span className="text-xs font-semibold text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
                      Over budget
                    </span>
                  )}
                  {!b.isOverBudget && b.isNearLimit && (
                    <span className="text-xs font-semibold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">
                      Near limit
                    </span>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(b._id)}
                  className="text-gray-400 hover:text-red-500 transition"
                  aria-label={`Delete ${b.category} budget`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden mb-2">
                <div
                  className={`h-full rounded-full transition-all ${barColor(b)}`}
                  style={{ width: `${Math.min(b.percentUsed, 100)}%` }}
                />
              </div>

              <div className="flex justify-between text-xs text-gray-500">
                <span>
                  ${b.spent.toFixed(2)} spent of ${b.limit.toFixed(2)}
                </span>
                <span>
                  {b.isOverBudget
                    ? `$${Math.abs(b.remaining).toFixed(2)} over`
                    : `$${b.remaining.toFixed(2)} left`}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Budgets;