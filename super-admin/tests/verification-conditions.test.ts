import { describe, expect, it } from "vitest";
import { computeVerificationApprovalConditions } from "@/lib/verification-conditions";

describe("computeVerificationApprovalConditions", () => {
  it("requires phone, call, and approved docs for individuals", () => {
    const res = computeVerificationApprovalConditions({
      publisherType: "individual",
      user: { phoneConfirmedByAdmin: true },
      verificationCall: { done: true },
      documents: [{ type: "aadhar", status: "approved" }],
    });
    expect(res.allMet).toBe(true);
  });

  it("returns false when call is missing", () => {
    const res = computeVerificationApprovalConditions({
      publisherType: "individual",
      user: { phoneConfirmedByAdmin: true },
      verificationCall: { done: false },
      documents: [{ type: "aadhar", status: "approved" }],
    });
    expect(res.allMet).toBe(false);
    expect(res.callDone).toBe(false);
  });
});
