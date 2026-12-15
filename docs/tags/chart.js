(function () {
  if (customElements.get('nb-chart')) return;

  // Horizontal tangents at extrema prevent the curve from overshooting the data.
  function curve(points) {
    const slopes = points.slice(1).map((p, i) =>
      (p.y - points[i].y) / (p.x - points[i].x)
    );
    const tangent = [slopes[0]];
    for (let i = 1; i < slopes.length; i++) {
      const a = slopes[i - 1], b = slopes[i];
      tangent.push(a * b > 0 ? 2 * a * b / (a + b) : 0);
    }
    tangent.push(slopes[slopes.length - 1]);

    let path = 'M0 ' + points[0].y;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const dx = (b.x - a.x) / 3;
      path += ` C${a.x + dx} ${a.y + tangent[i - 1] * dx} ${b.x - dx} ${b.y - tangent[i] * dx} ${b.x} ${b.y}`;
    }
    return path;
  }

  function element(doc, tag, className, text) {
    const node = doc.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function colorOf(node) {
    const color = node.getAttribute('color');
    return color && CSS.supports('color', color) ? color : '';
  }

  function numberFormat(chart, options) {
    const lang = chart.closest('[lang]')?.lang || document.documentElement.lang || undefined;
    try {
      return new Intl.NumberFormat(lang, options);
    } catch {
      return new Intl.NumberFormat(undefined, options);
    }
  }

  function formatter(chart) {
    const unit = chart.getAttribute('unit');
    const format = numberFormat(chart, { maximumFractionDigits: 2 });
    return n => format.format(n) + (unit ? ' ' + unit : '');
  }

  // These lists use the same CSS as the standalone HTML examples.
  function bars({ doc, type, samples, min, max, value }) {
    const list = element(doc, 'ul');
    list.setAttribute('chart', type);
    list.style.setProperty('--max', max - min);
    for (const sample of samples) {
      const item = element(doc, 'li', '', sample.label + ' ');
      item.tabIndex = 0;
      item.style.setProperty('--value', sample.number - min);
      if (sample.color) item.style.setProperty('--chart-color', sample.color);
      item.append(element(doc, 'strong', '', value(sample.number)));
      list.append(item);
    }
    return list;
  }

  const palette = ['var(--chart-color, var(--primary-color))', '#bca4ff', '#ff857b', '#76d9a6', '#81caff', '#ffa45e'];

  // The slice and its key share one focus target, even in a script-free preview.
  function slice(doc, start, end) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = doc.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', 'nb-slice');
    const angle = turn => (turn * 2 - .5) * Math.PI;
    const point = (turn, radius) =>
      [50 + Math.cos(angle(turn)) * radius, 50 + Math.sin(angle(turn)) * radius].join(' ');
    // Two arcs per edge also handle a single non-zero slice spanning 360°.
    const mid = (start + end) / 2;
    const d = `M${point(start, 49)} A49 49 0 0 1 ${point(mid, 49)} A49 49 0 0 1 ${point(end, 49)}
      L${point(end, 32)} A32 32 0 0 0 ${point(mid, 32)} A32 32 0 0 0 ${point(start, 32)} Z`;
    const hit = doc.createElementNS(ns, 'path');
    hit.setAttribute('d', d);
    // Keep hit testing stationary when the visible slice lifts.
    svg.append(hit, hit.cloneNode());
    svg.style.setProperty('--slice-offset', `${6 * Math.cos(angle(mid))}px ${6 * Math.sin(angle(mid))}px`);
    return svg;
  }

  function donut({ chart, doc, samples, min, max, value }) {
    const view = element(doc, 'div', 'nb-donut');
    const ring = element(doc, 'div');
    ring.setAttribute('chart', 'donut');
    view.append(ring);
    if (samples.length === 1) {
      ring.tabIndex = 0;
      const sample = samples[0];
      ring.style.setProperty('--max', max - min);
      ring.style.setProperty('--value', sample.number - min);
      if (sample.color) ring.style.setProperty('--chart-color', sample.color);
      const progress = Math.round((sample.number - min) / (max - min) * 100);
      ring.append(element(doc, 'strong', '', chart.hasAttribute('unit') ? value(sample.number) : progress + '%'));
      view.append(element(doc, 'span', 'nb-donut-label', sample.label));
      return view;
    }

    const total = samples.reduce((sum, sample) => sum + sample.number, 0);
    if (!Number.isFinite(total) || samples.some(sample => sample.number < 0)) return;
    const percent = numberFormat(chart, { style: 'percent', maximumFractionDigits: 1 });
    const legend = element(doc, 'ul', 'nb-legend');
    const segments = [];
    let sum = 0;
    samples.forEach((sample, i) => {
      const color = sample.color || palette[i % palette.length];
      const row = element(doc, 'li', '', sample.label);
      row.tabIndex = 0;
      row.style.setProperty('--segment-color', color);
      const amount = value(sample.number);
      const detail = element(doc, 'span', 'nb-donut-detail');
      const detailValue = element(doc, 'b', '', amount);
      detailValue.setAttribute('aria-hidden', 'true');
      detail.append(detailValue, element(doc, 'small', '', percent.format(total ? sample.number / total : 0)));
      row.append(element(doc, 'strong', '', amount), detail);
      if (sample.number > 0) {
        const start = sum / total;
        sum += sample.number;
        segments.push(`${color} ${start}turn ${sum / total}turn`);
        const divider = element(doc, 'span', 'nb-divider');
        divider.style.transform = 'rotate(' + start + 'turn)';
        ring.append(divider);
        row.append(slice(doc, start, sum / total));
      }
      legend.append(row);
    });
    ring.style.background = total ? 'conic-gradient(' + segments.join(', ') + ')' : 'var(--none-color)';
    const center = element(doc, 'strong');
    const totalLabel = element(doc, 'span', 'nb-donut-total', value(total));
    totalLabel.prepend(element(doc, 'small', '', 'Total'));
    center.append(totalLabel);
    ring.append(center);
    view.append(legend);
    return view;
  }

  function area({ chart, doc, samples, min, max, value }) {
    const range = samples[samples.length - 1].x - samples[0].x;
    if (!(range > 0) || !Number.isFinite(range)) return;
    const percent = x => Math.max(0, Math.min(100, (x - samples[0].x) * 100 / range));
    const points = samples.map(sample => ({
      x: percent(sample.x),
      y: 100 - (sample.number - min) * 100 / (max - min)
    }));
    if (points.some(({ x, y }, i) => !Number.isFinite(x + y) || (i && x <= points[i - 1].x))) return;

    const plot = element(doc, 'div', 'nb-plot');
    for (const source of chart.querySelectorAll(':scope > mark[from][to]')) {
      const left = percent(Number(source.getAttribute('from')));
      const right = percent(Number(source.getAttribute('to')));
      if (!(right > left)) continue;
      const band = element(doc, 'mark');
      band.style.left = left + '%';
      band.style.width = (right - left) + '%';
      band.append(element(doc, 'span', 'nb-band-title', source.textContent));
      plot.append(band);
    }

    const svg = doc.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    const path = doc.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', curve(points) + ' V100 H0 Z');
    svg.append(path);
    plot.append(svg);

    for (const source of chart.querySelectorAll(':scope > span[x]')) {
      const x = Number(source.getAttribute('x'));
      if (!Number.isFinite(x) || x < samples[0].x || x > samples[samples.length - 1].x) continue;
      const marker = source.cloneNode(true);
      marker.style.left = percent(x) + '%';
      plot.append(marker);
    }

    samples.forEach(({ source, label, number, color }, i) => {
      const el = element(doc, 'span', 'nb-sample');
      const { x, y } = points[i];
      el.style.left = x + '%';
      el.style.setProperty('--point-y', y + '%');
      const pointColor = color || source.style.getPropertyValue('--point-color');
      if (pointColor) el.style.setProperty('--point-color', pointColor);
      el.tabIndex = 0;
      if (source.hasAttribute('label') && (source.textContent.trim() || source.children.length)) {
        plot.classList.add('nb-has-header');
        const header = element(doc, 'span', 'nb-header');
        header.append(...source.cloneNode(true).childNodes);
        el.append(header);
      }
      const caption = element(doc, 'span', 'nb-reading', value(number));
      if (source.hasAttribute('note')) {
        el.setAttribute('note', '');
        el.toggleAttribute('below', source.hasAttribute('below'));
        caption.prepend(element(doc, 'strong', '', source.getAttribute('note')));
      }
      el.append(element(doc, 'span', 'nb-tick', label), caption);
      plot.append(el);
    });
    return plot;
  }

  const renderers = { columns: bars, bars, area, donut };

  class NbChart extends HTMLElement {
    connectedCallback() {
      this.observer = new MutationObserver(() => this.update());
      this.update();
    }

    disconnectedCallback() {
      this.observer.disconnect();
    }

    update() {
      this.observer.disconnect();
      NbChart.render(this);
      this.observer.observe(this, {
        attributes: true, characterData: true, childList: true, subtree: true
      });
    }

    // Keep the original data nodes intact. The playground also calls this on inert HTML.
    static render(chart) {
      chart.querySelector(':scope > .nb-chart-view')?.remove();
      const type = chart.getAttribute('chart');
      if (!Object.hasOwn(renderers, type)) return;
      const samples = Array.from(chart.querySelectorAll(':scope > data'), (source, i) => {
        const x = Number(source.getAttribute('x') ?? i);
        return {
          source, x, color: colorOf(source),
          label: source.getAttribute('label') || source.textContent.trim() || String(x),
          number: source.value?.trim() ? Number(source.value) : NaN
        };
      });
      if (!samples.length || samples.some(s => !Number.isFinite(s.number))) return;
      const min = Number(chart.getAttribute('min') || 0);
      const max = Number(chart.getAttribute('max') || 100);
      if (type !== 'donut' || samples.length === 1) {
        if (!(max > min) || !Number.isFinite(max - min)) return;
        if (samples.some(s => s.number < min || s.number > max)) return;
      }
      const view = renderers[type]({
        chart, doc: chart.ownerDocument, type, samples, min, max, value: formatter(chart)
      });
      if (!view) return;
      const color = colorOf(chart);
      if (color) view.style.setProperty('--chart-color', color);
      view.classList.add('nb-chart-view');
      chart.append(view);
    }
  }
  customElements.define('nb-chart', NbChart);
})();
