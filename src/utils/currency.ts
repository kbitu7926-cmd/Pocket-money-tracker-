const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

const inrDecimalFormatter = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatINR(amount: number, forceDecimals = false): string {
  if (!Number.isFinite(amount)) {
    return '₹0';
  }
  const rounded = Math.round(amount * 100) / 100;
  const isNegative = rounded < 0;
  const abs = Math.abs(rounded);
  const hasFraction = Math.abs(abs - Math.round(abs)) >= 0.005;

  const formatted =
    forceDecimals || hasFraction
      ? inrDecimalFormatter.format(abs)
      : inrWholeFormatter.format(abs);

  return `${isNegative ? '-' : ''}₹${formatted}`;
}

export function formatPercentage(value: number): string {
  if (!Number.isFinite(value)) {
    return '0%';
  }
  const rounded = Math.round(value * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1)}%`;
}
