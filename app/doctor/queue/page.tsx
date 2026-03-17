"use client";

import { useEffect, useState, useCallback } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PrescriptionModal } from "./prescription-modal";
import { ReportModal } from "./report-modal";
import api from "@/lib/api";
import { format } from "date-fns";
import { Stethoscope, User, Clock, CheckCircle, Activity, Loader2, RefreshCw } from "lucide-react";

interface QueueEntry {
  id: string;
  tokenNumber: number;
  status: string;
  appointmentId: string;
  appointment: {
    id: string;
    reason: string;
    timeSlot: string;
    patient: {
      name: string;
      email: string;
    };
    prescription: { id: string } | null;
    report: { id: string } | null;
  };
}

export default function DoctorQueuePage() {
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const fetchQueue = useCallback(async (isRefreshing = false) => {
    try {
      if (isRefreshing) setRefreshing(true);
      else setLoading(true);
      setError("");
      
      const response = await api.get("/doctor/queue");
      console.log("Doctor queue raw response:", JSON.stringify(response.data?.[0], null, 2));
      
      // Deep normalize: merge top-level and appointment-level fields 
      const normalized = (response.data || []).map((entry: any) => {
        const appt = entry.appointment || {};
        return {
          ...entry,
          appointment: {
            id: appt.id || entry.appointmentId || entry.id,
            patient: appt.patient || entry.patient || { name: entry.patientName || "Unknown", email: entry.patientEmail || "" },
            timeSlot: appt.timeSlot || entry.timeSlot || "-",
            reason: appt.reason || entry.reason || "General Consultation",
            prescription: appt.prescription ?? entry.prescription ?? null,
            report: appt.report ?? entry.report ?? null,
          },
        };
      });
      
      setQueue(normalized);
    } catch (err: any) {
      setError("Failed to load today's queue.");
      console.error(err);
      setQueue([]);
    } finally {
      if (isRefreshing) setRefreshing(false);
      else setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQueue();
  }, [fetchQueue]);

  const getStatusBadgeVariant = (status: string) => {
    switch(status.toLowerCase()) {
      case "waiting": return "secondary";
      case "in_progress": return "warning";
      case "done": return "success";
      case "skipped": return "destructive";
      default: return "outline";
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status.toLowerCase()) {
      case "waiting": return <Clock className="w-3 h-3 mr-1" />;
      case "in_progress": return <Activity className="w-3 h-3 mr-1 animate-pulse" />;
      case "done": return <CheckCircle className="w-3 h-3 mr-1" />;
      default: return null;
    }
  };

  // Sort queue: IN_PROGRESS first, then WAITING, then others
  const sortedQueue = [...queue].sort((a, b) => {
    const statusOrder: Record<string, number> = {
      'in_progress': 0,
      'waiting': 1,
      'done': 2,
      'skipped': 3
    };
    const orderA = statusOrder[a.status.toLowerCase()] ?? 4;
    const orderB = statusOrder[b.status.toLowerCase()] ?? 4;
    
    if (orderA !== orderB) return orderA - orderB;
    return a.tokenNumber - b.tokenNumber;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-12">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight mb-2 flex items-center gap-2">
              <Stethoscope className="h-8 w-8 text-primary" />
              Doctor's Queue
            </h2>
            <p className="text-muted-foreground">
              Your patient schedule for today, {format(new Date(), "MMMM do, yyyy")}.
            </p>
          </div>
          
          <Button 
            variant="outline" 
            onClick={() => fetchQueue(true)} 
            disabled={loading || refreshing}
            className="gap-2 shrink-0 bg-background shadow-sm hover:bg-muted"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh List
          </Button>
        </div>

        {error ? (
          <div className="p-8 text-center bg-destructive/10 text-destructive border border-destructive/20 rounded-lg">
            {error}
          </div>
        ) : loading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map(i => (
              <Card key={i} className="animate-pulse h-64 border-primary/10">
                <CardHeader className="h-24 bg-muted/50 rounded-t-lg" />
                <CardContent className="h-20 mt-4 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : queue.length === 0 ? (
          <Card className="border-dashed border-2">
            <CardContent className="flex flex-col items-center justify-center p-16 text-center text-muted-foreground">
              <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mb-4 border">
                <Stethoscope className="h-8 w-8 text-muted" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-1">No patients in queue</h3>
              <p>There are no appointments scheduled for today.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {sortedQueue.map((entry) => {
              const statusLower = entry.status.toLowerCase();
              const isDone = statusLower === 'done';
              const isInProgress = statusLower === 'in_progress';
              const isWaiting = statusLower === 'waiting';
              const isSkipped = statusLower === 'skipped';
              
              const hasPrescription = !!entry.appointment?.prescription;
              const hasReport = !!entry.appointment?.report;

              // Visual styling based on status
              let cardStyle = "border-border shadow-sm";
              let headerStyle = "bg-muted/30";
              let tokenStyle = "bg-primary/10 text-primary border-primary/20";
              
              if (isInProgress) {
                cardStyle = "border-yellow-500/50 shadow-md ring-1 ring-yellow-500/20";
                headerStyle = "bg-yellow-50/50 dark:bg-yellow-950/20";
                tokenStyle = "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900 dark:text-yellow-300 dark:border-yellow-800";
              } else if (isDone) {
                cardStyle = "border-green-500/30 opacity-80 bg-muted/10";
                headerStyle = "bg-green-50/30 dark:bg-green-950/10";
                tokenStyle = "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/50 dark:text-green-400";
              } else if (isSkipped) {
                cardStyle = "border-destructive/30 opacity-60 bg-muted/30 filter grayscale-[50%]";
                headerStyle = "bg-destructive/5 dark:bg-destructive/10";
                tokenStyle = "bg-destructive/10 text-destructive border-destructive/20";
              }

              return (
                <Card key={entry.id} className={`transition-all hover:shadow-md flex flex-col relative overflow-hidden ${cardStyle}`}>
                  {isInProgress && (
                    <div className="absolute top-0 left-0 w-full h-1 bg-yellow-500"></div>
                  )}
                  {isDone && (
                    <div className="absolute top-0 left-0 w-full h-1 bg-green-500"></div>
                  )}
                  <CardHeader className={`pb-4 border-b ${headerStyle}`}>
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-background flex flex-col items-center justify-center border shadow-sm shrink-0">
                          <User className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <div className="min-w-0">
                          <CardTitle className="text-base truncate" title={entry.appointment?.patient?.name || 'Unknown'}>
                            {entry.appointment?.patient?.name || 'Unknown Patient'}
                          </CardTitle>
                          <CardDescription className="text-xs mt-0.5 truncate flex items-center">
                            {entry.appointment?.patient?.email || ''}
                          </CardDescription>
                        </div>
                      </div>
                      <div className={`shrink-0 flex items-center justify-center w-8 h-8 rounded-md border font-bold text-sm ${tokenStyle}`}>
                        {entry.tokenNumber}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4 flex-1">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Status</span>
                      <Badge variant={getStatusBadgeVariant(entry.status)} className="capitalize">
                        {getStatusIcon(entry.status)}
                        {entry.status.replace('_', ' ')}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mb-4">
                      <div className="bg-muted/50 p-2 rounded border border-border/50">
                        <span className="text-[10px] text-muted-foreground uppercase block mb-1">Time Slot</span>
                        <div className="flex items-center gap-1 text-sm font-bold text-primary">
                          <Clock className="w-3.5 h-3.5" />
                          {entry.appointment?.timeSlot || '-'}
                        </div>
                      </div>
                      <div className="bg-muted/50 p-2 rounded border border-border/50">
                        <span className="text-[10px] text-muted-foreground uppercase block mb-1">Reason</span>
                        <div className="text-sm font-medium truncate" title={entry.appointment?.reason || ''}>
                          {entry.appointment?.reason || 'General Consultation'}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 mt-4">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-muted-foreground">Prescription Data</span>
                          {hasPrescription ? (
                            <Badge variant="success" className="h-5 px-1.5 text-[10px]">Saved</Badge>
                          ) : (
                            <Badge variant="secondary" className="h-5 px-1.5 text-[10px]">Pending</Badge>
                          )}
                        </div>
                        <div className="flex justify-between items-center text-sm">
                          <span className="text-muted-foreground">Medical Report</span>
                          {hasReport ? (
                            <Badge variant="success" className="h-5 px-1.5 text-[10px]">Saved</Badge>
                          ) : (
                            <Badge variant="secondary" className="h-5 px-1.5 text-[10px]">Pending</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="pt-4 border-t bg-muted/10 gap-2 justify-end flex-wrap">
                    {(() => {
                      const resolvedAppointmentId = entry.appointmentId || entry.appointment?.id || entry.id;
                      if (isSkipped) {
                        return (
                          <div className="text-sm text-destructive font-medium w-full text-center">
                            Patient skipped
                          </div>
                        );
                      }
                      return (
                        <>
                          {!hasPrescription && (
                            <PrescriptionModal 
                              appointmentId={resolvedAppointmentId} 
                              onSuccess={() => fetchQueue(true)} 
                            />
                          )}
                          {!hasReport && (
                            <ReportModal 
                              appointmentId={resolvedAppointmentId} 
                              onSuccess={() => fetchQueue(true)} 
                            />
                          )}
                          {(hasPrescription && hasReport) && !isDone && (
                            <div className="text-xs text-muted-foreground italic w-full text-center">
                              Records complete. Receptionist will mark as done.
                            </div>
                          )}
                          {(hasPrescription && hasReport) && isDone && (
                            <div className="text-xs text-green-600 dark:text-green-400 font-medium flex items-center justify-center w-full gap-1">
                              <CheckCircle className="w-3 h-3" /> Visit completed
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
