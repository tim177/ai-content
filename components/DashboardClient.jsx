"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";
import GeneratePanel from "@/components/GeneratePanel";
import HistoryPanel from "@/components/HistoryPanel";

export default function DashboardClient({ user }) {
  const router = useRouter();
  const [tab, setTab] = useState("generate");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/history");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load history.");
      setHistory(data.items || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  async function handleLogout() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  function handleSaved() {
    loadHistory();
    setTab("history");
  }

  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">AI Content Assistant</h1>
          <p className="text-sm text-muted-foreground">
            Signed in as <span className="font-medium">{user}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ModeToggle />
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut />
            Logout
          </Button>
        </div>
      </header>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="generate">Generate</TabsTrigger>
          <TabsTrigger value="history">
            History{history.length ? ` (${history.length})` : ""}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="generate">
          <GeneratePanel onSaved={handleSaved} />
        </TabsContent>
        <TabsContent value="history">
          <HistoryPanel
            items={history}
            loading={loading}
            error={error}
            onRefresh={loadHistory}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
