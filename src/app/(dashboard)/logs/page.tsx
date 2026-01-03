import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function LogsPage() {
  return (
    <div className="flex flex-col gap-4">
      <Card className="bg-card/40 ring-1 ring-border/40">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Logs</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="csgo">
            <TabsList>
              <TabsTrigger value="csgo">CSGO</TabsTrigger>
              <TabsTrigger value="bot">Discord bot</TabsTrigger>
            </TabsList>
            <TabsContent value="csgo" className="mt-3 text-sm text-muted-foreground">
              Log viewer placeholder (Phase 5)
            </TabsContent>
            <TabsContent value="bot" className="mt-3 text-sm text-muted-foreground">
              Log viewer placeholder (Phase 5)
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}

