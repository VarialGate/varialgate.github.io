// El reproductor de la portada: anima el ejemplo con sus propios ficheros
// (example/caballero.sheet.png y caballero.card.json), sin datos repetidos aquí.
(async () => {
  const box = document.querySelector('.player');
  const canvas = box.querySelector('canvas'), ctx = canvas.getContext('2d');
  const tag = box.querySelector('.event'), table = box.querySelector('.rows');
  const toggle = box.querySelector('.bar button'), count = box.querySelector('.count');
  const card = await (await fetch('example/caballero.card.json')).json();
  const img = new Image();
  img.src = 'example/caballero.sheet.png';
  await img.decode();
  const { w, h } = card.frame, columns = img.width / w;
  canvas.width = w; canvas.height = h;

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
    count.textContent = `Frame ${frame + 1} de ${row.frames}`;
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
  const label = () => { toggle.textContent = playing ? 'Parar' : 'Animar'; };
  function start(r) {
    rows[cur].msEl.concat(rows[cur].evEl).forEach(e => e.classList.remove('on'));
    cur = r; frame = 0;
    rows.forEach((x, i) => { x.tr.classList.toggle('on', i === r); x.button.setAttribute('aria-pressed', i === r); });
    next();
  }
  toggle.onclick = () => { playing = !playing; label(); next(); };
  label();
  start(rows.length - 1);
})().catch(() => document.querySelector(".player").remove());
