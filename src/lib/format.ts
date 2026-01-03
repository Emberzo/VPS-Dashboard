export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes)) return "--";
  const abs = Math.abs(bytes);
  const units = ["B", "KB", "MB", "GB", "TB", "PB"];
  let u = 0;
  let n = abs;
  while (n >= 1024 && u < units.length - 1) {
    n /= 1024;
    u += 1;
  }
  const sign = bytes < 0 ? "-" : "";
  const value = u === 0 ? Math.round(n).toString() : n.toFixed(1);
  return `${sign}${value} ${units[u]}`;
}

export function formatPct(pct: number): string {
  if (!Number.isFinite(pct)) return "--";
  return `${Math.round(pct)}%`;
}

export function formatUptime(seconds: number): string {
  if (!Number.isFinite(seconds)) return "--";
  const s = Math.max(0, Math.floor(seconds));
  const days = Math.floor(s / 86400);
  const hours = Math.floor((s % 86400) / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

