function envFlag(name: string, defaultValue: boolean): boolean {
  const v = process.env[name];
  if (v === undefined) return defaultValue;
  return v === "1" || v.toLowerCase() === "true";
}

export const DASHBOARD_READONLY = envFlag("DASHBOARD_READONLY", false);
export const DASHBOARD_ENABLE_SYSTEMD = envFlag("DASHBOARD_ENABLE_SYSTEMD", true);
export const DASHBOARD_ENABLE_MAINTENANCE = envFlag(
  "DASHBOARD_ENABLE_MAINTENANCE",
  false,
);

export const DASHBOARD_SERVICE_NAME =
  process.env.DASHBOARD_SERVICE_NAME ?? "vps-dashboard";
