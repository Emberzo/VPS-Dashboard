import type { UnitName } from "./schemas";

export type HostMetrics = {
  at: string; // ISO timestamp
  uptimeSeconds: number;
  cpu: {
    usagePct: number; // 0-100
  };
  memory: {
    totalBytes: number;
    availableBytes: number;
    usedBytes: number;
    usedPct: number; // 0-100
  };
  disk: {
    mount: string;
    totalBytes: number;
    usedBytes: number;
    availableBytes: number;
    usedPct: number; // 0-100
  };
};

export type SystemdUnitStatus = {
  name: UnitName;
  load: string;
  active: string;
  sub: string;
  description?: string;
};

export type SystemdUnitsResponse = {
  units: SystemdUnitStatus[];
};

export type LogsResponse = {
  unit: UnitName;
  lines: string[];
};

export type TailscaleStatusResponse = {
  self: {
    online: boolean;
    hostname?: string;
    tailnetName?: string;
  };
  serveUrl?: string;
};