"use client";

import { Loader2, RefreshCw, Copy, Download } from "lucide-react";
import { copyText, downloadTxt } from "@/lib/clientUtils";
import {
  Card,
  CardHeader,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Markdown from "@/components/Markdown";

export default function HistoryPanel({ items, loading, error, onRefresh }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {items.length} saved item{items.length === 1 ? "" : "s"}
        </p>
        <Button variant="ghost" size="sm" onClick={onRefresh} disabled={loading}>
          <RefreshCw className={loading ? "animate-spin" : ""} />
          Refresh
        </Button>
      </div>

      {loading ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading…
        </p>
      ) : error ? (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : items.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No saved content yet. Generate something and hit Save.
        </p>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <Card key={item._id}>
              <CardHeader className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">{item.topic}</span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(item.createdAt).toLocaleString()}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Badge variant="secondary">{item.contentType}</Badge>
                  <Badge variant="outline">{item.tone}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <Markdown>{item.output}</Markdown>
              </CardContent>
              <CardFooter className="gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyText(item.output)}
                >
                  <Copy />
                  Copy
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => downloadTxt(item.topic, item.output)}
                >
                  <Download />
                  Export
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
