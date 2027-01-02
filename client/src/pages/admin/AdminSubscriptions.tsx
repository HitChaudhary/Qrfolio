import { CalendarClock, CreditCard, Loader2, Pencil, Plus, Search, Store, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  EmptyRow,
  PageHeader,
  Pagination,
  TableCard,
  td,
  th,
} from "../../components/admin/AdminUI";
import { PageError, PageLoading } from "../../components/PageState";
import { useToast } from "../../components/Toast";
import { useAdminQuery, useDebounced } from "../../hooks/useAdmin";
import { api, getErrorMessage } from "../../lib/api";
import {
  SUBSCRIPTION_PLAN_OPTIONS,
  calculateExpiryDateString,
  formatCalendarDate,
  previewSubscriptionStatus,
  statusDotClass,
  statusPillClass,
  todayCalendarString,
} from "../../lib/subscription";
import type { AdminSubscriptionCustomerRow, Paginated, PlanType } from "../../lib/types";
import { brandBtn, inputClass, primaryBtn, secondaryBtn } from "../../lib/ui";

export default function AdminSubscriptions() {
  const toast = useToast();
  const [searchInput, setSearchInput] = useState("");
  const search = useDebounced(searchInput, 300);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState<AdminSubscriptionCustomerRow | null>(null);
  const [planType, setPlanType] = useState<PlanType>("monthly");
  const [startDate, setStartDate] = useState<string>(todayCalendarString());
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  const { data, loading, error, reload } = useAdminQuery<Paginated<AdminSubscriptionCustomerRow>>(
    "/subscriptions",
    { search, status: statusFilter, page }
  );

  function openEditor(row: AdminSubscriptionCustomerRow) {
    setSelected(row);
    setFormError("");
    if (row.subscription) {
      setPlanType(row.subscription.planType);
      setStartDate(row.subscription.startDate.slice(0, 10));
    } else {
      setPlanType("monthly");
      setStartDate(todayCalendarString());
    }
  }

  function closeEditor() {
    if (saving) return;
    setSelected(null);
    setFormError("");
  }

  const calculatedExpiry = calculateExpiryDateString(startDate, planType);
  const previewMetrics = calculatedExpiry ? previewSubscriptionStatus(startDate, calculatedExpiry) : null;
  const isUpdating = Boolean(selected?.subscription);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setFormError("");

    if (!startDate) {
      setFormError("Please select a subscription start date.");
      return;
    }

    setSaving(true);
    try {
      if (selected.subscription) {
        await api.put(`/admin/subscriptions/${selected.customer.id}`, {
          planType,
          startDate,
        });
        toast.show(`Subscription updated for ${selected.customer.name}`);
      } else {
        await api.post("/admin/subscriptions", {
          userId: selected.customer.id,
          planType,
          startDate,
        });
        toast.show(`Subscription assigned to ${selected.customer.name}`);
      }
      setSelected(null);
      reload();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Subscription Management"
        subtitle="Allocate and update customer subscription plans with automatic calendar expiry and dynamic status."
      />

      {/* Search & Status Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by customer name, email, or business name"
            aria-label="Search customers by name or business name"
            className={`${inputClass} !pl-10 text-xs sm:text-sm`}
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by subscription status"
          className={`${inputClass} sm:!w-48 text-xs`}
        >
          <option value="">All customers</option>
          <option value="active">Active</option>
          <option value="upcoming">Upcoming</option>
          <option value="expired">Expired</option>
          <option value="unassigned">Unassigned</option>
        </select>
      </div>

      {error && <PageError message={error} onRetry={reload} />}
      {!error && !data && <PageLoading />}

      {data && (
        <>
          <TableCard dim={loading}>
            <table className="w-full min-w-[760px]">
              <thead>
                <tr>
                  <th className={th}>Customer</th>
                  <th className={th}>Business</th>
                  <th className={th}>Plan</th>
                  <th className={`${th} hidden md:table-cell`}>Start Date</th>
                  <th className={`${th} hidden md:table-cell`}>Expiry Date</th>
                  <th className={th}>Status</th>
                  <th className={`${th} hidden sm:table-cell`}>Remaining</th>
                  <th className={`${th} text-right`}>Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.length === 0 && (
                  <EmptyRow colSpan={8} text="No registered customers match your search." />
                )}
                {data.items.map((row) => {
                  const { customer, business, subscription } = row;
                  const isSelected = selected?.customer.id === customer.id;

                  return (
                    <tr
                      key={customer.id}
                      className={`transition-colors ${
                        isSelected ? "bg-[#d4f04d]/10" : "hover:bg-slate-50/80"
                      }`}
                    >
                      <td className={td}>
                        <div className="min-w-0">
                          <Link
                            to={`/admin/users/${customer.id}`}
                            className="font-bold text-slate-950 hover:underline block truncate max-w-[12rem]"
                          >
                            {customer.name}
                          </Link>
                          <p className="truncate text-[11px] font-mono text-slate-400 max-w-[12rem]">
                            {customer.email}
                          </p>
                        </div>
                      </td>

                      <td className={td}>
                        {business ? (
                          <Link
                            to={`/admin/businesses/${business.id}`}
                            className="inline-flex items-center gap-1.5 font-bold text-slate-800 hover:text-slate-950 hover:underline"
                          >
                            <Store size={13} className="text-slate-400 shrink-0" />
                            <span className="truncate max-w-[11rem]">{business.businessName}</span>
                          </Link>
                        ) : (
                          <span className="text-xs text-slate-400 italic">No business profile</span>
                        )}
                      </td>

                      <td className={td}>
                        {subscription ? (
                          <div>
                            <span className="font-bold text-slate-950">{subscription.planName}</span>
                            <span className="block text-[10px] text-slate-400">
                              {subscription.durationLabel}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>

                      <td className={`${td} hidden md:table-cell whitespace-nowrap text-slate-600`}>
                        {subscription ? formatCalendarDate(subscription.startDate) : "—"}
                      </td>

                      <td className={`${td} hidden md:table-cell whitespace-nowrap text-slate-600`}>
                        {subscription ? formatCalendarDate(subscription.expiryDate) : "—"}
                      </td>

                      <td className={td}>
                        {subscription ? (
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusPillClass(
                              subscription.status
                            )}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${statusDotClass(
                                subscription.status
                              )}`}
                            />
                            {subscription.status}
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-500">
                            Unassigned
                          </span>
                        )}
                      </td>

                      <td className={`${td} hidden sm:table-cell whitespace-nowrap font-mono text-slate-600`}>
                        {subscription
                          ? `${subscription.remainingDays} ${
                              subscription.remainingDays === 1 ? "day" : "days"
                            }`
                          : "—"}
                      </td>

                      <td className={`${td} text-right`}>
                        <button
                          type="button"
                          onClick={() => openEditor(row)}
                          className={
                            subscription
                              ? `${secondaryBtn} !px-3.5 !py-1.5 !text-[11px]`
                              : `${brandBtn} !px-3.5 !py-1.5 !text-[11px]`
                          }
                        >
                          {subscription ? (
                            <>
                              <Pencil size={12} /> Update
                            </>
                          ) : (
                            <>
                              <Plus size={12} /> Assign Plan
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </TableCard>

          <Pagination
            page={data.page}
            pages={data.pages}
            total={data.total}
            onPage={setPage}
          />
        </>
      )}

      {/* Assign / Update Subscription Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sub-modal-title"
        >
          <div
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={closeEditor}
          />
          <form
            onSubmit={handleSave}
            className="relative w-full max-w-lg rounded-3xl bg-white p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-5"
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">
                  <CreditCard size={12} className="text-slate-950" />
                  <span>{isUpdating ? "Update Subscription" : "Assign Subscription"}</span>
                </div>
                <h2 id="sub-modal-title" className="font-display text-lg sm:text-xl font-black text-slate-950 mt-0.5">
                  {selected.customer.name}
                </h2>
                <p className="text-xs text-slate-500">
                  {selected.business
                    ? `${selected.business.businessName} · ${selected.customer.email}`
                    : selected.customer.email}
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditor}
                aria-label="Close modal"
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-950 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Plan Selection */}
            <div>
              <label className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                Select Plan
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {SUBSCRIPTION_PLAN_OPTIONS.map((opt) => {
                  const active = planType === opt.type;
                  return (
                    <button
                      key={opt.type}
                      type="button"
                      onClick={() => setPlanType(opt.type)}
                      className={`rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                        active
                          ? "border-slate-950 bg-slate-950 text-white shadow-sm"
                          : "border-slate-200 bg-slate-50/60 text-slate-800 hover:border-slate-300 hover:bg-white"
                      }`}
                    >
                      <span className="block font-display text-sm font-black">{opt.label}</span>
                      <span
                        className={`block text-[11px] font-semibold mt-0.5 ${
                          active ? "text-[#d4f04d]" : "text-slate-500"
                        }`}
                      >
                        {opt.durationLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Start Date & Auto-Calculated Expiry */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="sub-start-date"
                  className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600"
                >
                  Start Date
                </label>
                <input
                  id="sub-start-date"
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className={`${inputClass} text-xs font-semibold`}
                />
              </div>

              <div>
                <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Calculated Expiry Date
                </span>
                <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-900 min-h-[42px]">
                  <CalendarClock size={14} className="text-slate-400 shrink-0" />
                  <span>{calculatedExpiry ? formatCalendarDate(calculatedExpiry) : "—"}</span>
                </div>
              </div>
            </div>

            {/* Dynamic Status Preview */}
            {previewMetrics && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-600">Calculated Status:</span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusPillClass(
                      previewMetrics.status
                    )}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${statusDotClass(previewMetrics.status)}`} />
                    {previewMetrics.status}
                  </span>
                </div>
                <span className="font-mono font-bold text-slate-700">
                  {previewMetrics.remainingDays}{" "}
                  {previewMetrics.remainingDays === 1 ? "day" : "days"} remaining
                </span>
              </div>
            )}

            {formError && (
              <p
                role="alert"
                className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700"
              >
                {formError}
              </p>
            )}

            <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={closeEditor}
                disabled={saving}
                className={secondaryBtn}
              >
                Cancel
              </button>
              <button type="submit" disabled={saving} className={primaryBtn}>
                {saving && <Loader2 size={14} className="animate-spin mr-1" />}
                {isUpdating ? "Update Subscription" : "Save Subscription"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
