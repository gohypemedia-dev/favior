export const indianPinCodePattern = "[1-9][0-9]{5}";
export const isIndianPinCode = (value: string) => new RegExp(`^${indianPinCodePattern}$`).test(value);
