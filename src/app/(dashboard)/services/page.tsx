import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function ServicesPage() {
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
              <TableRow>
                <TableCell className="font-medium">csgo.service</TableCell>
                <TableCell>
                  <Badge className="bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-400/25">
                    running
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="secondary" disabled>
                    Restart (Phase 4)
                  </Button>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">discord-bot.service</TableCell>
                <TableCell>
                  <Badge className="bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-400/25">
                    running
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="secondary" disabled>
                    Restart (Phase 4)
                  </Button>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

