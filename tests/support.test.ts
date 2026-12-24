import { describe, expect, it } from "vitest";
import { ACCOUNT_DELETION_MAILTO, SUPPORT_EMAIL, supportMailto } from "@/lib/support";

describe("support contact", () => {
  it("publishes the monitored support inbox", () => {
    expect(SUPPORT_EMAIL).toBe("support.datadojo@gmail.com");
    expect(supportMailto()).toBe("mailto:support.datadojo@gmail.com");
  });

  it("builds an account-deletion email link", () => {
    expect(ACCOUNT_DELETION_MAILTO).toContain("mailto:support.datadojo@gmail.com?");
    expect(decodeURIComponent(ACCOUNT_DELETION_MAILTO)).toContain(
      "subject=Account deletion request",
    );
  });
});
