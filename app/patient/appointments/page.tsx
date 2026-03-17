"use client";

import { useEffect, useState, useCallback } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { BookAppointmentModal } from "./book-modal";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import api from "@/lib/api";
import { CalendarDays, ChevronRight, Activity, Clock, Pill, FileText } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface QueueEntry {
  id: string;
  tokenNumber: number;
  status: string;
}

interface Appointment {
  id: string;
  date?: string;
  appointmentDate?: string;
  timeSlot?: string;
  status: string;
  createdAt: string;
  queue?: QueueEntry | null;
}

function formatAppointmentDate(appt: Appointment): string {
  // The API might return "date" or "appointmentDate"
  const raw = appt.appointmentDate || appt.date;
  if (!raw) return "N/A";

  // If it's a plain date string like "2025-03-10", append T00:00:00 to avoid timezone issues
  const dateObj = raw.includes("T") ? new Date(raw) : new Date(raw + "T00:00:00");
  if (isNaN(dateObj.getTime())) return raw; // fallback to raw string

  return dateObj.toLocaleDateString(undefined, {
    weekday: "short", year: "numeric", month: "short", day: "numeric",
  });
}

export default function PatientAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get("/appointments/my");
      console.log("Appointments response:", response.data);
      setAppointments(response.data);
    } catch (err: any) {
      setError("Failed to load your appointments.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const getStatusBadgeVariant = (status: string) => {
    switch(status?.toLowerCase()) {
      case "queued": case "waiting": return "default";
      case "in_progress": return "warning";
      case "done": return "success";
      case "skipped": return "destructive";
      default: return "secondary";
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">My Appointments</h2>
            <p className="text-muted-foreground mt-2">
              View your booking history and current queue status.
            </p>
          </div>
          <BookAppointmentModal onSuccess={fetchAppointments} />
        </div>

        <Card className="border-primary/10 shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-primary" />
              Appointment History
            </CardTitle>
            <CardDescription>
              {appointments.length} total bookings
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error ? (
              <div className="p-4 rounded-md bg-destructive/10 text-destructive border border-destructive/20 text-center">
                {error}
              </div>
            ) : (
              <div className="rounded-md border overflow-hidden">
                <Table>
                  <TableHeader className="bg-muted/50">
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Time Slot</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Token No.</TableHead>
                      <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-10">
                          <div className="flex justify-center flex-col items-center text-muted-foreground space-y-4">
                            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                            <span>Loading appointments...</span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : appointments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                          You haven't booked any appointments yet.
                        </TableCell>
                      </TableRow>
                    ) : (
                      appointments.map((appointment) => {
                        const state = appointment.queue?.status || appointment.status;
                        return (
                          <TableRow key={appointment.id} className="group">
                            <TableCell className="font-medium">
                              {formatAppointmentDate(appointment)}
                            </TableCell>
                            <TableCell>
                              {appointment.timeSlot ? (
                                <div className="flex items-center gap-1.5 font-medium text-primary">
                                  <Clock className="h-3 w-3" />
                                  {appointment.timeSlot}
                                </div>
                              ) : (
                                <span className="text-muted-foreground text-sm">-</span>
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge variant={getStatusBadgeVariant(state)} className="capitalize">
                                {state?.replace('_', ' ') || "Booked"}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              {appointment.queue?.tokenNumber ? (
                                <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold">
                                  {appointment.queue.tokenNumber}
                                </span>
                              ) : (
                                <span className="text-muted-foreground text-sm">-</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-1">
                                <Link href={`/patient/appointments/${appointment.id}`}>
                                  <Button variant="ghost" size="sm" className="gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                                    <Pill className="h-3.5 w-3.5 text-blue-500" />
                                    Prescription
                                  </Button>
                                </Link>
                                <Link href={`/patient/appointments/${appointment.id}`}>
                                  <Button variant="ghost" size="sm" className="gap-1 opacity-70 group-hover:opacity-100 transition-opacity">
                                    <FileText className="h-3.5 w-3.5 text-emerald-500" />
                                    Report
                                  </Button>
                                </Link>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
