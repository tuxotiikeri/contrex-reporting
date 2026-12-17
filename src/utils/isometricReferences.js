import {normalizeSubjectSex} from "./measurementMetadata.js";

export const isometricReportMetrics = [
  {key: "peak", label: "Huippuvääntö (Nm / kg)", value: result => result.peakPerKg},
  ...[100, 200].map(ms => ({
    key: `rtd${ms}`, label: `RTD 0–${ms} ms (Nm/s/kg)`, value: result => result.rtdPerKg?.[ms],
  })),
];

export const isometricReferenceSources = {
  peak: {label: "Šarabon et al. (2021)", url: "https://doi.org/10.3389/fphys.2021.767941"},
  rtd: {label: "Palmer & Akehi (2022)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9438514/"},
};

// Šarabon et al., supplement B, athletes at 60°: pooled mean and 95% CI.
const peakAt60 = {
  Nainen: {extension: [3.066, 2.958, 3.175], flexion: [1.548, 1.488, 1.608]},
  Mies: {extension: [3.372, 2.929, 3.814], flexion: [1.369, 0.963, 1.776]},
};
// Palmer & Akehi, table 2: female collegiate soccer starters (n = 11).
const rtdAt60 = {
  extension: {rtd100: [13.81, 2.26], rtd200: [10.05, 1.47]},
  flexion: {rtd100: [7.72, 1.50], rtd200: [5.47, 0.63]},
};

export function isometricReferences(protocol, sex) {
  if (protocol?.angle !== 60) return {};
  const group = normalizeSubjectSex(sex);
  const peak = peakAt60[group]?.[protocol.direction];
  if (!peak) return {};

  const [mean, low, high] = peak;
  const references = {peak: `${mean.toFixed(2)} [${low.toFixed(2)}–${high.toFixed(2)}]¹`};
  if (group === "Nainen") {
    for (const [key, [average, sd]] of Object.entries(rtdAt60[protocol.direction])) {
      references[key] = `${average.toFixed(1)} ± ${sd.toFixed(1)}²`;
    }
  }
  return references;
}

export const formatIsometricMetric = value => Number.isFinite(value) ? value.toFixed(2) : "–";
