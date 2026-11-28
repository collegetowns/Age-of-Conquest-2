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

  return { get, palette: data.palette };
}
