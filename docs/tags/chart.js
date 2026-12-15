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

  class NbChart extends HTMLElement {
    connectedCallback() {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => NbChart.render(this), { once: true });
      } else {
        NbChart.render(this);
      }
    }

    // Also accepts inert markup so the playground can preview without running user scripts.
    static render(chart) {
      if (chart.getAttribute('chart') !== 'area') return;
      const samples = Array.from(chart.querySelectorAll(':scope > data'));
      const min = Number(chart.getAttribute('min') || 0);
      const max = Number(chart.getAttribute('max') || 100);
      if (samples.length < 2 || !(max > min) || !Number.isFinite(max - min)) return;

      const xs = samples.map((el, i) => Number(el.getAttribute('x') ?? i));
      const range = xs[xs.length - 1] - xs[0];
      if (!(range > 0) || !Number.isFinite(range)) return;
      const percent = x => Math.max(0, Math.min(100, (x - xs[0]) * 100 / range));
      const points = samples.map((el, i) => ({
        x: percent(xs[i]),
        y: 100 - (Number(el.value) - min) * 100 / (max - min)
      }));
      if (points.some(({ x, y }, i) => !Number.isFinite(x + y) || y < 0 || y > 100 ||
        !samples[i].value?.trim() || (i && x <= points[i - 1].x))) return;

      const doc = chart.ownerDocument;
      const unit = chart.getAttribute('unit');
      const options = { maximumFractionDigits: 2 };
      let format;
      try {
        format = new Intl.NumberFormat(chart.closest('[lang]')?.lang || document.documentElement.lang || undefined, options);
      } catch {
        format = new Intl.NumberFormat(undefined, options);
      }
      const value = n => format.format(n) + (unit ? ' ' + unit : '');
      const plot = doc.createElement('div');
      plot.className = 'nb-plot';
      const hasHeader = samples.some(el => el.hasAttribute('label') && (el.textContent.trim() || el.children.length));
      if (hasHeader) plot.classList.add('nb-has-header');
      function label(parent, name, text) {
        const span = doc.createElement('span');
        span.className = name;
        span.textContent = text;
        parent.append(span);
        return span;
      }

      for (const band of chart.querySelectorAll(':scope > mark[from][to]')) {
        const left = percent(Number(band.getAttribute('from')));
        const right = percent(Number(band.getAttribute('to')));
        if (!(right > left)) continue;
        band.style.left = left + '%';
        band.style.width = (right - left) + '%';
        const text = band.textContent;
        band.replaceChildren();
        label(band, 'nb-band-title', text);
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

      for (const marker of chart.querySelectorAll(':scope > span[x]')) {
        const x = Number(marker.getAttribute('x'));
        if (!Number.isFinite(x) || x < xs[0] || x > xs[xs.length - 1]) continue;
        marker.style.left = percent(x) + '%';
        plot.append(marker);
      }

      samples.forEach((el, i) => {
        const { x, y } = points[i];
        el.style.left = x + '%';
        el.style.setProperty('--point-y', y + '%');
        el.tabIndex = 0;
        const tick = el.getAttribute('label') || el.textContent.trim() || xs[i];
        if (hasHeader && el.hasAttribute('label')) {
          const header = doc.createElement('span');
          header.className = 'nb-header';
          header.append(...el.childNodes);
          el.append(header);
        } else {
          el.replaceChildren();
        }
        label(el, 'nb-tick', tick);
        const caption = label(el, 'nb-reading', value(el.value));
        if (el.hasAttribute('note')) {
          const title = doc.createElement('strong');
          title.textContent = el.getAttribute('note');
          caption.prepend(title);
        }
        plot.append(el);
      });
      chart.append(plot);
    }
  }
  customElements.define('nb-chart', NbChart);
})();
