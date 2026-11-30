"use client";

import React, { useState } from "react";
import { formatPhone, getTelLink } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Phone, Copy, Check } from "lucide-react";

interface OwnerContactProps {
  ownerName: string;
  phone: string;
}

export function OwnerContact({ ownerName, phone }: OwnerContactProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="rounded-[24px] bg-(--surface) p-6 sm:p-8 border-0 shadow-none">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-(--ink-soft)">
            Owner Contact
          </span>
          <h3 className="mt-1 text-xl font-bold text-(--ink)">
            {ownerName}
          </h3>
          <p className="mt-1 font-mono text-base font-bold text-(--brand)">
            {formatPhone(phone)}
          </p>
          <p className="mt-1 text-xs text-(--ink-soft)">
            Call the owner to discuss pickup time, location specifics, or any questions.
          </p>
        </div>

        <div className="flex items-center gap-2.5 sm:self-center">
          <a href={getTelLink(phone)}>
            <Button size="sm" variant="primary">
              <Phone className="mr-1.5 h-4 w-4" />
              Call
            </Button>
          </a>

          <Button
            size="sm"
            variant="secondary"
            onClick={handleCopy}
          >
            {copied ? (
              <>
                <Check className="mr-1.5 h-4 w-4 text-emerald-600" />
                Copied
              </>
            ) : (
              <>
                <Copy className="mr-1.5 h-4 w-4" />
                Copy number
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
