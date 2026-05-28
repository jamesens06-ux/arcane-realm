export function fmt(n) {
  if (!isFinite(n) || n < 0) n = 0;
  if (n === 0) return '0';
  if (n < 1e3) return n.toFixed(n < 10 ? 1 : 0);
  const suf = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc'];
  const i = Math.min(Math.floor(Math.log10(n) / 3), suf.length - 1);
  return (n / Math.pow(1000, i)).toFixed(2) + suf[i];
}

export function fmtTime(s) {
  s = Math.ceil(s);
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}
