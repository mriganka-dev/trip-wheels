"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const GUIDE_ITEMS = [
  {
    id: "verification",
    title: "How verification works",
    body: "Complete your profile, upload required documents, and complete the verification call from our team before your vehicles go live.",
  },
  {
    id: "bookings",
    title: "Responding to booking requests",
    body: "Accept or reject requests before the response deadline. Customer phone numbers become visible after you accept.",
  },
  {
    id: "confirmation",
    title: "Confirming the exact vehicle",
    body: "Confirm the chassis number and registration number at least 24 hours before pickup.",
  },
  {
    id: "handover",
    title: "Handover checks",
    body: "Verify the customer's government ID and valid driving license before handing over the vehicle.",
  },
];

export default function GuidePage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-semibold">Owner guide</h1>

      <Accordion className="rounded-md border px-4">
        {GUIDE_ITEMS.map((item) => (
          <AccordionItem key={item.id} value={item.id}>
            <AccordionTrigger>{item.title}</AccordionTrigger>
            <AccordionContent className="text-sm text-muted-foreground">
              {item.body}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
