import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function MaintenancePage() {
  return (
    <div className="flex flex-col gap-4">
      <Card className="bg-card/40 ring-1 ring-border/40">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Maintenance</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button variant="secondary" disabled>
            Restart dashboard (Phase 6)
          </Button>
          <Button variant="secondary" disabled>
            Deploy latest (Phase 6/7)
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

