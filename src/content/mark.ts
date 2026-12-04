const SVG_NS = 'http://www.w3.org/2000/svg';

function svgElement<K extends keyof SVGElementTagNameMap>(
  doc: Document,
  tagName: K,
): SVGElementTagNameMap[K] {
  return doc.createElementNS(SVG_NS, tagName);
}

/**
 * The original Qriw mark: a white stylized Q whose tail becomes an arrow.
 * The teal background is supplied by the caller so the same mark works on
 * the in-page button and on the toolbar icon.
 */
export function createQriwMark(doc: Document): SVGSVGElement {
  const svg = svgElement(doc, 'svg');
  svg.setAttribute('viewBox', '0 0 64 64');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');

  const ring = svgElement(doc, 'circle');
  ring.setAttribute('cx', '29');
  ring.setAttribute('cy', '29');
  ring.setAttribute('r', '14');
  ring.setAttribute('fill', 'none');
  ring.setAttribute('stroke', '#ffffff');
  ring.setAttribute('stroke-width', '7');

  const tail = svgElement(doc, 'path');
  tail.setAttribute('d', 'M39.5 39.5 51 51 M44 51h7v-7');
  tail.setAttribute('fill', 'none');
  tail.setAttribute('stroke', '#ffffff');
  tail.setAttribute('stroke-width', '6');
  tail.setAttribute('stroke-linecap', 'round');
  tail.setAttribute('stroke-linejoin', 'round');

  svg.append(ring, tail);
  return svg;
}
