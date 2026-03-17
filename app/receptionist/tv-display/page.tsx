"use client";

import { useEffect, useState, useCallback } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import api from "@/lib/api";
import { format } from "date-fns";
import { Monitor, User, Clock, CheckCircle, XCircle, Activity, Loader2, RefreshCw } from "lucide-react";

interface QueueEntry {
  id: string;
  tokenNumber: number;
  status: string;
  appointment?: {
    patient?: { name: string; email?: string };
    timeSlot?: string;
    reason?: string;
  };
  patient?: { name: string; email?: string };
  timeSlot?: string;
  patientName?: string;
}

export default function TVDisplayQueuePage() {
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchQueue = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const date = format(new Date(), "yyyy-MM-dd");
      const response = await api.get(`/queue?date=${date}`);
      setQueue(response.data || []);
    } catch (err) {
      console.error("Failed to fetch queue:", err);
    } finally {
      if (isRefresh) setRefreshing(false);
      else setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQueue();
    const interval = setInterval(() => fetchQueue(true), 15000);
    return () => clearInterval(interval);
  }, [fetchQueue]);

  const getName = (entry: QueueEntry) =>
    entry.appointment?.patient?.name || entry.patient?.name || entry.patientName || "Unknown";

  const getTimeSlot = (entry: QueueEntry) =>
    entry.appointment?.timeSlot || entry.timeSlot || "-";

  const getStatusVariant = (status: string) => {
    const s = status?.toLowerCase().replace("_", "-");
    switch (s) {
      case "waiting": return "secondary";
      case "in-progress": return "warning";
      case "done": return "success";
      case "skipped": return "destructive";
      default: return "outline";
    }
  };

  const getStatusIcon = (status: string) => {
    const s = status?.toLowerCase().replace("_", "-");
    switch (s) {
      case "waiting": return <Clock className="w-4 h-4 mr-2" />;
      case "in-progress": return <Activity className="w-4 h-4 mr-2 animate-pulse" />;
      case "done": return <CheckCircle className="w-4 h-4 mr-2" />;
      case "skipped": return <XCircle className="w-4 h-4 mr-2" />;
      default: return null;
    }
  };

  const sorted = [...queue].sort((a, b) => {
    const order: Record<string, number> = { "waiting": 0, "in-progress": 1, "in_progress": 1, "done": 2, "skipped": 3 };
    const oa = order[a.status?.toLowerCase()] ?? 4;
    const ob = order[b.status?.toLowerCase()] ?? 4;
    if (oa !== ob) return oa - ob;
    return a.tokenNumber - b.tokenNumber;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight mb-2 flex items-center gap-2">
              <Monitor className="h-8 w-8 text-primary" />
              TV Display - Queue
            </h2>
            <p className="text-muted-foreground">
              Live queue for {format(new Date(), "MMMM do, yyyy")}. Auto-refreshes every 15s.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => fetchQueue(true)}
            disabled={loading || refreshing}
            className="gap-2 shrink-0"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        <Card className="border-primary/10 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <Monitor className="h-5 w-5 text-primary" />
              Today's Queue
            </CardTitle>
            <CardDescription>{queue.length} patients total</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="text-center w-[80px]">Token</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Time Slot</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-10">
                        <div className="flex justify-center flex-col items-center text-muted-foreground space-y-4">
                          <Loader2 className="h-8 w-8 animate-spin text-primary" />
                          <span>Loading queue...</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : queue.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-10 text-muted-foreground">
                        No patients in queue today.
                      </TableCell>
                    </TableRow>
                  ) : (
                    sorted.map((entry) => (
                      <TableRow key={entry.id}>
                        <TableCell className="text-center">
                          <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary font-bold text-lg">
                            {entry.tokenNumber}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center border">
                              <User className="w-4 h-4 text-muted-foreground" />
                            </div>
                            <span className="font-medium">{getName(entry)}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5 font-medium text-primary">
                            <Clock className="w-3.5 h-3.5" />
                            {getTimeSlot(entry)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={getStatusVariant(entry.status)} className="capitalize px-3 py-1 text-xs">
                            {getStatusIcon(entry.status)}
                            {entry.status?.replace("_", " ").replace("-", " ")}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
