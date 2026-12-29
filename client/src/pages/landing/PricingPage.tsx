import { Link } from "react-router-dom";
import { ArrowRight, Check, Gift, Infinity as InfinityIcon, QrCode, ShieldCheck } from "lucide-react";

export default function PricingPage() {
  const plans = [
    {
      name: "Monthly Plan",
      badge: "Flexible Monthly",
      price: "₹699",
      period: "per month",
      description:
        "Ideal for shops, cafes, and businesses that want full dynamic QR control with flexible month-to-month billing.",
      highlight: false,
      cta: "Get Monthly Plan",
      ctaTo: "/register?plan=monthly",
      standIncluded: false,
      features: [
        "1 Smart Dynamic QR Code",
        "Unlimited Link Changes (Edit anytime in 10s)",
        "Unlimited Customer Scans",
        "Custom Logo Upload & Center Badging",
        "Industrial Level-H Error Correction (Spill & chai proof)",
        "Print-Ready Vector SVG & 4K PNG Downloads",
        "5-Star Google Review Booster Assistant",
        "Real-Time Zero-PII Scan & Click Analytics",
        "Direct Deep-App Linking (WhatsApp, Instagram, Maps)",
      ],
    },
    {
      name: "1-Year Plan",
      badge: "Best Value • Free Stand",
      price: "₹999",
      period: "for 1 full year",
      description:
        "Complete annual package for Indian shops, restaurants & salons — includes a FREE physical QR stand and unlimited updates.",
      highlight: true,
      cta: "Claim 1-Year Plan + Free Stand ↗",
      ctaTo: "/register?plan=yearly",
      standIncluded: true,
      features: [
        "FREE Physical QR Stand Included (Table / Counter Stand)",
        "1 Smart Dynamic QR Code",
        "Unlimited Link Changes All Year (₹0 reprint cost)",
        "Unlimited Customer Scans",
        "Custom Logo Upload & Center Badging",
        "Industrial Level-H Error Correction (Spill & chai proof)",
        "Print-Ready Vector SVG & 4K PNG Downloads",
        "5-Star Google Review Booster Assistant",
        "Custom Vanity Slug (qrfolio.io/p/yourbrand)",
        "Priority WhatsApp Onboarding Support",
      ],
    },
  ];

  return (
    <div className="py-12 sm:py-20 bg-slate-50 font-sans selection:bg-[#d4f04d] selection:text-slate-950">
      {/* Header */}
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-bold text-slate-800 shadow-2xs">
          <span className="h-2 w-2 rounded-full bg-[#d4f04d] animate-pulse" />
          <span>Simple, Transparent Pricing</span>
        </div>
        <h1 className="mt-4 font-display text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-950 leading-tight">
          Invest Once. Save ₹35,000+ in Annual Reprints.
        </h1>
        <p className="mt-5 text-sm sm:text-base lg:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto">
          Pick the plan that fits your business. Every plan includes your permanent dynamic QR code and{" "}
          <span className="font-bold text-slate-900">unlimited link changes</span> — lock in 1 full year for ₹999 and get a{" "}
          <span className="font-bold text-slate-900">free QR stand</span>.
        </p>

        {/* Key Highlights Strip */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-xs font-bold text-slate-700">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 shadow-2xs">
            <QrCode size={14} className="text-emerald-600" />
            <span>1 Dynamic QR Code</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 shadow-2xs">
            <InfinityIcon size={14} className="text-emerald-600" />
            <span>Unlimited Link Changes</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-950 text-[#d4f04d] px-4 py-2 shadow-2xs">
            <Gift size={14} />
            <span>Free Stand on 1-Year Plan</span>
          </span>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="mx-auto max-w-5xl px-4 sm:px-6 mt-14 sm:mt-16">
        <div className="grid gap-8 md:grid-cols-2 items-stretch">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-3xl p-8 sm:p-10 flex flex-col justify-between transition-all duration-300 ${
                plan.highlight
                  ? "bg-slate-950 text-white shadow-2xl border-2 border-slate-800 md:-translate-y-2"
                  : "bg-white text-slate-900 border border-slate-200/90 shadow-xs hover:shadow-lg"
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap">
                  <span className="rounded-full bg-[#d4f04d] px-4 py-1 text-[11px] font-black uppercase tracking-wider text-slate-950 shadow-md">
                    ★ {plan.badge}
                  </span>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-2xl font-black">{plan.name}</h3>
                  {!plan.highlight && (
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <p className={`mt-2 text-xs sm:text-sm leading-relaxed ${plan.highlight ? "text-slate-300" : "text-slate-500"}`}>
                  {plan.description}
                </p>

                <div className="mt-6 flex items-baseline gap-2">
                  <span className="font-display text-4xl sm:text-5xl font-black tracking-tight">
                    {plan.price}
                  </span>
                  <span className={`text-xs sm:text-sm font-medium ${plan.highlight ? "text-slate-400" : "text-slate-500"}`}>
                    /{plan.period}
                  </span>
                </div>

                {plan.standIncluded && (
                  <div className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-[#d4f04d]/15 border border-[#d4f04d]/40 px-3.5 py-2 text-xs font-bold text-[#d4f04d]">
                    <Gift size={15} className="shrink-0" />
                    <span>Includes 1 Free Counter / Table QR Stand</span>
                  </div>
                )}

                <div className={`my-6 border-t ${plan.highlight ? "border-slate-800" : "border-slate-200/80"}`} />

                <ul className="space-y-3 text-xs sm:text-sm">
                  {plan.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <Check
                        size={16}
                        className={`shrink-0 mt-0.5 ${
                          plan.highlight ? "text-[#d4f04d]" : "text-emerald-600"
                        }`}
                      />
                      <span
                        className={
                          plan.highlight
                            ? i === 0
                              ? "text-[#d4f04d] font-bold"
                              : "text-slate-200 font-medium"
                            : "text-slate-700 font-medium"
                        }
                      >
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-4">
                <Link
                  to={plan.ctaTo}
                  className={`w-full inline-flex items-center justify-center gap-2 rounded-full py-3.5 px-6 text-xs sm:text-sm font-black transition-all active:scale-95 cursor-pointer shadow-md ${
                    plan.highlight
                      ? "bg-[#d4f04d] hover:bg-[#c4e436] text-slate-950"
                      : "bg-slate-950 hover:bg-slate-800 text-white"
                  }`}
                >
                  <span>{plan.cta}</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Assurance Note */}
        <div className="mt-10 flex items-center justify-center gap-2 text-xs text-slate-500 font-medium text-center">
          <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
          <span>No hidden fees • Update your menu, WhatsApp, or review links unlimited times with zero reprinting.</span>
        </div>
      </div>
    </div>
  );
}
