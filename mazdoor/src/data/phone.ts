/** Pakistani mobile numbers: exactly 11 digits starting with 03 (03XXXXXXXXX). */
export const PHONE_LENGTH = 11;

/** Keeps digits only and cuts to 11, so pasted "+92 300-1234567" becomes "03001234567". */
export function cleanPhoneInput(value: string): string {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('92') && digits.length > 10) digits = '0' + digits.slice(2);
  return digits.slice(0, PHONE_LENGTH);
}

export function isValidPkMobile(value: string): boolean {
  return /^03\d{9}$/.test(value);
}
