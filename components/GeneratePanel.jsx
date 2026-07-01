"use client";

import { useState } from "react";
import { Loader2, Save, Copy, Download } from "lucide-react";
import { CONTENT_TYPES, TONES } from "@/lib/options";
import { copyText, downloadTxt } from "@/lib/clientUtils";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import Markdown from "@/components/Markdown";

export default function GeneratePanel({ onSaved }) {
  const [contentType, setContentType] = useState(CONTENT_TYPES[0].value);
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState(TONES[0].value);

  const [output, setOutput] = useState("");
  const [provider, setProvider] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function flash(msg) {
    setNotice(msg);
    setTimeout(() => setNotice(""), 1500);
  }

  async function handleGenerate(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!topic.trim()) {
      setError("Please enter a topic or keyword.");
      return;
    }

    setOutput("");
    setProvider(null);
    setGenerating(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentType, topic, tone }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Generation failed.");
      }

      setProvider(res.headers.get("X-Provider"));
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setOutput(acc);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  }

  async function handleSave() {
    if (!output) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentType, topic, tone, output }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed.");
      flash("Saved to history.");
      onSaved?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Generate content</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Content type</Label>
                <Select value={contentType} onValueChange={setContentType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CONTENT_TYPES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Tone</Label>
                <Select value={tone} onValueChange={setTone}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TONES.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="topic">Topic / keyword</Label>
              <Input
                id="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                maxLength={300}
                placeholder="e.g. benefits of remote work"
              />
            </div>

            <Button type="submit" className="w-full" disabled={generating}>
              {generating && <Loader2 className="animate-spin" />}
              {generating ? "Generating…" : "Generate"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {error && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      {notice && (
        <p className="rounded-md bg-emerald-500/10 px-3 py-2 text-sm text-emerald-600 dark:text-emerald-400">
          {notice}
        </p>
      )}

      {(output || generating) && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-base">Result</CardTitle>
            {provider && (
              <Badge variant={provider === "mock" ? "secondary" : "default"}>
                {provider}
              </Badge>
            )}
          </CardHeader>
          <CardContent>
            {output ? (
              <Markdown>{output}</Markdown>
            ) : (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Generating…
              </p>
            )}
          </CardContent>
          {output && (
            <CardFooter className="gap-2">
              <Button size="sm" onClick={handleSave} disabled={saving || generating}>
                <Save />
                {saving ? "Saving…" : "Save"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => copyText(output).then(() => flash("Copied."))}
              >
                <Copy />
                Copy
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => downloadTxt(topic, output)}
              >
                <Download />
                Export
              </Button>
            </CardFooter>
          )}
        </Card>
      )}
    </div>
  );
}
