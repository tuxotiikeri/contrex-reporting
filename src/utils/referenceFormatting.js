// Display rounding must not alter the values used for reference comparisons.
export function referenceNumberText(value, unit) {
  if (!Number.isFinite(value)) return String(value);
  return String(Number(value.toFixed(unit === "Nm/kg" ? 1 : 0)));
}

// Quartiles and between-study dispersion are descriptive, not individual
// acceptance limits. Never turn either into an invented participant SD.
export function referenceCanGrade(reference) {
  if (!reference || reference.dispersionType === "study-level" || reference.descriptiveOnly || Number.isFinite(reference.median)) return false;
  return Number.isFinite(reference.minimum) || (Number.isFinite(reference.mean) && Number.isFinite(reference.sd) && reference.sd > 0);
}

export function referenceFormat(reference) {
  if (Number.isFinite(reference?.median)) return "median";
  if (Number.isFinite(reference?.minimum)) return Number.isFinite(reference.maximum) ? "range" : "minimum";
  if (Number.isFinite(reference?.mean) && Number.isFinite(reference.sd)
    && reference.dispersionType !== "study-level" && !reference.descriptiveOnly) return "meanSD";
  if (Number.isFinite(reference?.mean)) return "mean";
}

const referenceHeadings = {
  median: "Viitearvo\n(mediaani [P25–P75])",
  meanSD: "Viitearvo\n(keskiarvo ± SD)",
  range: "Viitearvo\n(vaihteluväli)",
  minimum: "Viitearvo\n(vähimmäisarvo)",
  mean: "Viitearvo\n(keskiarvo)",
};

export function referenceTableHeading(rows) {
  const formats = new Set(rows.map(row => row.referenceFormat).filter(Boolean));
  return formats.size === 1 ? referenceHeadings[formats.values().next().value] : "Viitearvo";
}

export function referenceText(reference, unit) {
  if (!reference) return "–";
  const number = value => referenceNumberText(value, unit);
  if (Number.isFinite(reference.median)) return `${number(reference.median)} [${number(reference.q1)}–${number(reference.q3)}]`;
  if (reference.minimum != null && reference.maximum != null) return `${number(reference.minimum)}-${number(reference.maximum)}`;
  if (reference.minimum != null) return `≥ ${number(reference.minimum)}`;
  if (reference.dispersionType === "study-level" || reference.descriptiveOnly) return `${number(reference.mean)} (SD –)`;
  if (!Number.isFinite(reference.sd)) return number(reference.mean);
  return `${number(reference.mean)} ± ${number(reference.sd)}`;
}
