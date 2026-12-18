"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  ChevronDown,
  Info,
  MessageSquare,
  Send,
  ShoppingBag,
} from "lucide-react";
import { useScrollReveal } from "@/hooks/useScrollReveal";

interface ContactFormValues {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

type ContactFormErrors = Partial<Record<keyof ContactFormValues, string>>;

const initialValues: ContactFormValues = {
  fullName: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

const faqs = [
  {
    q: "How do I choose the right frame width?",
    a: "Each Quick Lense frame lists its lens width in millimeters (48mm, 50mm, 52mm, 54mm, and 56mm). Smaller widths (48–50mm) suit narrower faces, 52mm is our balanced medium fit, and 54–56mm offers wider coverage.",
  },
  {
    q: "What eyewear categories can I shop on Quick Lense?",
    a: "You can browse Optical Frames and Sunglasses across rectangle, square, round, aviator, wayfarer, and browline silhouettes on the Shop and Collections pages.",
  },
  {
    q: "Can I save eyewear frames before adding them to my bag?",
    a: "Yes. Click the heart icon on any product card or inside Quick View to save frames to your Saved list inside the bag drawer.",
  },
  {
    q: "How do I filter eyewear by collection?",
    a: "Visit the Collections page and select Explore Collection on any capsule—such as The Classics, Aviator Collection, or Everyday Eyewear—to view only matching frames.",
  },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+\d\s()-]{7,20}$/;

export default function ContactContent() {
  const sectionRef = useRef<HTMLElement>(null);
  const [values, setValues] = useState<ContactFormValues>(initialValues);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitNotice, setSubmitNotice] = useState<{
    type: "error" | "missing-backend";
    text: string;
  } | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useScrollReveal(sectionRef, {
    selector: ".contact-reveal",
    start: "top 86%",
    triggerMode: "element",
    delayStep: 0.05,
  });

  const validate = (formValues: ContactFormValues): ContactFormErrors => {
    const nextErrors: ContactFormErrors = {};
    if (!formValues.fullName.trim()) {
      nextErrors.fullName = "Full name is required.";
    }
    if (!formValues.email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(formValues.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (formValues.phone.trim() && !PHONE_REGEX.test(formValues.phone.trim())) {
      nextErrors.phone = "Please enter a valid phone number.";
    }
    if (!formValues.subject.trim()) {
      nextErrors.subject = "Subject is required.";
    }
    if (!formValues.message.trim()) {
      nextErrors.message = "Message is required.";
    } else if (formValues.message.trim().length < 10) {
      nextErrors.message = "Please enter at least 10 characters.";
    }
    return nextErrors;
  };

  const handleChange = (field: keyof ContactFormValues, value: string): void => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitNotice) {
      setSubmitNotice(null);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitNotice({
        type: "error",
        text: "Please fix the highlighted fields before submitting.",
      });
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    setSubmitNotice(null);

    try {
      // No contact submission backend exists in this repository yet.
      await new Promise((resolve) => setTimeout(resolve, 450));
      setSubmitNotice({
        type: "missing-backend",
        text: "Your inquiry passed form validation, but no backend contact submission endpoint is currently configured in this project. Connect an API route to store or send messages.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section ref={sectionRef} className="w-full overflow-hidden bg-offwhite px-5 pb-24 pt-6 md:px-14 md:pt-10">
      <div className="mx-auto max-w-[1400px] space-y-12">
        {/* 1. Contact Hero */}
        <div className="contact-reveal rounded-3xl bg-white p-6 shadow-neu sm:p-10 md:p-12">
          <p className="text-xs font-semibold tracking-[0.25em] text-ink/45">
            CUSTOMER CARE &amp; INQUIRIES
          </p>
          <div className="mt-3 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <h1 className="text-4xl font-bold leading-[1.03] tracking-tight text-ink sm:text-5xl md:text-6xl">
              Contact Us.
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-ink/60 md:text-base">
              Questions about frame sizing, optical styles, sunglasses, or your bag? Reach out using the inquiry form below or explore our quick eyewear answers.
            </p>
          </div>
        </div>

        {/* 2. Form + Support Information */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          {/* Contact Form */}
          <div className="contact-reveal rounded-3xl bg-white p-6 shadow-neu sm:p-8 md:p-10">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-offwhite text-ink">
                <MessageSquare size={18} />
              </span>
              <div>
                <h2 className="text-xl font-bold tracking-tight text-ink">Send an Inquiry</h2>
                <p className="text-xs text-ink/55">Fields marked with * are required.</p>
              </div>
            </div>

            {submitNotice && (
              <div
                role="status"
                className={`mt-6 flex items-start gap-3 rounded-2xl border p-4 text-sm ${
                  submitNotice.type === "error"
                    ? "border-red-200 bg-red-50 text-red-900"
                    : "border-amber-200 bg-amber-50 text-amber-950"
                }`}
              >
                {submitNotice.type === "error" ? (
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                ) : (
                  <Info size={18} className="mt-0.5 shrink-0" />
                )}
                <p className="leading-relaxed">{submitNotice.text}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-fullName"
                    className="block text-xs font-semibold uppercase tracking-wider text-ink/60"
                  >
                    Full Name *
                  </label>
                  <input
                    id="contact-fullName"
                    type="text"
                    value={values.fullName}
                    onChange={(e) => handleChange("fullName", e.target.value)}
                    placeholder="Alex Morgan"
                    className="mt-2 h-12 w-full rounded-2xl border border-black/10 bg-offwhite px-4 text-sm text-ink placeholder:text-ink/40 focus:border-ink focus:outline-none"
                  />
                  {errors.fullName && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-ink/60"
                  >
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={values.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    placeholder="you@example.com"
                    className="mt-2 h-12 w-full rounded-2xl border border-black/10 bg-offwhite px-4 text-sm text-ink placeholder:text-ink/40 focus:border-ink focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">{errors.email}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="block text-xs font-semibold uppercase tracking-wider text-ink/60"
                  >
                    Phone Number
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={values.phone}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    placeholder="Optional"
                    className="mt-2 h-12 w-full rounded-2xl border border-black/10 bg-offwhite px-4 text-sm text-ink placeholder:text-ink/40 focus:border-ink focus:outline-none"
                  />
                  {errors.phone && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">{errors.phone}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-semibold uppercase tracking-wider text-ink/60"
                  >
                    Subject *
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={values.subject}
                    onChange={(e) => handleChange("subject", e.target.value)}
                    placeholder="Frame sizing or product question"
                    className="mt-2 h-12 w-full rounded-2xl border border-black/10 bg-offwhite px-4 text-sm text-ink placeholder:text-ink/40 focus:border-ink focus:outline-none"
                  />
                  {errors.subject && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">{errors.subject}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold uppercase tracking-wider text-ink/60"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={values.message}
                  onChange={(e) => handleChange("message", e.target.value)}
                  placeholder="Tell us how we can help with your eyewear selection..."
                  className="mt-2 w-full rounded-2xl border border-black/10 bg-offwhite p-4 text-sm text-ink placeholder:text-ink/40 focus:border-ink focus:outline-none"
                />
                {errors.message && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">{errors.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-ink px-7 py-4 text-xs font-semibold tracking-wider text-white transition-transform hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                <Send size={15} />
                <span>{isSubmitting ? "VALIDATING..." : "SUBMIT INQUIRY"}</span>
              </button>
            </form>
          </div>

          {/* Contact & Support Information */}
          <div className="contact-reveal flex flex-col gap-6">
            <div className="rounded-3xl bg-white p-6 shadow-neu sm:p-8">
              <p className="text-xs font-semibold tracking-[0.25em] text-ink/45">
                SUPPORT INFORMATION
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink">
                Quick Lense Customer Care
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink/60">
                Direct email and phone support channels have not been configured in this environment yet. You can browse full frame dimensions (48mm–56mm), colorways, and saved items directly across the storefront.
              </p>

              <div className="mt-6 space-y-3 border-t border-black/5 pt-5">
                <Link
                  href="/shop"
                  className="flex items-center justify-between rounded-2xl bg-offwhite px-4 py-3.5 text-sm font-semibold text-ink transition-colors hover:bg-black/5"
                >
                  <span className="flex items-center gap-2.5">
                    <ShoppingBag size={16} />
                    Shop All Eyewear
                  </span>
                  <ArrowUpRight size={16} />
                </Link>
                <Link
                  href="/collections"
                  className="flex items-center justify-between rounded-2xl bg-offwhite px-4 py-3.5 text-sm font-semibold text-ink transition-colors hover:bg-black/5"
                >
                  <span>Browse Collections</span>
                  <ArrowUpRight size={16} />
                </Link>
                <Link
                  href="/about"
                  className="flex items-center justify-between rounded-2xl bg-offwhite px-4 py-3.5 text-sm font-semibold text-ink transition-colors hover:bg-black/5"
                >
                  <span>About Quick Lense</span>
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl bg-white shadow-neu">
              <div className="relative h-56 w-full bg-[#EFEEEA]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/others/146c86a67aec1b902ab4ecef836dfb04.jpg"
                  alt="Quick Lense Eyewear Support"
                  className="h-full w-full object-cover object-top"
                  draggable={false}
                />
              </div>
              <div className="p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink/45">
                  FRAME FIT GUIDE
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/65">
                  Compare frame widths and silhouettes in Quick View on any product card before adding to your bag.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 3. FAQ Section */}
        <div className="contact-reveal rounded-3xl bg-white p-6 shadow-neu sm:p-8 md:p-12">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold tracking-[0.25em] text-ink/45">FAQ</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-ink md:text-4xl">
                Frequently Asked Questions
              </h2>
            </div>
            <Link
              href="/shop"
              className="text-xs font-semibold tracking-[0.2em] text-ink/70 underline underline-offset-4 transition-colors hover:text-ink"
            >
              GO TO SHOP
            </Link>
          </div>

          <div className="divide-y divide-black/10">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-4">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 py-1 text-left text-base font-semibold text-ink"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-ink/60 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-ink/60">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
