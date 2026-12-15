// Local CON-TREX MJ CXP cohort. Left and right leg observations are pooled.
// Participant counts describe the cohort; the SD describes leg observations.
// Values are [mean, sample SD] in the same units as the report metrics.
const metricKeys = [
  "torqueExt", "torqueFlex", "bwExt", "bwFlex", "hq",
  "meanPeakExt", "meanPeakFlex", "averageWorkExt", "averageWorkFlex", "workExt", "workFlex",
];

function metrics(values) {
  return Object.fromEntries(metricKeys.map((key, index) => {
    const [mean, sd] = values[index];
    return [key, {mean, sd}];
  }));
}

function referenceSet(label, note, kons60, kons240) {
  return {
    label,
    source: "LEMPI, paikallinen koonti. Tutkimus: Wang ym. (2026), CUT180.",
    note,
    doi: "10.1111/sms.70376",
    details: "Julkaisun tutkimusryhmän Tegner 6,3 ± 1,8, harjoittelua vähintään 3 kertaa viikossa.",
    metrics: {kons60: metrics(kons60), kons240: metrics(kons240)},
  };
}

const women = "Naiset, liikunnallisesti aktiiviset (LEMPI)";
const men = "Miehet, liikunnallisesti aktiiviset (LEMPI)";

export const lempiReferenceValues = {
  [women]: referenceSet(women, "25 osallistujaa. Kons60: 49 jalkaa. Kons240: 49 jalkaa.",
    [[146.873, 31.936], [76.577, 16.387], [2.145, 0.379], [1.125, 0.231], [53.686, 9.445],
      [139.429, 30.594], [73.649, 16.347], [151.952, 36.825], [82.440, 18.688], [455.856, 110.476], [247.321, 56.064]],
    [[95.630, 20.586], [55.512, 13.107], [1.407, 0.244], [0.822, 0.192], [57.756, 9.626],
      [92.645, 20.679], [52.826, 12.500], [100.209, 24.051], [56.509, 14.007], [300.627, 72.153], [169.526, 42.022]],
  ),
  [men]: referenceSet(men, "18 osallistujaa. Kons60: 36 jalkaa. Kons240: 34 jalkaa.",
    [[208.022, 35.191], [110.914, 16.510], [2.568, 0.510], [1.361, 0.215], [54.704, 8.958],
      [197.738, 34.731], [106.578, 16.143], [216.141, 34.734], [120.758, 21.159], [648.424, 104.201], [362.274, 63.476]],
    [[148.921, 26.534], [87.920, 15.935], [1.819, 0.348], [1.068, 0.188], [59.426, 11.348],
      [143.839, 26.373], [84.355, 15.725], [154.394, 28.733], [90.598, 16.783], [463.181, 86.200], [271.793, 50.349]],
  ),
};
