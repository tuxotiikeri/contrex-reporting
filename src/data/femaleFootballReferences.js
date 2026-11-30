// Dominant-leg benchmarks for both measured legs, as for Risberg con60.
// Keep statistic types and protocol differences; do not manufacture SDs from
// quartiles or Nm/kg values from a cohort's mean body mass.
export const femaleFootballProtocolSources = {
  kons180: {
    source: "Brígido-Fernández et al. (2022), n=68; dominoivan jalan viite.",
    doi: "10.3390/sports10120204", n: 68, age: {mean: 21.9, sd: 4.19}, bodyMass: {mean: 59.75, sd: 6.19}, device: "IsoMed 2000", hipFlexion: 85, rom: [0, 90], repetitions: 10,
    hqMetric: "peak",
    details: "Lonkka 85°, polvi 0–90°, painovoimakorjaus; kons180: 10 toistoa, kons240: 25 toistoa, sarjapalautus 1 min.",
    note: "Nm/kg: mediaani [Q1–Q3], ei SD eikä hyväksymisraja.",
  },
  kons240: null,
  eks30: {
    source: "Zhang et al. (2021), n=14; dominoivan jalan viite.",
    doi: "10.3389/fphys.2021.723041", n: 14, age: {mean: 24.7, sd: 4.2}, bodyMass: {mean: 63.1, sd: 7.7}, device: "CON-TREX", hipFlexion: 80, rom: [20, 100], repetitions: 3,
    details: "CON-TREX, lonkka 80°, polvi 20–100°, painovoimakorjaus; paras kolmesta toistosta, toistopalautus 30 s, testipalautus 3 min.",
  },
};
femaleFootballProtocolSources.kons240 = {...femaleFootballProtocolSources.kons180, repetitions: 25};

const quartiles = (median, q1, q3) => ({median, q1, q3});
export const femaleFootballAdditionalMetrics = {
  kons180: {
    torqueExt: {mean: 113.39, sd: 18.19}, torqueFlex: {mean: 66.31, sd: 12.41},
    bwExt: quartiles(1.88, 1.72, 2.09), bwFlex: quartiles(1.09, 0.97, 1.20),
    // The lab's endurance H/Q row uses work; this publication's ratio is PT.
    hqPeak: {mean: 58, sd: 8},
  },
  kons240: {
    torqueExt: {mean: 94.88, sd: 15.23}, torqueFlex: {mean: 59.73, sd: 10.71},
    bwExt: quartiles(1.57, 1.43, 1.76), bwFlex: quartiles(0.99, 0.89, 1.09),
    hq: {mean: 63, sd: 8},
  },
  eks30: {torqueExt: {mean: 160.65, sd: 34.61}, torqueFlex: {mean: 97.81, sd: 11.42}, mixedRatio: {minimum: 100, maximum: 130}},
};

// MW in Brígido-Fernández is the maximum work of a repetition, not the
// mean repetition work used in the report. Retain it as provenance only.
export const femaleFootballMaximumWork = {
  kons180: {extension: {mean: 133.29, sd: 22.16}, flexion: {mean: 82.12, sd: 15.59}},
  kons240: {extension: {mean: 103.48, sd: 17.15}, flexion: {mean: 64.57, sd: 13.08}},
};
