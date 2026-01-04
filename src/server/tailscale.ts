import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  let t: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, rej) => {
    t = setTimeout(() => rej(new Error("Timed out")), ms);
  });
  return Promise.race([p, timeout]).finally(() => {
    if (t) clearTimeout(t);
  });
}

type TsSelf = {
  Online?: boolean;
  HostName?: string;
  TailnetName?: string;
};

type TsStatusJson = {
  Self?: TsSelf;
};

type TsServeJson = {
  Web?: Record<string, unknown>;
};

export async function getTailscaleStatus(): Promise<{
  online: boolean;
  hostname?: string;
  tailnetName?: string;
  serveUrl?: string;
}> {
  let status: TsStatusJson | undefined;
  let serve: TsServeJson | undefined;

  try {
    const { stdout } = await withTimeout(
      execFileAsync("tailscale", ["status", "--json"]),
      1500,
    );
    status = JSON.parse(stdout) as TsStatusJson;
  } catch {
    // If tailscale isn't installed/running, report offline.
    return { online: false };
  }

  try {
    const { stdout } = await withTimeout(
      execFileAsync("tailscale", ["serve", "status", "--json"]),
      1500,
    );
    serve = JSON.parse(stdout) as TsServeJson;
  } catch {
    // Serve may be disabled or not configured; that's fine.
  }

  const self = status.Self;
  const online = Boolean(self?.Online);
  const hostname = self?.HostName;
  const tailnetName = self?.TailnetName;

  let serveUrl: string | undefined;
  const webKeys = serve?.Web ? Object.keys(serve.Web) : [];
  // Keys look like: "vps-abbdd911.tailXXXX.ts.net:443"
  const hostPort = webKeys.find((k) => k.includes(".ts.net:"));
  if (hostPort) {
    const host = hostPort.split(":")[0];
    serveUrl = `https://${host}/`;
  }

  return { online, hostname, tailnetName, serveUrl };
}

