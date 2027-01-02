import { CalendarCheck, CalendarClock, Clock, CreditCard, Lock, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { PageError, PageLoading } from "../components/PageState";
import { api, getErrorMessage } from "../lib/api";
import { formatCalendarDate, statusDotClass, statusPillClass } from "../lib/subscription";
import type { SubscriptionInfo } from "../lib/types";
import { cardClass } from "../lib/ui";

export default function Subscription() {
  const [subscription, setSubscription] = useState<SubscriptionInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    api
      .get<{ data: { subscription: SubscriptionInfo | null } }>("/subscription/me")
      .then((res) => {
        if (!cancelled) setSubscription(res.data.data.subscription);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  if (loading) return <PageLoading />;
  if (error) return <PageError message={error} onRetry={() => setReloadTick((t) => t + 1)} />;

  return (
    <div className="space-y-6 sm:space-y-8 max-w-4xl">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-slate-950">
            My Subscription
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            View your current QRfolio plan allocation, validity period, and status.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[11px] font-bold text-slate-600 shadow-2xs">
          <Lock size={12} className="text-slate-400" />
          Read-only View
        </span>
      </div>

      {!subscription ? (
        <div className={`${cardClass} text-center py-12 sm:py-16`}>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-950 text-[#d4f04d] mb-5 shadow-md">
            <CreditCard size={26} />
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-black text-slate-950">
            No subscription plan assigned yet.
          </h2>
          <p className="mx-auto mt-2 max-w-md text-xs sm:text-sm text-slate-500 leading-relaxed">
            Your subscription plan is managed and allocated by the QRfolio administrator. Once assigned, your plan duration, dates, and remaining validity will appear here.
          </p>
        </div>
      ) : (
        <div className="rounded-3xl border border-slate-200/90 bg-white shadow-xs overflow-hidden">
          {/* Top Highlight Banner */}
          <div className="bg-slate-950 px-6 py-6 sm:px-8 sm:py-7 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.18em] text-[#d4f04d]">
                <CreditCard size={13} />
                <span>Assigned Plan</span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-white">
                  {subscription.planName}
                </h2>
                <span className="rounded-full bg-white/10 border border-white/15 px-3 py-0.5 text-xs font-bold text-slate-200">
                  {subscription.durationLabel}
                </span>
              </div>
            </div>

            <span
              className={`inline-flex items-center gap-2 self-start sm:self-center rounded-full px-3.5 py-1.5 text-xs font-bold ${statusPillClass(
                subscription.status
              )}`}
            >
              <span className={`h-2 w-2 rounded-full ${statusDotClass(subscription.status)}`} />
              {subscription.status}
            </span>
          </div>

          {/* Subscription Details Grid */}
          <div className="p-6 sm:p-8 space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <CalendarCheck size={14} className="text-emerald-600" />
                  <span>Start Date</span>
                </div>
                <p className="mt-2 font-display text-lg font-black text-slate-950">
                  {formatCalendarDate(subscription.startDate)}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <CalendarClock size={14} className="text-slate-600" />
                  <span>Expiry Date</span>
                </div>
                <p className="mt-2 font-display text-lg font-black text-slate-950">
                  {formatCalendarDate(subscription.expiryDate)}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <Clock size={14} className="text-slate-600" />
                  <span>Remaining Days</span>
                </div>
                <p className="mt-2 font-display text-lg font-black text-slate-950">
                  {subscription.status === "Expired"
                    ? "0 days"
                    : `${subscription.remainingDays} ${subscription.remainingDays === 1 ? "day" : "days"}`}
                </p>
                {subscription.status === "Upcoming" && subscription.daysUntilStart > 0 && (
                  <p className="mt-0.5 text-[11px] font-semibold text-amber-700">
                    Starts in {subscription.daysUntilStart}{" "}
                    {subscription.daysUntilStart === 1 ? "day" : "days"}
                  </p>
                )}
              </div>
            </div>

            {/* Read-only footer note */}
            <div className="flex items-start sm:items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <ShieldCheck size={15} className="text-emerald-600 shrink-0" />
                <span>
                  Subscription allocations and plan updates are managed directly by the QRfolio admin team.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
