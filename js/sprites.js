// Turns the letter-grid sprites in data/sprites.json into small canvases.
// Each sprite is cached per tint color, so civ-colored sprites (letter X) are cheap to reuse.

export async function loadSprites(url) {
  const data = await (await fetch(url)).json();
  const cache = new Map();

  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const c = v => Math.max(0, Math.min(255, Math.round(v * f))).toString(16).padStart(2, '0');
    return '#' + c(n >> 16) + c((n >> 8) & 255) + c(n & 255);
  }

  function get(name, tint) {
    const key = name + '|' + (tint || '');
    if (cache.has(key)) return cache.get(key);
    const grid = data.sprites[name];
    if (!grid) throw new Error('Unknown sprite: ' + name);
    const cv = document.createElement('canvas');
    cv.width = grid[0].length; cv.height = grid.length;
    const ctx = cv.getContext('2d');
    grid.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.') continue;
        let col = data.palette[ch];
        if (tint && ch === 'X') col = tint;
        if (tint && ch === 'x') col = shade(tint, 0.65);
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(x, y, 1, 1);
      }
    });
    cache.set(key, cv);
    return cv;
  }

  // A copy with a 1-pixel dark outline around every opaque pixel, for cut-out units.
  function outlined(name, tint) {
    const key = 'o|' + name + '|' + (tint || '');
    if (cache.has(key)) return cache.get(key);
    const src = get(name, tint), w = src.width + 2, h = src.height + 2;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d');
    const sil = document.createElement('canvas'); sil.width = src.width; sil.height = src.height;
    const sctx = sil.getContext('2d'); sctx.drawImage(src, 0, 0); sctx.globalCompositeOperation = 'source-in'; sctx.fillStyle = '#141414'; sctx.fillRect(0, 0, sil.width, sil.height);
    [[0, 1], [2, 1], [1, 0], [1, 2], [0, 0], [2, 2], [0, 2], [2, 0]].forEach(([x, y]) => ctx.drawImage(sil, x, y));
    ctx.drawImage(src, 1, 1);
    cache.set(key, cv);
    return cv;
  }

  return { get, outlined, palette: data.palette };
}
