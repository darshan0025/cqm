"use client";

import { useEffect, useState, useCallback } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { Label } from "@/components/ui/label";
import api from "@/lib/api";
import { format } from "date-fns";
import { ClipboardList, User, Clock, CheckCircle, XCircle, Activity, Loader2, Users } from "lucide-react";

interface QueueEntry {
  id: string;
  tokenNumber: number;
  status: string;
  appointment: {
    id: string;
    reason: string;
    timeSlot: string;
    patient: {
      name: string;
      email: string;
    }
  };
}

export default function ReceptionistQueuePage() {
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchQueue = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get(`/queue?date=${date}`);
      setQueue(response.data);
    } catch (err: any) {
      setError("Failed to load queue. Please check the date format or try again.");
      console.error(err);
      setQueue([]);
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    fetchQueue();
  }, [fetchQueue]);

  const updateStatus = async (id: string, newStatus: string) => {
    setUpdatingId(id);
    try {
      console.log("Updating queue entry:", id, "to status:", newStatus);
      await api.patch(`/queue/${id}`, { status: newStatus });
      fetchQueue(); // Refresh the list
    } catch (err: any) {
      const detail = err.response?.data;
      console.error("Status update error:", JSON.stringify(detail, null, 2));
      alert("Failed to update status: " + (detail?.message || detail?.error || JSON.stringify(detail) || err.message));
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    const s = status.toLowerCase().replace('_', '-');
    switch(s) {
      case "waiting": return "secondary";
      case "in-progress": return "warning";
      case "done": return "success";
      case "skipped": return "destructive";
      default: return "outline";
    }
  };

  const getStatusIcon = (status: string) => {
    const s = status.toLowerCase().replace('_', '-');
    switch(s) {
      case "waiting": return <Clock className="w-4 h-4 mr-2" />;
      case "in-progress": return <Activity className="w-4 h-4 mr-2 animate-pulse" />;
      case "done": return <CheckCircle className="w-4 h-4 mr-2" />;
      case "skipped": return <XCircle className="w-4 h-4 mr-2" />;
      default: return null;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-12">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight mb-2">Daily Queue</h2>
            <p className="text-muted-foreground">
              Manage patient flow and appointment statuses for {format(new Date(date), "MMMM do, yyyy")}.
            </p>
          </div>
          
          <div className="flex items-center gap-2 bg-card p-2 rounded-lg border shadow-sm">
            <Label htmlFor="date-picker" className="sr-only">Date</Label>
            <Input
              id="date-picker"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-[180px] border-none shadow-none focus-visible:ring-0"
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4 mb-6">
          <Card className="bg-gradient-to-br from-background to-muted/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Users className="w-4 h-4" /> Total Patients
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{queue.length}</div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-blue-500/10 to-transparent border-blue-500/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-blue-700 dark:text-blue-400 flex items-center gap-2">
                <Clock className="w-4 h-4" /> Waiting
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-700 dark:text-blue-400">
                {queue.filter(q => q.status.toLowerCase() === 'waiting').length}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-500/10 to-transparent border-green-500/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-green-700 dark:text-green-400 flex items-center gap-2">
                <CheckCircle className="w-4 h-4" /> Completed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-700 dark:text-green-400">
                {queue.filter(q => q.status.toLowerCase() === 'done').length}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-yellow-500/10 to-transparent border-yellow-500/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-yellow-700 dark:text-yellow-400 flex items-center gap-2">
                <Activity className="w-4 h-4" /> In Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-700 dark:text-yellow-400">
                {queue.filter(q => q.status.toLowerCase() === 'in_progress').length}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-primary/10 shadow-sm overflow-hidden">
          <CardHeader className="bg-muted/30 border-b">
            <CardTitle className="flex flex-row items-center gap-2 text-lg">
              <ClipboardList className="h-5 w-5 text-primary" />
              Patient Roster
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {error ? (
              <div className="p-8 text-center text-destructive">
                {error}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="w-[100px] text-center">Token</TableHead>
                    <TableHead>Patient Info</TableHead>
                    <TableHead>Time Slot</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Current Status</TableHead>
                    <TableHead className="text-right">Manage Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-32 text-center">
                        <div className="flex flex-col items-center justify-center text-muted-foreground gap-2">
                          <Loader2 className="h-6 w-6 animate-spin text-primary" />
                          <span>Syncing queue data...</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : queue.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                        No appointments scheduled for this date.
                      </TableCell>
                    </TableRow>
                  ) : (
                    queue.map((entry) => {
                      const statusLower = entry.status.toLowerCase().replace('_', '-');
                      const isWaiting = statusLower === 'waiting';
                      const isInProgress = statusLower === 'in-progress';
                      const isDone = statusLower === 'done';
                      
                      return (
                        <TableRow key={entry.id} className="group transition-colors">
                          <TableCell className="text-center">
                            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-primary/10 text-primary font-bold text-lg">
                              {entry.tokenNumber}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground border">
                                <User className="w-4 h-4" />
                              </div>
                              <div>
                                <div className="font-medium text-foreground">{entry.appointment.patient.name}</div>
                                <div className="text-xs text-muted-foreground">{entry.appointment.patient.email}</div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1.5 font-medium text-primary">
                              <Clock className="w-3.5 h-3.5" />
                              {entry.appointment.timeSlot}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="max-w-[150px] truncate transition-all hover:max-w-none hover:whitespace-normal" title={entry.appointment.reason}>
                              {entry.appointment.reason}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getStatusBadgeVariant(entry.status)} className="capitalize px-3 py-1 text-xs">
                              {getStatusIcon(entry.status)}
                              {entry.status.replace('_', ' ').replace('-', ' ')}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              {updatingId === entry.id ? (
                                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                              ) : (
                                <>
                                  {isWaiting && (
                                    <>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        className="gap-1.5 border-yellow-200 text-yellow-700 hover:bg-yellow-50 dark:border-yellow-800 dark:text-yellow-400 dark:hover:bg-yellow-950"
                                        onClick={() => updateStatus(entry.id, 'in-progress')}
                                      >
                                        <Activity className="h-3.5 w-3.5" />
                                        In Progress
                                      </Button>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        className="gap-1.5 border-red-200 text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950"
                                        onClick={() => updateStatus(entry.id, 'skipped')}
                                      >
                                        <XCircle className="h-3.5 w-3.5" />
                                        Skip
                                      </Button>
                                    </>
                                  )}
                                  {isInProgress && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="gap-1.5 border-green-200 text-green-700 hover:bg-green-50 dark:border-green-800 dark:text-green-400 dark:hover:bg-green-950"
                                      onClick={() => updateStatus(entry.id, 'done')}
                                    >
                                      <CheckCircle className="h-3.5 w-3.5" />
                                      Done
                                    </Button>
                                  )}
                                  {isDone && (
                                    <span className="text-xs text-green-600 dark:text-green-400 font-medium flex items-center gap-1">
                                      <CheckCircle className="h-3 w-3" /> Completed
                                    </span>
                                  )}
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
