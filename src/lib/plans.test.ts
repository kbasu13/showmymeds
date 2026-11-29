import { expect, test } from "vitest";
import { PREMIUM_PLANS, ASK_PACKS } from "./plans";
test("premium prices", () => {
  expect(Object.fromEntries(PREMIUM_PLANS.map((p) => [p.id, p.price]))).toEqual({ monthly: 99, yearly: 990, lifetime: 4990 });
});
test("Ask add-on packs are 50 replies for ₹49 and 100 replies for ₹89", () => {
  expect(ASK_PACKS.map((p) => ({ id: p.id, replies: p.replies, price: p.price }))).toEqual([
    { id: "ask50", replies: 50, price: 49 },
    { id: "ask100", replies: 100, price: 89 },
  ]);
});
import { discountedPrice, randomCode, isPremiumActive } from "./plans";
test("50% off monthly ₹99 is ₹50", () => expect(discountedPrice(99, 50)).toBe(50));
test("75% off lifetime ₹4990 is ₹1248", () => expect(discountedPrice(4990, 75)).toBe(1248));
test("10% off yearly ₹990 is ₹891", () => expect(discountedPrice(990, 10)).toBe(891));
test("codes look like SMM-XXXXXX", () => expect(randomCode()).toMatch(/^SMM-[A-Z2-9]{6}$/));
test("expired free premium is not active", () => {
  expect(isPremiumActive("2020-01-01")).toBe(false);
  expect(isPremiumActive(null)).toBe(true);
});
import { withGst, upiLink } from "./plans";
test("monthly ₹99 + 18% GST is ₹116.82", () => expect(withGst(99)).toBe(116.82));
test("yearly ₹990 + 18% GST is ₹1168.20", () => expect(withGst(990)).toBe(1168.2));
test("Ask packs add 18% GST: ₹49 becomes ₹57.82 and ₹89 becomes ₹105.02", () => {
  expect(withGst(49)).toBe(57.82);
  expect(withGst(89)).toBe(105.02);
});
test("UPI link pays kaustabh.basu-3@oksbi in INR", () => {
  expect(upiLink(116.82, "x")).toContain("pa=kaustabh.basu-3%40oksbi");
  expect(upiLink(116.82, "x")).toContain("am=116.82&cu=INR");
});
import { validUtr, validGstin } from "./plans";
test("12-digit UPI UTR is accepted, short one is not", () => {
  expect(validUtr("4321 5678 9012")).toBe(true);
  expect(validUtr("1234")).toBe(false);
});
test("GSTIN is optional but must be 15 characters", () => {
  expect(validGstin("")).toBe(true);
  expect(validGstin("19ABCDE1234F1Z5")).toBe(true);
  expect(validGstin("19ABC")).toBe(false);
});
