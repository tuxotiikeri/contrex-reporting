export const metricSource = (set, protocol, metric) => set?.metricSources?.[protocol]?.[metric] ?? set?.protocolSources?.[protocol] ?? set;
const sourceId = source => source?.id ?? source?.doi ?? source?.source;

// One citation can serve several protocols; numbering is stable throughout
// the document and tied to publications rather than left/right measurements.
export function referenceCitations(set, protocols = Object.keys(set?.metrics ?? {})) {
  const citations = [];
  for (const protocol of protocols) for (const metric of Object.keys(set?.metrics?.[protocol] ?? {})) {
    const source = metricSource(set, protocol, metric);
    if (!source?.source) continue;
    let citation = citations.find(item => item.id === sourceId(source));
    if (!citation) {
      citation = {id: sourceId(source), marker: "*".repeat(citations.length + 1), source, protocols: []};
      citations.push(citation);
    }
    if (!citation.protocols.includes(protocol)) citation.protocols.push(protocol);
  }
  return citations;
}

export function referenceMarker(set, protocol, metric, citations = []) {
  const id = sourceId(metricSource(set, protocol, metric));
  return citations.find(item => item.id === id)?.marker ?? "";
}

export function referenceCitationText(citation, translate = value => value) {
  const source = citation.source;
  return `${citation.marker} ${translate(source.source)}${source.doi ? ` DOI: ${source.doi}` : ""}${source.note ? ` ${translate(source.note)}` : ""}`;
}
