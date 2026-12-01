"use client";

import BreadcrumbComp from "@/layouts/full/shared/breadcrumb/BreadcrumbComp";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { env } from "@/lib/env";

function getSupportEmail(): string {
  try {
    return env.supportEmail;
  } catch {
    return "support";
  }
}

const TOPICS = [
  {
    id: "how-booking-works",
    title: "How a booking works",
    body: "Customers send a booking request for your vehicle. You review the dates and accept or reject it before the reply deadline. Once accepted, you confirm the exact vehicle, complete handover checks at pickup, and mark the trip complete when the vehicle returns.",
  },
  {
    id: "reply-times",
    title: "Reply times",
    body: "Every booking request has a response deadline shown on the request. Reply before the deadline expires. Letting requests expire lowers your reliability score.",
  },
  {
    id: "vehicle-confirmation",
    title: "Confirming the exact vehicle",
    body: "At least 24 hours before pickup, confirm the exact vehicle details (chassis number, registration number, color, and notes). The customer sees these details after you confirm and checks them at pickup.",
  },
  {
    id: "vehicle-unavailable",
    title: "When a vehicle cannot be provided",
    body: "If a confirmed vehicle is rented elsewhere, damaged, or in service, report it unavailable as early as possible and at least 24 hours before pickup. Late reports lower your reliability score.",
  },
  {
    id: "handover-checks",
    title: "What to check at handover",
    body: "At pickup, check the customer's government ID and confirm the name matches the booking, and check a valid driving license for that vehicle type. You may decline handover if either is missing or invalid.",
  },
  {
    id: "payment",
    title: "Payment",
    body: "You collect the rent and any security deposit directly from the customer at pickup. The platform does not process payments.",
  },
  {
    id: "pickup-location",
    title: "Pickup location",
    body: "Agents have one fixed pickup location set in their profile. Individuals show an approximate area and agree the exact pickup point with each customer after accepting.",
  },
  {
    id: "cancelling-no-shows",
    title: "Cancelling, no-shows and late returns",
    body: "Cancelling a confirmed booking lowers your reliability score. If a customer does not arrive after the grace period, you can mark them as a no-show on the booking page.",
  },
  {
    id: "reliability-score",
    title: "The reliability score",
    body: "Replying in time, confirming vehicles on time, and completing trips raise your score. Expiring requests, late cancellations, and missed confirmations lower it.",
  },
  {
    id: "contact-support",
    title: "Who to contact",
    body: `If you need help with verification, bookings, or an issue, contact our support team at ${getSupportEmail()}.`,
  },
];

export default function GuidePage() {
  return (
    <div className="flex flex-col gap-5">
      <BreadcrumbComp title="Owner guide" />

      <Card>
        <CardHeader className="border-b border-border">
          <CardTitle className="text-base">Owner guide</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <Accordion className="w-full">
            {TOPICS.map((t) => (
              <AccordionItem key={t.id} value={t.id}>
                <AccordionTrigger>{t.title}</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground">
                  {t.body}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}
