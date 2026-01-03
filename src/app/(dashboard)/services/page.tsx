"use client";

import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { SystemdUnitsResponse, SystemdUnitStatus } from "@/lib/api-types";
import { httpGetJson } from "@/lib/http";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export default function ServicesPage() {
  const [confirm, setConfirm] = React.useState<{
    open: boolean;
    unit?: string;
    action?: "start" | "stop" | "restart";
  }>({ open: false });

  const qc = useQueryClient();

  const unitsQ = useQuery({
    queryKey: ["systemd-units"],
    queryFn: () => httpGetJson<SystemdUnitsResponse>("/api/systemd/units"),
    refetchInterval: 3000,
  });

  const actionM = useMutation({
    mutationFn: async (vars: { unit: string; action: "start" | "stop" | "restart" }) => {
      const res = await fetch(`/api/systemd/${encodeURIComponent(vars.unit)}/${vars.action}`, {
        method: "POST",
      });
      if (!res.ok) throw new Error(await res.text());
    },
    onSuccess: async () => {
      toast.success("Action sent");
      setConfirm({ open: false });
      await qc.invalidateQueries({ queryKey: ["systemd-units"] });
    },
    onError: (err) => toast.error(`Failed: ${(err as Error).message}`),
  });

  const statusBadge = (u: SystemdUnitStatus) => {
    const ok = u.active === "active";
    if (ok) {
      return (
        <Badge className="bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-400/25">
          {u.active}/{u.sub}
        </Badge>
      );
    }
    return (
      <Badge className="bg-amber-500/15 text-amber-200 ring-1 ring-amber-400/25">
        {u.active}/{u.sub}
      </Badge>
    );
  };

  const units = unitsQ.data?.units ?? [];

  return (
    <div className="flex flex-col gap-4">
      <Card className="bg-card/40 ring-1 ring-border/40">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Services</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {units.map((u) => (
                <TableRow key={u.name}>
                  <TableCell className="font-medium">
                    <div className="flex flex-col">
                      <span>{u.name}</span>
                      {u.description ? (
                        <span className="text-xs text-muted-foreground">
                          {u.description}
                        </span>
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell>{statusBadge(u)}</TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex gap-2">
                      <Button
                        variant="secondary"
                        onClick={() =>
                          setConfirm({ open: true, unit: u.name, action: "restart" })
                        }
                        disabled={actionM.isPending}
                      >
                        Restart
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() =>
                          setConfirm({ open: true, unit: u.name, action: "stop" })
                        }
                        disabled={actionM.isPending}
                      >
                        Stop
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() =>
                          setConfirm({ open: true, unit: u.name, action: "start" })
                        }
                        disabled={actionM.isPending}
                      >
                        Start
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {unitsQ.isError ? (
            <div className="mt-3 text-sm text-destructive">
              Failed to load units: {(unitsQ.error as Error).message}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Dialog
        open={confirm.open}
        onOpenChange={(open) => setConfirm((s) => ({ ...s, open }))}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm action</DialogTitle>
            <DialogDescription>
              {confirm.action} <span className="font-medium">{confirm.unit}</span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="secondary"
              onClick={() => setConfirm({ open: false })}
              disabled={actionM.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!confirm.unit || !confirm.action) return;
                actionM.mutate({ unit: confirm.unit, action: confirm.action });
              }}
              disabled={!confirm.unit || !confirm.action || actionM.isPending}
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

