import {
  buildUpiLink,
  isValidUpiId,
  upiOrderReference,
  UTR_REGEX,
} from "../lib/upi";

const orderId = "3f2b8c1e-9d4a-4b7e-8a21-5c6d7e8f9a0b";

describe("UPI helpers", () => {
  it("builds a UPI deep link with amount in INR and an order reference", () => {
    const link = buildUpiLink({
      upiId: "ynglobalstyle@okhdfcbank",
      payeeName: "ynglobalstyle",
      amount: "1299.5",
      orderId,
    });

    expect(link.startsWith("upi://pay?")).toBe(true);
    const params = new URLSearchParams(link.replace("upi://pay?", ""));
    expect(params.get("pa")).toBe("ynglobalstyle@okhdfcbank");
    expect(params.get("pn")).toBe("ynglobalstyle");
    expect(params.get("am")).toBe("1299.50");
    expect(params.get("cu")).toBe("INR");
    expect(params.get("tn")).toBe("Order 7E8F9A0B");
    expect(link).not.toContain("+");
  });

  it("rejects an invalid UPI ID or amount", () => {
    expect(() =>
      buildUpiLink({ upiId: "not-a-upi-id", payeeName: "x", amount: 10, orderId })
    ).toThrow("Invalid UPI ID");
    expect(() =>
      buildUpiLink({ upiId: "shop@upi", payeeName: "x", amount: 0, orderId })
    ).toThrow("Invalid amount");
  });

  it("validates UPI IDs", () => {
    expect(isValidUpiId("shop.name@okaxis")).toBe(true);
    expect(isValidUpiId("9876543210@ybl")).toBe(true);
    expect(isValidUpiId("shop@")).toBe(false);
    expect(isValidUpiId("@okaxis")).toBe(false);
  });

  it("accepts only 12-digit UTR numbers", () => {
    expect(UTR_REGEX.test("412345678901")).toBe(true);
    expect(UTR_REGEX.test("41234567890")).toBe(false);
    expect(UTR_REGEX.test("41234567890A")).toBe(false);
  });

  it("creates a short order reference", () => {
    expect(upiOrderReference(orderId)).toBe("Order 7E8F9A0B");
  });
});
