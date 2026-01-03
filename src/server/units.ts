import { readFile } from "node:fs/promises";
import path from "node:path";

import { UnitNameSchema, type UnitName } from "@/lib/schemas";

type UnitsConfig = { units: UnitName[] };

function parseUnitsConfig(raw: string): UnitsConfig {
  const json = JSON.parse(raw) as unknown;
  if (typeof json !== "object" || json === null) {
    throw new Error("Invalid units config");
  }
  const maybeUnits = (json as Record<string, unknown>).units;
  if (!Array.isArray(maybeUnits)) {
    throw new Error("Invalid units config");
  }
  const units = maybeUnits.map((u) => UnitNameSchema.parse(u));
  return { units };
}

export async function getAllowedUnits(): Promise<UnitName[]> {
  const configPath = path.join(process.cwd(), "config", "units.json");
  const raw = await readFile(configPath, "utf8");
  return parseUnitsConfig(raw).units;
}

