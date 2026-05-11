import { isValidOtp, isValidPhone } from "../../src/utils/validators";

describe("validators", () => {
  it("validates phone and OTP", () => {
    expect(isValidPhone("9999999999")).toBe(true);
    expect(isValidOtp("123456")).toBe(true);
  });
});
