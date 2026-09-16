import React, { useEffect, useState } from "react";
import axios from "axios";
import { Pause, Play, Plus, Repeat, Trash2 } from "lucide-react";
import { EXPENSE_CATEGORY_ICONS, CATEGORY_ICONS_Inc } from "../assets/color";

const API_BASE = "http://localhost:4000/api/v1";

const getAuthHeader = () => {
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const EXPENSE_CATEGORIES = Object.keys(EXPENSE_CATEGORY_ICONS);
const INCOME_CATEGORIES = Object.keys(CATEGORY_ICONS_Inc);

const FREQUENCIES = ["daily", "weekly", "monthly", "yearly"];

const emptyForm = {
  type: "expense",
  description: "",
  amount: "",
  category: EXPENSE_CATEGORIES[0],
  frequency: "monthly",
  startDate: new Date().toISOString().slice(0, 10),
  endDate: "",
};

const Recurring = () => {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const fetchRules = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(`${API_BASE}/recurring/get`, {
        headers: getAuthHeader(),
      });
      setRules(res.data?.data || []);
    } catch (err) {
      console.error(err);
      setError("Could not load recurring transactions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRules();
  }, []);

  const categoryOptions = form.type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (type) => {
    setForm((f) => ({
      ...f,
      type,
      category: type === "income" ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.description || !form.amount || Number(form.amount) <= 0) return;

    setSubmitting(true);
    try {
      await axios.post(
        `${API_BASE}/recurring/add`,
        {
          ...form,
          amount: Number(form.amount),
          endDate: form.endDate || undefined,
        },
        { headers: getAuthHeader() }
      );
      setForm(emptyForm);
      await fetchRules();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Could not save recurring transaction.");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleActive = async (rule) => {
    setRules((prev) =>
      prev.map((r) => (r._id === rule._id ? { ...r, isActive: !r.isActive } : r))
    );
    try {
      await axios.put(
        `${API_BASE}/recurring/update/${rule._id}`,
        { isActive: !rule.isActive },
        { headers: getAuthHeader() }
      );
    } catch (err) {
      console.error(err);
      fetchRules();
    }
  };

  const handleDelete = async (id) => {
    setRules((prev) => prev.filter((r) => r._id !== id));
    try {
      await axios.delete(`${API_BASE}/recurring/delete/${id}`, {
        headers: getAuthHeader(),
      });
    } catch (err) {
      console.error(err);
      fetchRules();
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6">
      <div className="flex items-center gap-2 mb-6">
        <Repeat className="w-6 h-6 text-teal-600" />
        <h1 className="text-xl font-bold text-gray-800">Recurring Transactions</h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-5 mb-6 space-y-3"
      >
        <div className="flex gap-2">
          {["expense", "income"].map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => handleTypeChange(t)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize transition ${
                form.type === t
                  ? t === "income"
                    ? "bg-teal-600 text-white"
                    : "bg-orange-500 text-white"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Description</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="e.g. Rent, Netflix, Salary"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Amount</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              placeholder="e.g. 1200"
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Repeats</label>
            <select
              value={form.frequency}
              onChange={(e) => setForm({ ...form, frequency: e.target.value })}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {FREQUENCIES.map((f) => (
                <option key={f} value={f} className="capitalize">
                  {f}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">Start date</label>
            <input
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              End date <span className="text-gray-400">(optional)</span>
            </label>
            <input
              type="date"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full sm:w-auto flex items-center justify-center gap-1.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
        >
          <Plus className="w-4 h-4" />
          {submitting ? "Saving..." : "Add Recurring Transaction"}
        </button>
      </form>

      {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

      {loading ? (
        <p className="text-sm text-gray-500">Loading...</p>
      ) : rules.length === 0 ? (
        <p className="text-sm text-gray-500">
          No recurring transactions yet. Add rent, a subscription, or your salary above.
        </p>
      ) : (
        <div className="space-y-3">
          {rules.map((r) => (
            <div
              key={r._id}
              className={`bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-center justify-between ${
                !r.isActive ? "opacity-60" : ""
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-gray-800">{r.description}</span>
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${
                      r.type === "income"
                        ? "bg-teal-100 text-teal-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {r.type}
                  </span>
                  <span className="text-xs text-gray-400 capitalize">{r.frequency}</span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  ${Number(r.amount).toFixed(2)} · {r.category} · next:{" "}
                  {new Date(r.nextDueDate).toLocaleDateString()}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleActive(r)}
                  className="text-gray-400 hover:text-teal-600 transition"
                  title={r.isActive ? "Pause" : "Resume"}
                >
                  {r.isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => handleDelete(r._id)}
                  className="text-gray-400 hover:text-red-500 transition"
                  title="Delete"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Recurring;