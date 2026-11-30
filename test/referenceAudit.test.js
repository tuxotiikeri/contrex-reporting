import test from "node:test";
import assert from "node:assert/strict";
import {referenceValues} from "../src/data/referenceValues.js";
import {referenceText, referenceCanGrade} from "../src/utils/referenceFormatting.js";
import {referenceInterval, peakComparisons} from "../src/utils/peakComparisons.js";
import {referenceCitations, referenceMarker, referenceCitationText} from "../src/utils/referenceSources.js";
import {reportRows} from "../src/utils/reportRows.js";
import {reportBarComparisons} from "../src/utils/reportBarComparisons.js";
import {translate} from "../src/i18n/catalog.js";

const female = referenceValues["Naiset jalkapallo, elite"];
const group = {right: {110: 100, 111: -55, 112: 90, 113: -45, 203: 1.5, 204: -.8, 122: 200, 123: 80}, left: {110: 110, 111: -60, 112: 100, 113: -50, 203: 1.7, 204: -.9, 122: 190, 123: 90}};
const files = key => Object.entries(group).map(([legSide, analysis]) => ({legSide, rawObject: {programType: key, analysis}}));

test("female con180/240 retain original mean-SD torques and median-quartile BW statistics", () => {
  assert.deepEqual(female.metrics.kons180.torqueExt, {mean: 113.39, sd: 18.19});
  assert.deepEqual(female.metrics.kons180.torqueFlex, {mean: 66.31, sd: 12.41});
  assert.deepEqual(female.metrics.kons240.torqueExt, {mean: 94.88, sd: 15.23});
  assert.deepEqual(female.metrics.kons240.bwExt, {median: 1.57, q1: 1.43, q3: 1.76});
  assert.deepEqual(female.metrics.kons180.bwFlex, {median: 1.09, q1: .97, q3: 1.2});
  const ref = female.metrics.kons240.bwExt;
  assert.equal(referenceText(ref), "1.57 [1.43–1.76]");
  assert.equal(referenceCanGrade(ref), false);
  assert.deepEqual(referenceInterval(ref), {mean: 1.57, lower: 1.43, upper: 1.76, hasSpread: true});
  assert.equal(female.protocolSources.kons180.repetitions, 10);
  assert.equal(female.protocolSources.kons240.repetitions, 25);
  assert.equal(female.protocolSources.kons240.device, "IsoMed 2000");
  assert.equal(female.metrics.kons240.averageWorkExt, undefined); // MW is not average work.
});

test("quartiles are descriptive and cannot produce a reference red cross", () => {
  const rows = reportRows("kons240", {right: {...group.right, 203: .2}, left: group.left}, female, "right");
  const row = rows.find(r => r.cells?.[0] === "Huippuvääntö (Nm / kg)");
  assert.equal(row.involvedStatus, "none");
  assert.equal(row.canGradeReference, false);
  assert.equal(row.hasQuartiles, true);
  assert.equal(row.cells[5], "1.57 [1.43–1.76]");
  assert.ok(Number.isFinite(row.symmetry)); // LSI remains an independent criterion.
});

test("ecc30 references follow anatomical muscles and never invent Nm/kg norms", () => {
  const bars = reportBarComparisons("eks30", group, female, "right", {kons240: group});
  assert.equal(bars[0].reference.mean, 160.65);
  assert.equal(bars[0].reference.sd, 34.61);
  assert.equal(bars[2].reference.mean, 97.81);
  assert.equal(bars[1].interval, null);
  assert.equal(bars[3].interval, null);
  assert.equal(bars[0].series[1].value, 55); // quadriceps = braking flexion
});

test("peak H/Q reference in con180 is not compared with work H/Q", () => {
  const rows = reportRows("kons180", group, female, "right", {}, {includeDetails: true});
  const peak = rows.find(r => r.cells?.[0] === "Huippuväännön HQ-suhde (%)");
  const work = rows.find(r => r.cells?.[0] === "HQ-ratio (%)");
  assert.equal(peak.cells[5], "58 ± 8");
  assert.equal(work.cells[5], "–");
  assert.equal(reportRows("kons180", group, female, "right").filter(r => r.isHq).length, 1);
  const bar = reportBarComparisons("kons180", group, female, "right")[4];
  assert.equal(bar.reference.mean, 58);
  assert.equal(bar.series[1].value, 55);
  assert.ok(Math.abs(peakComparisons(files("kons180"), female, "hq")[0].series[0].value - 55) < 1e-9);
});

test("source markers remain stable across protocols, tables and ratio-specific laboratory criteria", () => {
  const citations = referenceCitations(female, ["kons60", "kons240", "eks30", "kons180"]);
  assert.deepEqual(citations.map(c => c.marker), ["*", "**", "***", "****"]);
  assert.equal(citations[0].source.doi, "10.1519/JSC.0000000000002579");
  assert.equal(citations[1].source.doi, "10.3390/sports10120204");
  assert.equal(citations[2].source.doi, "10.3389/fphys.2021.723041");
  assert.equal(citations[3].source.doi, undefined);
  assert.equal(referenceMarker(female, "kons180", "bwExt", citations), "**");
  assert.equal(referenceMarker(female, "eks30", "mixedRatio", citations), "****");
  const rows = reportRows("eks30", group, female, "right", {kons240: group}, {citations});
  assert.equal(rows.find(r => r.cells?.[0] === "Huippuvääntö (Nm)").cells[5], "160.65 ± 34.61***");
  assert.equal(rows.at(-1).cells[5], "100-130****");
  assert.match(referenceCitationText(citations[1], text => translate(text, "en")), /median \[Q1–Q3\]/);
});

test("audited original cohorts replace inappropriate aggregate SDs and incorrect handball values", () => {
  const men = referenceValues["Miehet jalkapallo, elite"];
  assert.deepEqual(men.metrics.kons60.torqueExt, {mean: 246, sd: 44});
  assert.deepEqual(men.metrics.kons60.torqueFlex, {mean: 160, sd: 30});
  const uncertain = men.metrics.kons60.bwExt;
  assert.equal(referenceText(uncertain), "3.17 (SD –)");
  assert.equal(referenceCanGrade(uncertain), false);
  assert.equal(referenceInterval(uncertain).hasSpread, false);
  assert.equal(referenceValues["Miehet jalkapallo, non-elite"].metrics.kons60.bwExt.sd, .42);
  assert.equal(referenceValues["Miehet koripallo, elite"].metrics.kons60.torqueExt.sd, 62.94);
  assert.equal(referenceValues["Miehet koripallo, elite"].metrics.kons60.bwExt.sd, .4493);
  assert.equal(referenceValues["Miehet käsipallo, elite"].metrics.kons60.torqueExt.mean, 266);
  assert.equal(referenceValues["Pojat jalkapallo, elite"].metrics.kons60.torqueExt.sd, 24.4);
  assert.equal(referenceValues["Pojat jalkapallo, elite"].metrics.kons60.hq, undefined); // 84% was DCR, not H/Q.
  assert.equal(referenceCanGrade(referenceValues["Naiset koripallo, elite"].metrics.kons60.bwFlex), false);
});
