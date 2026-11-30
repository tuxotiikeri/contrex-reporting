// Freire et al. (2025), supplementary tables S1, S2, S3 and S5.
// Each row is P25, P50 or P75 in the published column order:
// left extension, right extension, left flexion, right flexion,
// each with a female and male pair of [Nm, Nm/kg].
const groups = [
  {name: "kamppailulajit", table: "S3", rows: [
    [[142.5, 2.2], [232.9, 3.3], [162.1, 2.1], [239.2, 3.2], [92.0, 1.4], [153.1, 1.8], [94.9, 1.4], [148.3, 1.8]],
    [[166.0, 2.5], [254.6, 3.4], [193.3, 2.5], [240.5, 3.3], [104.3, 1.5], [159.5, 2.2], [107.2, 1.5], [156.7, 2.3]],
    [[199.1, 2.7], [313.1, 3.7], [204.5, 3.1], [293.8, 3.7], [116.7, 1.6], [172.3, 2.3], [130.4, 1.7], [169.8, 2.3]],
  ]},
  {name: "teholajit", table: "S2", rows: [
    [[135.7, 2.4], [205.3, 2.8], [130.9, 2.3], [207.3, 2.9], [69.9, 1.3], [107.2, 1.5], [76.3, 1.3], [113.3, 1.6]],
    [[164.9, 2.7], [236.0, 3.1], [162.2, 2.8], [235.3, 3.2], [83.8, 1.4], [127.4, 1.6], [88.0, 1.5], [132.9, 1.7]],
    [[207.8, 3.0], [269.9, 3.5], [207.8, 3.0], [282.8, 3.5], [100.2, 1.6], [151.3, 1.9], [105.5, 1.6], [155.2, 2.0]],
  ]},
  {name: "kestävyys", table: "S1", rows: [
    [[129.5, 2.2], [200.9, 2.8], [133.8, 2.5], [213.1, 2.8], [75.8, 1.2], [111.9, 1.5], [78.3, 1.3], [110.3, 1.5]],
    [[155.0, 2.6], [234.0, 3.1], [162.6, 2.7], [231.1, 3.1], [83.8, 1.3], [119.5, 1.7], [87.5, 1.4], [121.3, 1.7]],
    [[179.0, 2.8], [267.3, 3.4], [186.5, 3.0], [269.2, 3.4], [88.5, 1.5], [136.9, 1.8], [94.7, 1.6], [143.9, 1.8]],
  ]},
  {name: "taitolajit", table: "S5", rows: [
    [[111.7, 2.3], [144.6, 2.1], [108.0, 2.3], [162.2, 2.6], [66.7, 1.3], [101.2, 1.5], [68.4, 1.3], [96.9, 1.5]],
    [[128.2, 2.5], [175.9, 2.7], [129.5, 2.5], [191.4, 2.8], [75.1, 1.4], [113.2, 1.6], [75.7, 1.5], [108.7, 1.7]],
    [[157.6, 2.7], [214.2, 3.1], [158.3, 2.9], [219.2, 3.0], [83.6, 1.6], [118.8, 1.8], [85.3, 1.6], [124.1, 1.8]],
  ]},
];

export const freireReferenceValues = Object.fromEntries(groups.flatMap(({name, table, rows}) =>
  ["Naiset", "Miehet"].map((sex, sexIndex) => {
    function quartiles(column, unit) {
      const [q1, median, q3] = rows.map(row => row[column + sexIndex][unit]);
      return {q1, median, q3};
    }

    function sharedReference(leftColumn, unit) {
      const left = quartiles(leftColumn, unit);
      const right = quartiles(leftColumn + 2, unit);
      return right.median > left.median ? right : left;
    }

    const label = `${sex}, ${name} (Freire)`;
    return [label, {
      label,
      source: `Freire et al. (2025), ${table}.`,
      doi: "10.5114/biolsport.2025.148534",
      note: "Yhteinen viite molemmille jaloille: suurempi mediaani ja saman jalan P25–P75.",
      details: "Biodex System 4 Pro, kons60, viiden toiston suurin huippuvääntö.",
      metrics: {kons60: {
        torqueExt: sharedReference(0, 0),
        bwExt: sharedReference(0, 1),
        torqueFlex: sharedReference(4, 0),
        bwFlex: sharedReference(4, 1),
      }},
    }];
  }),
));
