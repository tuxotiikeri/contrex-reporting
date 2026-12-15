import {symmetryPercent, padRoundDecimalsToLength} from "./numberUtils.js";
import * as numberUtils from "./numberUtils.js";
import {referenceText, referenceCanGrade, referenceFormat} from "./referenceFormatting.js";
import {referenceMarker} from "./referenceSources.js";
import {mixedRatio, reportMetricIndices, movementChannelMetricIndices, isEccentricProtocol, hqRatioFromChannels} from "./reportMetricDefinitions.js";
const reportColors = {ink: [42, 57, 64]};

const getVal = (data, idx) => {
  if (!data || !Number.isFinite(data[idx])) return "–";
  return padRoundDecimalsToLength(Math.abs(data[idx]), 3);
};

const metricReference = (referenceSet, testKey, key) =>
  referenceSet?.metrics?.[testKey]?.[key] ?? null;

function referenceStatus(value, reference) {
  if (!numberUtils.isNumber(value) || !reference) return "none";
  if (!referenceCanGrade(reference)) return "none";
  const numericValue = Math.abs(value);
  if (reference.minimum != null && reference.maximum != null) {
    return numericValue >= Number(reference.minimum) && numericValue <= Number(reference.maximum) ? "none" : "fail";
  }
  const mean = Number(reference.mean);
  const sd = Number(reference.sd ?? 0);
  if (reference.direction === "lower") {
    if (numericValue <= mean) return "none";
    return numericValue >= mean + sd ? "fail" : "warning";
  }
  if (numericValue >= mean) return "none";
  return numericValue <= mean - sd ? "fail" : "warning";
}


const hqValue = (analysis, testKey, metric) => {
  const channels = movementChannelMetricIndices(metric);
  return hqRatioFromChannels(analysis?.[channels.Ext], analysis?.[channels.Flex], testKey) * 100;
};

const normalizeSide = (side) => {
  const value = String(side ?? "").toLowerCase();
  if (value === "right" || value.includes("oikea")) return "right";
  if (value === "left" || value.includes("vasen")) return "left";
  return null;
};

/**
 * PDF tables always read from the comparator side to the involved side.
 * If no side has been resolved, retain a stable right-to-left fallback; the
 * normal PDF workflow resolves a comparison side from the 60°/s test first.
 */
export function reportLegOrder(involvedSide) {
  const involved = normalizeSide(involvedSide) ?? "left";
  return {
    involvedSide: involved,
    referenceSide: involved === "right" ? "left" : "right",
  };
}

export function reportLegLabels(involvedSide) {
  const order = reportLegOrder(involvedSide);
  const label = side => side === "left" ? "Vasen" : "Oikea";
  return {reference: label(order.referenceSide), involved: label(order.involvedSide)};
}

function orderedValues(rightValue, leftValue, rightStatus, leftStatus, order) {
  const involvedIsRight = order.involvedSide === "right";
  return involvedIsRight
    ? {referenceValue: leftValue, involvedValue: rightValue, referenceStatus: leftStatus, involvedStatus: rightStatus}
    : {referenceValue: rightValue, involvedValue: leftValue, referenceStatus: rightStatus, involvedStatus: leftStatus};
}

