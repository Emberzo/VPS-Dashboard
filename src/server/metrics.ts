import os from "node:os";
import { readFile } from "node:fs/promises";
import { statfs } from "node:fs/promises";

type CpuSample = {
  idle: number;
  total: number;
};

async function readProcStat(): Promise<CpuSample> {
  const raw = await readFile("/proc/stat", "utf8");
  const cpuLine = raw.split("\n").find((l) => l.startsWith("cpu "));
  if (!cpuLine) throw new Error("Missing cpu line in /proc/stat");
  const parts = cpuLine.trim().split(/\s+/).slice(1).map(Number);
  const [user, nice, system, idle, iowait, irq, softirq, steal] = parts;
  const idleAll = (idle ?? 0) + (iowait ?? 0);
  const nonIdle =
    (user ?? 0) +
    (nice ?? 0) +
    (system ?? 0) +
    (irq ?? 0) +
    (softirq ?? 0) +
    (steal ?? 0);
  return { idle: idleAll, total: idleAll + nonIdle };
}

export async function getCpuUsagePct(): Promise<number> {
  const a = await readProcStat();
  await new Promise((r) => setTimeout(r, 250));
  const b = await readProcStat();
  const idle = b.idle - a.idle;
  const total = b.total - a.total;
  if (total <= 0) return 0;
  const usage = 1 - idle / total;
  return Math.max(0, Math.min(100, usage * 100));
}

type MemInfo = {
  totalBytes: number;
  availableBytes: number;
};

async function readMemInfo(): Promise<MemInfo> {
  const raw = await readFile("/proc/meminfo", "utf8");
  const lines = raw.split("\n");
  const map = new Map<string, number>();
  for (const line of lines) {
    const m = line.match(/^(\w+):\s+(\d+)\s+kB$/);
    if (!m) continue;
    map.set(m[1], Number(m[2]) * 1024);
  }
  const totalBytes = map.get("MemTotal");
  const availableBytes = map.get("MemAvailable") ?? map.get("MemFree");
  if (!totalBytes || !availableBytes) throw new Error("Missing meminfo fields");
  return { totalBytes, availableBytes };
}

export async function getHostMetrics() {
  const at = new Date().toISOString();
  const uptimeSeconds = os.uptime();

  const cpuUsagePct = await getCpuUsagePct();
  const mem = await readMemInfo();
  const usedBytes = Math.max(0, mem.totalBytes - mem.availableBytes);
  const usedPct = mem.totalBytes > 0 ? (usedBytes / mem.totalBytes) * 100 : 0;

  // Disk (root). Uses statvfs via Node's statfs (no shell-out).
  const fsStat = await statfs("/");
  const blockSize = fsStat.bsize;
  const total = fsStat.blocks * blockSize;
  const available = fsStat.bavail * blockSize;
  const used = Math.max(0, total - available);
  const diskUsedPct = total > 0 ? (used / total) * 100 : 0;

  return {
    at,
    uptimeSeconds,
    cpu: { usagePct: cpuUsagePct },
    memory: {
      totalBytes: mem.totalBytes,
      availableBytes: mem.availableBytes,
      usedBytes,
      usedPct: Math.max(0, Math.min(100, usedPct)),
    },
    disk: {
      mount: "/",
      totalBytes: total,
      usedBytes: used,
      availableBytes: available,
      usedPct: Math.max(0, Math.min(100, diskUsedPct)),
    },
  };
}

