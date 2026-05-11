export function isValidPhone(phone) {
  return /^\d{10,15}$/.test(phone);
}

export function isValidOtp(otp) {
  return /^\d{6}$/.test(otp);
}

