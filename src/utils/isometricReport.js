import {formatIsometricMetric, isometricReferences, isometricReferenceSources, isometricReportMetrics} from "./isometricReferences.js";
import {localizedAutoTable as autoTable, reportText} from "../i18n/pdf.js";

// Each static trial has its own column. No averaging or repetition SD is used.
export async function appendIsometricPages(pdf, groups, options) {
  let firstPageAvailable = options.firstPageAvailable;
  for (const group of groups) {
    const images = [];
    for (const svg of group.charts.slice(0, 2)) images.push(await options.svgToPng(svg));
    const muscles = ["extension", "flexion"].map(direction => group.series.filter(item => item.result.protocol.direction === direction));
    const pages = Math.max(1, ...muscles.map(items => Math.ceil(items.length / 6)));
    for (let part = 0; part < pages; part++) {
      if (!firstPageAvailable) pdf.addPage();
      firstPageAvailable = false;
      options.addHeader(group);
      images.forEach(({dataUrl, width, height}, i) => pdf.addImage(dataUrl, "PNG", 10 + i * 95, 53, 95, 95 * height / width, undefined, "FAST"));
      let y = 112;
      let hasPeakReference = false;
      let hasRtdReference = false;
      for (const [index, direction] of ["extension", "flexion"].entries()) {
        const items = muscles[index].slice(part * 6, (part + 1) * 6);
        if (!items.length) continue;
        pdf.setFont("Helvetica", "bold"); pdf.setFontSize(9); pdf.setTextColor(42, 57, 64);
        pdf.text(reportText(pdf, direction === "extension" ? "Etureisi" : "Takareisi"), 10, y);
        const references = isometricReferences(items[0].result.protocol, options.sex || items[0].file.rawObject.session?.subjectSex);
        hasPeakReference ||= Boolean(references.peak);
        hasRtdReference ||= Boolean(references.rtd100);
        autoTable(pdf, {
          startY: y + 2, margin: {left: 10, right: 10},
          head: [["Mittari", ...items.map(item => item.label), "Viitearvo"]],
          body: isometricReportMetrics.map(({key, label, value}) => [
            label, ...items.map(item => formatIsometricMetric(value(item.result))), references[key] ?? "–",
          ]),
          theme: "grid", styles: {font: "helvetica", fontSize: 9, cellPadding: 1.55, textColor: [42, 57, 64], lineColor: [230, 233, 235], lineWidth: 0.15, halign: "center"},
          headStyles: {fillColor: [238, 239, 240], textColor: [42, 57, 64], fontStyle: "bold"},
          columnStyles: {0: {cellWidth: 45, halign: "left"}},
        });
        y = pdf.lastAutoTable.finalY + 9;
      }
      pdf.setFont("Helvetica", "normal"); pdf.setTextColor(95, 105, 110);
      pdf.setFontSize(8);
      if (hasPeakReference) {
        const {label, url} = isometricReferenceSources.peak;
        pdf.textWithLink(`¹ ${label} · ${reportText(pdf, "Urheilijat, keskiarvo [95 % LV]")}`, 10, y, {url});
        y += 5;
      }
      if (hasRtdReference) {
        const {label, url} = isometricReferenceSources.rtd;
        pdf.textWithLink(`² ${label} · ${reportText(pdf, "Naisjalkapalloilijat, avauskokoonpano, n = 11, keskiarvo ± SD")}`, 10, y, {url});
      }
      pdf.setFontSize(6.5);
      pdf.text("Maffiuletti et al. (2016). DOI: 10.1007/s00421-016-3346-6", 10, 291);
    }
  }
}
