import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function OverviewPage() {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card className="bg-card/40 ring-1 ring-border/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">CPU</CardTitle>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between">
            <div className="text-2xl font-semibold tracking-tight">--%</div>
            <Badge variant="secondary">polling</Badge>
          </CardContent>
        </Card>

        <Card className="bg-card/40 ring-1 ring-border/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Memory</CardTitle>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between">
            <div className="text-2xl font-semibold tracking-tight">--%</div>
            <Badge variant="secondary">polling</Badge>
          </CardContent>
        </Card>

        <Card className="bg-card/40 ring-1 ring-border/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Disk</CardTitle>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between">
            <div className="text-2xl font-semibold tracking-tight">--%</div>
            <Badge variant="secondary">polling</Badge>
          </CardContent>
        </Card>

        <Card className="bg-card/40 ring-1 ring-border/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Services</CardTitle>
          </CardHeader>
          <CardContent className="flex items-baseline justify-between">
            <div className="text-2xl font-semibold tracking-tight">2/2</div>
            <Badge className="bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-400/25">
              healthy
            </Badge>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2 bg-card/40 ring-1 ring-border/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Host health trend</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px] text-sm text-muted-foreground">
            Chart placeholder (Recharts comes in Phase 3)
          </CardContent>
        </Card>

        <Card className="bg-card/40 ring-1 ring-border/40">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Quick status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <div>CSGO: running</div>
            <div>Discord bot: running</div>
            <div>Tailnet: connected</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

