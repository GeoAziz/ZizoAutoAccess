"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { summarizeAccessLogs } from "@/ai/flows/summarize-access-logs";
import { Loader2, AlertTriangle, CheckCircle2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function SecurityPage() {
  const [logs, setLogs] = useState("");
  const [result, setResult] = useState<{ summary: string; anomalies: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const sampleLog = `[2024-07-28 10:00:00] INFO: User 'john.d@example.com' logged in successfully from IP 192.168.1.1.
[2024-07-28 10:05:12] INFO: User 'jane.s@example.com' accessed resource '/dashboard'.
[2024-07-28 10:15:30] WARN: Failed login attempt for user 'admin' from IP 10.0.0.5.
[2024-07-28 10:15:32] WARN: Failed login attempt for user 'admin' from IP 10.0.0.5.
[2024-07-28 10:15:35] WARN: Failed login attempt for user 'admin' from IP 10.0.0.5.
[2024-07-28 10:15:40] ALERT: Multiple failed login attempts detected for user 'admin'. Account locked.
[2024-07-28 11:30:00] INFO: User 'sam.w@example.com' subscription expired. Access revoked.`;

  async function handleAnalyzeLogs() {
    if (!logs.trim()) {
      toast({
        title: "No Logs Provided",
        description: "Please paste some logs to analyze.",
        variant: "destructive",
      });
      return;
    }
    setIsLoading(true);
    setResult(null);
    try {
      const analysis = await summarizeAccessLogs({ logs });
      setResult(analysis);
    } catch (error) {
      console.error("Error analyzing logs:", error);
      toast({
        title: "Analysis Failed",
        description: "Could not analyze the logs. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tighter">Security Log Analyzer</h1>
        <p className="text-muted-foreground">
          Use AI to summarize access logs and detect unusual activity.
        </p>
      </header>

      <div className="grid md:grid-cols-2 gap-8 items-start">
        <Card className="bg-card/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Paste Access Logs</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Paste your access logs here..."
              value={logs}
              onChange={(e) => setLogs(e.target.value)}
              className="h-96 resize-none font-mono text-xs"
            />
            <div className="flex justify-between items-center">
                <Button variant="ghost" size="sm" onClick={() => setLogs(sampleLog)}>
                  Load Sample Logs
                </Button>
                <Button onClick={handleAnalyzeLogs} disabled={isLoading} className="neon-glow-hover">
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Analyze Logs
                </Button>
            </div>
          </CardContent>
        </Card>
        
        <div className="space-y-8">
            {isLoading && (
                 <Card className="flex items-center justify-center p-16 bg-card/50 backdrop-blur-sm">
                    <div className="flex flex-col items-center gap-4">
                        <Loader2 className="h-12 w-12 animate-spin text-accent" />
                        <p className="text-muted-foreground">Analyzing patterns...</p>
                    </div>
                 </Card>
            )}
            {result && (
              <>
                <Card className="bg-card/50 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-muted-foreground" />
                        Log Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{result.summary}</p>
                  </CardContent>
                </Card>
                <Card className="border-amber-500/50 bg-amber-900/10 backdrop-blur-sm">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-amber-400">
                      <AlertTriangle className="h-5 w-5" />
                      Detected Anomalies
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-amber-300 font-mono whitespace-pre-wrap">{result.anomalies}</p>
                  </CardContent>
                </Card>
              </>
            )}
        </div>
      </div>
    </div>
  );
}
