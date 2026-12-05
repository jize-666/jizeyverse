// Act II scenes are cut into the soil: a jagged pocket below the HUD. Shared by Burjo (II.2) and J&T (II.3).
// Returns the outline in screen px; trace() draws it as a path (clip it, or stroke it as the rim).
export function pocket(W, H, seed = 21) {
  let R = seed; const rnd = () => (R = (R * 16807) % 2147483647) / 2147483647;
  const edge = [], top = 64, bot = H - 6, side = 8;
  for (let x = side; x <= W - side; x += 14) edge.push([x, top + (rnd() - .5) * 12]);
  for (let y = top; y <= bot; y += 18) edge.push([W - side + (rnd() - .5) * 6, y]);
  for (let x = W - side; x >= side; x -= 14) edge.push([x, bot + (rnd() - .5) * 8]);
  for (let y = bot; y >= top; y -= 18) edge.push([side + (rnd() - .5) * 6, y]);
  return edge;
}

export function trace(c, edge) {
  c.beginPath(); edge.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
}

// the pocket's rim: a soft dark edge on the soil
export function rim(c, edge) {
  c.strokeStyle = 'rgba(30,18,10,.85)'; c.lineWidth = 3; trace(c, edge); c.stroke();
}