export function reportRows(testKey, group, referenceSet, operated, allGroups = {}, options = {}) {
  const annotatedReference = (reference, key) => reference
    ? `${referenceText(reference, key === "bwExt" || key === "bwFlex" ? "Nm/kg" : undefined)}${referenceMarker(referenceSet, testKey, key, options.citations)}`
    : "–";
  const isEccentric = isEccentricProtocol(testKey);
  const isEndurance = testKey === "kons180";
  const includeDetails = options.includeDetails === true;
  const right = group?.right;
  const left = group?.left;
  const order = reportLegOrder(operated);

  // The mapping is muscle-specific (including the eccentric protocol), not
  // side-specific. Therefore the same index must always be used for right and
  // left when calculating LSI.
  const {quadriceps: quadricepsIndices, hamstrings: hamstringsIndices} = reportMetricIndices(testKey);

  const definitionsFor = (indices, referenceSuffix) => {
    const definitions = [
      ["Huippuvääntö (Nm)", indices.torque, `torque${referenceSuffix}`],
      ["Huippuvääntö (Nm / kg)", indices.bw, `bw${referenceSuffix}`],
      ["Työ keskimäärin (J)", indices.averageWork, `averageWork${referenceSuffix}`],
    ];
    const meanPeakKey = `meanPeak${referenceSuffix}`;
    const workKey = `work${referenceSuffix}`;
    if (includeDetails && metricReference(referenceSet, testKey, meanPeakKey)) {
      definitions.splice(1, 0, ["Huippuvääntö keskimäärin (Nm)", indices.meanPeak, meanPeakKey]);
    }
    if (isEndurance || (includeDetails && metricReference(referenceSet, testKey, workKey))) {
      definitions.push(["Kokonaistyö (J)", indices.totalWork, workKey]);
    }
    if (includeDetails) {
      definitions.push(
        ["Vääntö 0,2 s kohdalla (Nm)", indices.at200, `at200${referenceSuffix}`],
        ["Kulma huippuväännössä (°)", indices.peakAngle, `peakAngle${referenceSuffix}`, {noStatus: true, noSymmetry: true}],
      );
      if (isEndurance) definitions.push(["Työväsymisindeksi (J/s)", indices.workFatigue, `fatigue${referenceSuffix}`]);
      else definitions.push(["Huippuväännön vaihtelu (%)", indices.peakTorqueCV, `peakTorqueCV${referenceSuffix}`, {noStatus: true, noSymmetry: true}]);
    }
    return definitions;
  };

  const makeSection = (title, definitions) => {
    const rows = [{
      cells: [{
        content: title.toUpperCase(),
        colSpan: 7,
        styles: {
          fontStyle: "bold",
          fillColor: [250, 251, 252],
          textColor: reportColors.ink,
        },
      }],
      isSectionHeading: true,
    }];
    definitions.forEach(([label, index, referenceKey, rowOptions = {}]) => {
      const rightValue = right?.[index];
      const leftValue = left?.[index];
      const values = orderedValues(rightValue, leftValue, null, null, order);
      const lsi = !rowOptions.noSymmetry && right && left
        ? symmetryPercent(rightValue, leftValue, order.involvedSide === "right" ? "oikea" : "vasen")
        : "–";
      const reference = metricReference(referenceSet, testKey, referenceKey);
      const rightStatus = rowOptions.noStatus ? "none" : referenceStatus(rightValue, reference);
      const leftStatus = rowOptions.noStatus ? "none" : referenceStatus(leftValue, reference);
      const statuses = orderedValues(rightValue, leftValue, rightStatus, leftStatus, order);
      rows.push({
        cells: [label, getVal({0: values.referenceValue}, 0), "", getVal({0: values.involvedValue}, 0), lsi, annotatedReference(reference, referenceKey), ""],
        referenceStatus: statuses.referenceStatus,
        involvedStatus: statuses.involvedStatus,
        symmetry: parseFloat(lsi),
        hasReference: Boolean(reference),
        referenceFormat: referenceFormat(reference),
        canGradeReference: referenceCanGrade(reference),
        noStatus: rowOptions.noStatus,
        noBar: rowOptions.noSymmetry,
      });
    });
    return rows;
  };
  const rows = [
    ...makeSection("Etureisi", definitionsFor(quadricepsIndices, "Ext")),
    ...makeSection("Takareisi", definitionsFor(hamstringsIndices, "Flex")),
  ];

  if (isEccentric) {
    const concentric240 = allGroups?.kons240;
    const rightMixed = mixedRatio(right?.[hamstringsIndices.torque], concentric240?.right?.[110]);
    const leftMixed = mixedRatio(left?.[hamstringsIndices.torque], concentric240?.left?.[110]);
    const mixedReference = metricReference(referenceSet, testKey, "mixedRatio");
    const values = orderedValues(
      rightMixed,
      leftMixed,
      referenceStatus(rightMixed, mixedReference),
      referenceStatus(leftMixed, mixedReference),
      order,
    );
    rows.push({
      cells: ["Mixed-ratio (%)", getVal({0: values.referenceValue}, 0), "", getVal({0: values.involvedValue}, 0), "–", annotatedReference(mixedReference, "mixedRatio"), ""],
      referenceStatus: values.referenceStatus,
      involvedStatus: values.involvedStatus,
      symmetry: null,
      noBar: true,
      hasReference: Boolean(mixedReference),
      referenceFormat: referenceFormat(mixedReference),
      canGradeReference: referenceCanGrade(mixedReference),
    });
  } else if (right || left) {
    if (isEndurance && includeDetails) {
      const rightTotal = Math.abs(Number(right?.[quadricepsIndices.totalWork]) || 0) + Math.abs(Number(right?.[hamstringsIndices.totalWork]) || 0);
      const leftTotal = Math.abs(Number(left?.[quadricepsIndices.totalWork]) || 0) + Math.abs(Number(left?.[hamstringsIndices.totalWork]) || 0);
      const values = orderedValues(rightTotal, leftTotal, "none", "none", order);
      const lsi = right && left
        ? symmetryPercent(rightTotal, leftTotal, order.involvedSide === "right" ? "oikea" : "vasen")
        : "–";
      rows.push({
        cells: ["Kokonaistyö: ojennus + koukistus (J)", getVal({0: values.referenceValue}, 0), "", getVal({0: values.involvedValue}, 0), lsi, "–", ""],
        referenceStatus: "none",
        involvedStatus: "none",
        symmetry: parseFloat(lsi),
        hasReference: false,
      });
    }
    const peakHqRef = metricReference(referenceSet, testKey, "hqPeak");
    if (isEndurance && peakHqRef && (includeDetails || referenceSet?.protocolSources?.[testKey]?.hqMetric === "peak")) {
      const rightPeakHq = hqValue(right, testKey, "torque");
      const leftPeakHq = hqValue(left, testKey, "torque");
      const values = orderedValues(rightPeakHq, leftPeakHq,
        referenceStatus(rightPeakHq, peakHqRef), referenceStatus(leftPeakHq, peakHqRef), order);
      rows.push({cells: ["Huippuväännön HQ-suhde (%)", getVal({0: values.referenceValue}, 0), "", getVal({0: values.involvedValue}, 0), "–", annotatedReference(peakHqRef, "hqPeak"), ""],
        referenceStatus: values.referenceStatus, involvedStatus: values.involvedStatus,
        symmetry: null, hasReference: true, referenceFormat: referenceFormat(peakHqRef),
        canGradeReference: referenceCanGrade(peakHqRef), noBar: true, isHq: true});
    }
    // Keep the overview to a single ratio when its selected benchmark is
    // peak H/Q. The detailed page retains the additional work-based ratio.
    if (isEndurance && peakHqRef && !includeDetails && referenceSet?.protocolSources?.[testKey]?.hqMetric === "peak") return rows;
    const rightHq = hqValue(right, testKey, isEndurance ? "averageWork" : "meanPeak");
    const leftHq = hqValue(left, testKey, isEndurance ? "averageWork" : "meanPeak");
    const hqRef = metricReference(referenceSet, testKey, "hq");
    const values = orderedValues(rightHq, leftHq, referenceStatus(rightHq, hqRef), referenceStatus(leftHq, hqRef), order);
    rows.push({
      cells: ["HQ-ratio (%)", getVal({0: values.referenceValue}, 0), "", getVal({0: values.involvedValue}, 0), "–", annotatedReference(hqRef, "hq"), ""],
      referenceStatus: values.referenceStatus,
      involvedStatus: values.involvedStatus,
      symmetry: null,
      hasReference: Boolean(hqRef),
      referenceFormat: referenceFormat(hqRef),
      canGradeReference: referenceCanGrade(hqRef),
      noBar: true,
      isHq: true,
    });
  }
  return rows;
}
