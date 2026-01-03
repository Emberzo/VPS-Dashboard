"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function MaintenancePage() {
  const restartM = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/maintenance/restart-dashboard", {
        method: "POST",
      });
      if (!res.ok) throw new Error(await res.text());
    },
    onSuccess: () => toast.success("Restart requested"),
    onError: (e) => toast.error(`Failed: ${(e as Error).message}`),
  });

  return (
    <div className="flex flex-col gap-4">
      <Card className="bg-card/40 ring-1 ring-border/40">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Maintenance</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={() => restartM.mutate()}
            disabled={restartM.isPending}
          >
            Restart dashboard
          </Button>
          <Button variant="secondary" disabled>
            Deploy latest (Phase 6/7)
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

