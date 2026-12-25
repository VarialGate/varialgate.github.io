// El reproductor de la portada: anima el ejemplo con sus propios ficheros
// (la hoja y los datos de example/), sin repetirlos aquí. Los textos, en los
// data-* de .player, según el idioma de la página.
(async () => {
  const base = new URL('example/', document.currentScript.src);
  const box = document.querySelector('.player');
  const canvas = box.querySelector('canvas'), ctx = canvas.getContext('2d');
  const tag = box.querySelector('.event'), table = box.querySelector('.rows');
  const toggle = box.querySelector('.bar button'), count = box.querySelector('.count');
  const card = await (await fetch(new URL(`${box.dataset.card}.card.json`, base))).json();
  const img = new Image();
  img.src = new URL('caballero.sheet.png', base);
  await img.decode();
  const { w, h } = card.frame, columns = img.width / w;
  canvas.width = w; canvas.height = h;

  // Las cotas, en píxeles del dibujo: el frame, el pivote y el cuerpo quieto.
  // El cuerpo se mide en idle (sección 5.3), así que solo se enseña ahí.
  const svg = box.querySelector('.stage svg'), { body: b, pivot: v } = card, px = v.x + .5, py = v.y + .5;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.innerHTML = `
    <path class="frame" d="M0 0H${w}V${h}H0Z"/>
    <path d="M0-3.4v1.8M${w}-3.4v1.8M0-2.5H${w / 2 - 7.5}M${w / 2 + 7.5}-2.5H${w}"/>
    <path d="M-3.4 0h1.8M-3.4 ${h}h1.8M-2.5 0V${h / 2 - 7.5}M-2.5 ${h / 2 + 7.5}V${h}"/>
    <g class="body"><path d="M${b.x} ${b.y}h${b.w}v${b.h}h${-b.w}Z"/>
    <text x="${b.x + b.w + 1}" y="${b.y + 1.6}">BODY ${b.w}×${b.h}</text></g>
    <path d="M${px - 3} ${py}h6M${px} ${py - 3}V${h + 3.4}h2"/>
    <text x="${w / 2}" y="-1.75" text-anchor="middle">WIDTH ${w}</text>
    <text transform="translate(-1.75 ${h / 2}) rotate(-90)" text-anchor="middle">HEIGHT ${h}</text>
    <text x="${px + 2.8}" y="${h + 4.1}">PIVOT ${v.x},${v.y}</text>`;

  // Los frames de una fila son las celdas con dibujo.
  const probe = document.createElement('canvas');
  probe.width = img.width; probe.height = img.height;
  const p = probe.getContext('2d');
  p.drawImage(img, 0, 0);
  const drawn = (c, r) => p.getImageData(c * w, r * h, w, h).data.some((v, i) => i % 4 === 3 && v);
  const rows = card.rows.map((row, r) => {
    let frames = 0;
    while (frames < columns && drawn(frames, r)) frames++;
    const ms = Array.isArray(row.ms) ? row.ms : Array(frames).fill(row.ms);
    const events = Object.entries(row.events || {}).flatMap(([n, at]) => at.map(f => [n.toUpperCase(), f]))
      .sort((a, b) => a[1] - b[1]);
    return { ...row, frames, ms, events, listed: Array.isArray(row.ms) ? row.ms : [row.ms] };
  });

  const el = (name, text, cls) => {
    const e = document.createElement(name);
    if (text !== undefined) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  };
  const cell = (tr, parts, cls) => {
    const td = tr.appendChild(el('td', undefined, cls)), span = td.appendChild(el('span'));
    parts.forEach((x, i) => { if (i) span.append(' '); span.append(x); });
  };
  rows.forEach((row, r) => {
    const tr = row.tr = table.appendChild(el('tr'));
    const b = tr.appendChild(el('td')).appendChild(el('button', row.name.toUpperCase()));
    b.type = 'button';
    b.onclick = () => start(r);
    row.button = b;
    cell(tr, [String(row.frames)], 'opt');
    row.msEl = row.listed.map(v => el('b', v));
    cell(tr, row.msEl);
    cell(tr, [row.loop.toUpperCase()], 'opt');
    row.evEl = row.events.map(([n, f]) => el('b', `${n}:${f}`));
    cell(tr, row.evEl.length ? row.evEl : ['-']);
  });
  const head = table.appendChild(el('tr'));
  ['NAME', 'FRAMES', 'MS/FRAME', 'PLAY', 'EVENTS'].forEach((t, i) => head.append(el('th', t, i === 1 || i === 3 ? 'opt' : '')));

  let cur = 0, frame = 0, timer, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const draw = () => {
    const row = rows[cur];
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, frame * w, cur * h, w, h, 0, 0, w, h);
    count.textContent = box.dataset.count.replace('{n}', frame + 1).replace('{t}', row.frames);
    row.msEl.forEach((e, i) => e.classList.toggle('on', row.msEl.length > 1 && i === frame));
    const now = row.events.filter(e => e[1] === frame + 1).map(e => e[0]);
    row.evEl.forEach((e, i) => e.classList.toggle('on', row.events[i][1] === frame + 1));
    tag.textContent = now.join(' ');
    tag.classList.toggle('on', now.length > 0);
  };
  const next = () => {
    clearTimeout(timer);
    draw();
    if (!playing) return;
    const row = rows[cur], last = frame === row.frames - 1;
    // ONCE se queda en el último frame; aquí, un segundo, y vuelve a empezar.
    timer = setTimeout(() => { frame = (frame + 1) % row.frames; next(); }, row.ms[frame] + (last && row.loop === 'once' ? 1000 : 0));
  };
  const label = () => { toggle.textContent = playing ? box.dataset.stop : box.dataset.play; };
  function start(r) {
    rows[cur].msEl.concat(rows[cur].evEl).forEach(e => e.classList.remove('on'));
    cur = r; frame = 0;
    svg.querySelector('.body').style.display = rows[r].name === 'idle' ? '' : 'none';
    rows.forEach((x, i) => { x.tr.classList.toggle('on', i === r); x.button.setAttribute('aria-pressed', i === r); });
    next();
  }
  toggle.onclick = () => { playing = !playing; label(); next(); };
  label();
  start(Math.max(0, rows.findIndex(r => r.name === 'walk')));
})().catch(() => document.querySelector('.player').remove());
