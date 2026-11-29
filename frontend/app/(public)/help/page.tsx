import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { ChevronDown, ArrowRight } from "lucide-react";
import { APP_NAME } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Help",
  description:
    "Frequently asked questions about documents, booking confirmations, cancellations and vehicle handovers on Trip Wheels.",
};

const FAQS = [
  {
    question: "What documents must I carry to pick up a vehicle?",
    answer:
      "You must carry your original valid Indian driving license and an original government ID proof (Aadhaar, Voter ID or Passport). Learning licenses, photocopies and phone screenshots are not accepted. The owner can refuse vehicle handover without these physical documents.",
  },
  {
    question: "How does payment work?",
    answer:
      "There is no online payment on this platform. You do not enter any card details. You pay the rental shop or individual owner directly when you meet, inspect the vehicle and collect the keys. Prices listed on the site are clear and informational.",
  },
  {
    question: "What happens if the owner does not reply to my request?",
    answer:
      "Every booking request has a response deadline. If an owner does not respond within that timeframe, the request automatically expires. You are notified immediately, and alternative available vehicles for your dates will be shown.",
  },
  {
    question: "Can I cancel a booking request?",
    answer:
      "Yes. You can cancel any pending request before the owner accepts it. After confirmation, you can cancel up to the free cancellation window stated on the vehicle listing. You can manage cancellations directly from your My Bookings section.",
  },
  {
    question: "What should I do if the vehicle does not match the description?",
    answer:
      "Inspect the vehicle thoroughly before accepting keys and completing payment. If the vehicle condition, registration or model does not match the confirmed details, decline the handover immediately and report an issue from your booking page with photos.",
  },
  {
    question: "When is the owner contact number and exact address shared?",
    answer:
      "To protect privacy and ensure fair communication, the owner's phone number and the exact pickup address (for individual owners) are revealed once the owner confirms your booking request.",
  },
];

export default function HelpPage() {
  return (
    <main className="py-12 md:py-16 min-h-screen">
      <Container>
        <div className="max-w-[720px] mx-auto">
          {/* Title block */}
          <div className="mb-10">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-(--ink) tracking-tight">
              Help and Frequently Asked Questions
            </h1>
            <p className="mt-3 text-base sm:text-lg text-(--ink-soft) leading-relaxed">
              Find answers to common questions about booking requests, document verification, cancellations and vehicle handover on {APP_NAME}.
            </p>
          </div>

          {/* FAQ Accordion using native details inside surface cards */}
          <div className="space-y-4">
            {FAQS.map((faq, index) => (
              <details
                key={index}
                className="group rounded-[24px] bg-(--surface) p-6 sm:p-7 transition-colors cursor-pointer select-none"
              >
                <summary className="flex items-center justify-between gap-4 font-bold text-base sm:text-lg text-(--ink) list-none">
                  <span>{faq.question}</span>
                  <ChevronDown className="w-5 h-5 text-(--ink-soft) shrink-0 transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <p className="mt-4 text-sm sm:text-base text-(--ink-soft) leading-relaxed border-t border-(--line) pt-4">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>

          {/* Need more help callout */}
          <div className="mt-12 rounded-[24px] bg-(--surface) p-8 text-center">
            <h2 className="text-xl font-bold text-(--ink) tracking-tight">
              Ready to find a vehicle?
            </h2>
            <p className="mt-2 text-sm text-(--ink-soft) max-w-md mx-auto">
              Search available bikes and cars across major travel destinations in India.
            </p>
            <div className="mt-6 flex justify-center">
              <Link
                href="/destinations"
                className="inline-flex items-center gap-2 h-12 px-6 rounded-full bg-(--brand) text-white font-semibold text-sm hover:bg-(--brand-dark) transition-colors"
              >
                <span>Browse destinations</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </main>
  );
}
