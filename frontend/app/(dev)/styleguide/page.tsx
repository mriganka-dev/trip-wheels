"use client";

import React, { useState } from "react";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Panel } from "@/components/ui/panel";
import { PillTabs } from "@/components/ui/pill-tabs";
import { Rating } from "@/components/ui/rating";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Field } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogTrigger, DialogContent } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Pagination } from "@/components/ui/pagination";
import { Avatar } from "@/components/ui/avatar";

export default function StyleguidePage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<"bikes" | "cars">("bikes");
  const [currentPage, setCurrentPage] = useState(2);
  const [checkboxChecked, setCheckboxChecked] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <div className="min-h-screen bg-(--background) text-(--ink)">
      {/* Visual showcase header */}
      <div className="bg-(--brand) py-12 text-white">
        <Container>
          <p className="text-xs font-semibold tracking-wider uppercase text-white/80">
            Trip Wheels Design System
          </p>
          <h1 className="mt-2 text-4xl sm:text-5xl font-bold tracking-tight text-white">
            Foundation and UI Shell
          </h1>
          <p className="mt-3 text-base text-white/90 max-w-2xl">
            Live component catalog verifying design tokens, typography, radii, and states against the approved hero design.
          </p>
        </Container>
      </div>

      <main className="py-12">
        <Container>
          <div className="flex flex-col gap-12">
            {/* Header Variants Preview */}
            <section className="flex flex-col gap-4">
              <h2 className="text-2xl font-bold tracking-tight">
                Header Variants
              </h2>
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-semibold text-(--ink-soft) mb-2">
                    Solid Header Variant (Default)
                  </p>
                  <div className="border border-(--line) rounded-[16px] overflow-hidden">
                    <Header variant="solid" />
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-(--ink-soft) mb-2">
                    Hero Header Variant (Transparent Over Brand Hero)
                  </p>
                  <div className="bg-(--brand) rounded-[16px] overflow-hidden">
                    <Header variant="hero" />
                  </div>
                </div>
              </div>
            </section>

            {/* Buttons */}
            <Card>
              <h2 className="text-xl font-bold tracking-tight mb-6">
                Buttons
              </h2>
              <div className="flex flex-col gap-6">
                <div>
                  <p className="text-xs font-semibold text-(--ink-soft) mb-3">
                    Variants
                  </p>
                  <div className="flex flex-wrap items-center gap-4">
                    <Button variant="primary" withArrow>
                      Find vehicles
                    </Button>
                    <Button variant="primary">
                      Primary button
                    </Button>
                    <Button variant="pill">
                      Sign in
                    </Button>
                    <Button variant="accent" withArrow>
                      How it works
                    </Button>
                    <Button variant="secondary">
                      Continue with Google
                    </Button>
                    <Button variant="quiet">
                      Quiet action
                    </Button>
                    <Button variant="danger">
                      Cancel booking
                    </Button>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-(--ink-soft) mb-3">
                    Sizes and States
                  </p>
                  <div className="flex flex-wrap items-center gap-4">
                    <Button size="sm">Small size</Button>
                    <Button size="md">Medium size</Button>
                    <Button size="lg">Large size</Button>
                    <Button disabled>Disabled state</Button>
                    <Button isLoading>Submitting</Button>
                  </div>
                </div>
              </div>
            </Card>

            {/* Pill Tabs */}
            <Card>
              <h2 className="text-xl font-bold tracking-tight mb-4">
                Pill Tabs
              </h2>
              <p className="text-sm text-(--ink-soft) mb-4">
                Used in the search panel and booking list filters. The active tab is a solid ink pill.
              </p>
              <PillTabs
                tabs={[
                  { id: "bikes", label: "Bikes" },
                  { id: "cars", label: "Cars" },
                ]}
                activeTab={activeTab}
                onChange={(id) => setActiveTab(id as "bikes" | "cars")}
              />
            </Card>

            {/* Cards and Panels */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <h3 className="text-lg font-bold tracking-tight mb-2">
                  Surface Card
                </h3>
                <p className="text-sm text-(--ink-soft) leading-relaxed">
                  Filled with soft grey token (`--surface`: #F3F4F6) with 24 px radius, no borders, and no elevation shadows. Used for vehicle items, destinations, and account sections.
                </p>
              </Card>

              <Panel className="p-6">
                <h3 className="text-lg font-bold tracking-tight mb-2">
                  White Panel
                </h3>
                <p className="text-sm text-(--ink-soft) leading-relaxed">
                  Filled with solid white with 24 px radius and soft elevation shadow (`--shadow-panel`). Used for search and booking panels, modals, and sheets.
                </p>
              </Panel>
            </section>

            {/* Rating Stars */}
            <Card>
              <h2 className="text-xl font-bold tracking-tight mb-4">
                Review Rating
              </h2>
              <p className="text-sm text-(--ink-soft) mb-4">
                Permitted yellow accent colour (--accent: #FFC800) for real customer review stars.
              </p>
              <div className="flex flex-wrap items-center gap-8">
                <Rating score={4.8} count={124} size="md" />
                <Rating score={5.0} count={38} size="sm" />
                <Rating score={3.5} count={12} size="md" />
              </div>
            </Card>

            {/* Status Badges */}
            <Card>
              <h2 className="text-xl font-bold tracking-tight mb-4">
                Status Badges
              </h2>
              <div className="flex flex-wrap items-center gap-3">
                <Badge tone="neutral">Waiting for the owner</Badge>
                <Badge tone="positive">Confirmed</Badge>
                <Badge tone="warning">Action needed</Badge>
                <Badge tone="negative">Not accepted</Badge>
              </div>
            </Card>

            {/* Form Controls */}
            <Panel className="p-6 sm:p-8">
              <h2 className="text-xl font-bold tracking-tight mb-6">
                Form Controls
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl">
                <Field label="Full name" htmlFor="demo-name" required>
                  <Input
                    id="demo-name"
                    placeholder="Enter full name"
                    defaultValue="Rohan Sharma"
                  />
                </Field>

                <Field
                  label="Phone number"
                  htmlFor="demo-phone"
                  error="Enter a valid 10-digit Indian mobile number"
                >
                  <Input
                    id="demo-phone"
                    defaultValue="98765"
                    hasError
                  />
                </Field>

                <Field
                  label="Vehicle type"
                  htmlFor="demo-type"
                  hint="Select preferred category"
                >
                  <Select id="demo-type" defaultValue="bike">
                    <option value="bike">Bike (Scooter / Motorcycle)</option>
                    <option value="car">Car (Hatchback / SUV)</option>
                  </Select>
                </Field>

                <div className="flex items-center pt-6">
                  <Checkbox
                    id="demo-agree"
                    label="I understand ID is verified at pickup"
                    checked={checkboxChecked}
                    onChange={(e) => setCheckboxChecked(e.target.checked)}
                  />
                </div>

                <div className="md:col-span-2">
                  <Field label="Special notes" htmlFor="demo-notes">
                    <Textarea
                      id="demo-notes"
                      rows={3}
                      placeholder="Arrival flight or station details"
                    />
                  </Field>
                </div>
              </div>
            </Panel>

            {/* Modals and Sheets */}
            <Card>
              <h2 className="text-xl font-bold tracking-tight mb-4">
                Dialog and Bottom Sheet
              </h2>
              <div className="flex flex-wrap items-center gap-4">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="secondary">Open modal dialog</Button>
                  </DialogTrigger>
                  <DialogContent
                    title="Pickup Guidelines"
                    description="Essential terms before meeting the vehicle owner."
                  >
                    <div className="space-y-3 text-sm text-(--ink-soft)">
                      <p>
                        Bring your original Indian driving license and a government ID proof (Aadhaar or Passport) to vehicle handover.
                      </p>
                      <p>
                        Pay the owner directly using cash or UPI at pickup.
                      </p>
                    </div>
                    <div className="mt-6 flex justify-end">
                      <DialogTrigger asChild>
                        <Button variant="primary">Understood</Button>
                      </DialogTrigger>
                    </div>
                  </DialogContent>
                </Dialog>

                <Button variant="secondary" onClick={() => setSheetOpen(true)}>
                  Open bottom sheet
                </Button>
              </div>

              <BottomSheet
                isOpen={sheetOpen}
                onClose={() => setSheetOpen(false)}
                title="Filter Vehicles"
                description="Refine search results by price and transmission."
              >
                <div className="space-y-4 py-2">
                  <p className="text-sm text-(--ink-soft)">
                    Select preferred options to update vehicle search results.
                  </p>
                  <div className="flex justify-end gap-3 pt-4">
                    <Button variant="secondary" size="sm" onClick={() => setSheetOpen(false)}>
                      Reset
                    </Button>
                    <Button variant="primary" size="sm" onClick={() => setSheetOpen(false)}>
                      Apply filters
                    </Button>
                  </div>
                </div>
              </BottomSheet>
            </Card>

            {/* Avatars */}
            <Card>
              <h2 className="text-xl font-bold tracking-tight mb-4">
                Initials Avatars
              </h2>
              <div className="flex items-center gap-4">
                <Avatar name="Anil Sharma" size="sm" />
                <Avatar name="Priya Sen" size="md" />
                <Avatar name="Kolkata Wheels" size="lg" />
              </div>
            </Card>

            {/* Skeletons */}
            <Card>
              <h2 className="text-xl font-bold tracking-tight mb-4">
                Loading Skeletons
              </h2>
              <div className="space-y-3 max-w-md">
                <Skeleton className="h-6 w-3/4 rounded-[12px]" />
                <Skeleton className="h-4 w-full rounded-[8px]" />
                <Skeleton className="h-4 w-5/6 rounded-[8px]" />
              </div>
            </Card>

            {/* Toasts */}
            <Card>
              <h2 className="text-xl font-bold tracking-tight mb-4">
                Toast Notifications
              </h2>
              <div className="flex flex-wrap gap-3">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => showToast("Request sent to vehicle owner", "positive")}
                >
                  Show success toast
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => showToast("Unable to reach booking server", "negative")}
                >
                  Show error toast
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => showToast("Verification code resent to your email", "neutral")}
                >
                  Show neutral toast
                </Button>
              </div>
            </Card>

            {/* Empty and Error States */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <EmptyState
                title="No bookings yet"
                description="You have not requested any vehicles yet. Explore available options at your destination."
                actionLabel="Find a vehicle"
                onAction={() => {}}
              />
              <ErrorState
                title="Unable to load results"
                message="Check your internet connection and try reloading the page."
                onRetry={() => {}}
              />
            </section>

            {/* Pagination */}
            <Card>
              <h2 className="text-xl font-bold tracking-tight mb-4">
                Pagination
              </h2>
              <Pagination
                page={currentPage}
                totalPages={5}
                onPageChange={(p) => setCurrentPage(p)}
              />
            </Card>
          </div>
        </Container>
      </main>

      <Footer />
    </div>
  );
}
