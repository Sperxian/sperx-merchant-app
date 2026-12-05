export const formatNumber = (value: number, decimalPlaces = 2): string => {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  });
};

export const formatCurrency = (value: number, currency: string = "PHP", decimalPlaces = 2): string => {
  return value.toLocaleString("en-PH", {
    style: "currency",
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
    currency,
  });
}