// Display rounding must not alter the values used for reference comparisons.
export function referenceNumberText(value, reference) {
  if (!Number.isFinite(value) || reference?.displayDecimals == null) return String(value);
  return String(Number(value.toFixed(reference.displayDecimals)));
}

// Quartiles and between-study dispersion are descriptive, not individual
// acceptance limits. Never turn either into an invented participant SD.
export function referenceCanGrade(reference) {
  if (!reference || reference.dispersionType === "study-level" || reference.descriptiveOnly || Number.isFinite(reference.median)) return false;
  return Number.isFinite(reference.minimum) || (Number.isFinite(reference.mean) && Number.isFinite(reference.sd) && reference.sd > 0);
}

export function referenceText(reference) {
  if (!reference) return "–";
  if (reference.bySide) {
    return `L ${referenceNumberText(reference.bySide.left.median)} / R ${referenceNumberText(reference.bySide.right.median)}`;
  }
  const number = value => referenceNumberText(value, reference);
  if (Number.isFinite(reference.median)) return `${number(reference.median)} [${number(reference.q1)}–${number(reference.q3)}]`;
  if (reference.minimum != null && reference.maximum != null) return `${reference.minimum}-${reference.maximum}`;
  if (reference.minimum != null) return `≥ ${reference.minimum}`;
  if (reference.dispersionType === "study-level" || reference.descriptiveOnly) return `${number(reference.mean)} (SD –)`;
  if (!Number.isFinite(reference.sd)) return number(reference.mean);
  return `${number(reference.mean)} ± ${number(reference.sd)}`;
}
