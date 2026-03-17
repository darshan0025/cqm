"use client";

import { useEffect, useState, useCallback } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useParams, useRouter } from "next/navigation";
import api from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { CalendarDays, Pill, FileText, ArrowLeft, Activity, Info, Clock, CheckCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface Prescription {
  id: string;
  medicines: string;
  notes: string;
  createdAt: string;
}

interface Report {
  id: string;
  diagnosis: string;
  tests: string;
  remarks: string;
  createdAt: string;
}

interface AppointmentDetail {
  id: string;
  date: string;
  status: string;
  queue?: {
    status: string;
    tokenNumber: number;
  };
  createdAt: string;
  prescription?: Prescription | null;
  report?: Report | null;
}

export default function AppointmentDetailsPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [appointment, setAppointment] = useState<AppointmentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDetails = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get(`/appointments/${id}`);
      setAppointment(response.data);
    } catch (err: any) {
      setError("Failed to load appointment details.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex h-[60vh] flex-col items-center justify-center space-y-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground animate-pulse">Loading appointment details...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !appointment) {
    return (
      <DashboardLayout>
        <div className="space-y-4">
          <Button variant="ghost" className="gap-2 mb-4" onClick={() => router.back()}>
            <ArrowLeft className="w-4 h-4" /> Back to List
          </Button>
          <Card className="border-destructive/50 bg-destructive/10">
            <CardContent className="p-6 text-destructive text-center flex flex-col items-center gap-2">
              <Info className="w-8 h-8" />
              <p>{error || "Appointment not found."}</p>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  const state = appointment.queue?.status || appointment.status;
  
  const getStatusIcon = () => {
    switch(state.toLowerCase()) {
      case "queued": return <Clock className="w-5 h-5 text-blue-500" />;
      case "in_progress": return <Activity className="w-5 h-5 text-yellow-500 animate-pulse" />;
      case "done": return <CheckCircle className="w-5 h-5 text-green-500" />;
      default: return <Info className="w-5 h-5 text-muted-foreground" />;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-12">
        <div className="flex items-center gap-2 mb-6">
          <Button variant="outline" size="icon" onClick={() => router.back()} className="rounded-full shadow-sm hover:bg-muted">
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h2 className="text-2xl font-bold tracking-tight px-2">Appointment Details</h2>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card className="md:col-span-1 border-primary/10 shadow-md">
            <CardHeader className="bg-muted/30 pb-4">
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-primary" />
                Overview
              </CardTitle>
              <CardDescription>
                Booking #{String(appointment.id).split('-')[0]}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div>
                <Label className="text-muted-foreground mb-1 block">Scheduled Date</Label>
                <div className="text-lg font-medium">
                  {new Date(appointment.date).toLocaleDateString(undefined, {
                    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                  })}
                </div>
                <div className="text-sm text-muted-foreground mt-1 font-medium flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {new Date(appointment.date).toLocaleTimeString(undefined, {
                    hour: '2-digit', minute: '2-digit'
                  })}
                </div>
              </div>
              
              <div className="p-4 bg-muted/50 rounded-lg border border-border/50">
                <Label className="text-muted-foreground mb-3 flex items-center gap-2">
                  {getStatusIcon()} Current Status
                </Label>
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-base px-3 py-1 capitalize border-primary/20 bg-background shadow-sm">
                    {state.replace('_', ' ')}
                  </Badge>
                  {appointment.queue?.tokenNumber && (
                    <div className="text-center">
                      <span className="text-xs text-muted-foreground block">Token</span>
                      <span className="text-xl font-bold text-primary">
                        {appointment.queue.tokenNumber}
                      </span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="text-xs text-muted-foreground pt-4 border-t">
                Booked on: {new Date(appointment.createdAt).toLocaleString()}
              </div>
            </CardContent>
          </Card>

          <div className="md:col-span-2 space-y-6">
            <Card className="border-primary/10 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Pill className="h-5 w-5 text-blue-500" />
                  Prescription
                </CardTitle>
                <CardDescription>Medications prescribed during this visit</CardDescription>
              </CardHeader>
              <CardContent>
                {appointment.prescription ? (
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground mb-2">Medicines</h4>
                      <div className="bg-muted/30 p-4 rounded-md border text-sm prose dark:prose-invert max-w-none">
                        <ReactMarkdown>{appointment.prescription.medicines}</ReactMarkdown>
                      </div>
                    </div>
                    {appointment.prescription.notes && (
                      <div>
                        <h4 className="font-medium text-sm text-muted-foreground mb-2">Doctor Notes</h4>
                        <div className="bg-muted/30 p-4 rounded-md border text-sm italic">
                          {appointment.prescription.notes}
                        </div>
                      </div>
                    )}
                    <div className="text-xs text-muted-foreground text-right mt-2">
                      Added on {new Date(appointment.prescription.createdAt).toLocaleString()}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground italic bg-muted/20 rounded-md border border-dashed">
                    No prescription has been added for this appointment yet.
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-primary/10 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-emerald-500" />
                  Medical Report
                </CardTitle>
                <CardDescription>Diagnosis and clinical notes</CardDescription>
              </CardHeader>
              <CardContent>
                {appointment.report ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium text-sm text-muted-foreground mb-2">Diagnosis</h4>
                        <div className="bg-muted/30 p-4 rounded-md border font-medium text-primary shadow-sm bg-gradient-to-br from-background to-muted/50">
                          {appointment.report.diagnosis}
                        </div>
                      </div>
                      {appointment.report.tests && (
                        <div>
                          <h4 className="font-medium text-sm text-muted-foreground mb-2">Required Tests</h4>
                          <div className="bg-muted/30 p-4 rounded-md border text-sm">
                            {appointment.report.tests}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {appointment.report.remarks && (
                      <div>
                        <h4 className="font-medium text-sm text-muted-foreground mb-2">General Remarks</h4>
                        <div className="bg-muted/30 p-4 rounded-md border text-sm prose dark:prose-invert max-w-none">
                          <ReactMarkdown>{appointment.report.remarks}</ReactMarkdown>
                        </div>
                      </div>
                    )}
                    
                    <div className="text-xs text-muted-foreground text-right mt-2">
                      Generated on {new Date(appointment.report.createdAt).toLocaleString()}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground italic bg-muted/20 rounded-md border border-dashed">
                    No medical report has been generated for this appointment yet.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
