"use client";

import { useEffect, useState, useCallback } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Pill, CalendarDays, Activity } from "lucide-react";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";

interface Prescription {
  id: string;
  medicines: string | { name: string; dosage: string; duration: string }[];
  notes: string;
  createdAt: string;
  appointmentId: string;
  appointment?: {
    date?: string;
  };
}

// Normalize medicines into a displayable markdown string
function formatMedicines(medicines: string | { name: string; dosage: string; duration: string }[] | undefined): string {
  if (!medicines) return "No medicines recorded.";
  if (typeof medicines === "string") return medicines;
  if (Array.isArray(medicines)) {
    return (medicines as any[]).map((m) => {
      // Handle both the old format {name} and new format {name, dosage, duration}
      const parts = [m.name];
      if (m.dosage) parts.push(`(${m.dosage})`);
      if (m.duration) parts.push(`for ${m.duration}`);
      return `- ${parts.join(" ")}`;
    }).join("\n");
  }
  return String(medicines);
}

export default function PatientPrescriptionsPage() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPrescriptions = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get("/prescriptions/my");
      setPrescriptions(response.data);
    } catch (err: any) {
      setError("Failed to load your prescriptions.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPrescriptions();
  }, [fetchPrescriptions]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">My Prescriptions</h2>
          <p className="text-muted-foreground mt-2">
            History of medications prescribed to you.
          </p>
        </div>

        {error ? (
          <div className="p-4 rounded-md bg-destructive/10 text-destructive border border-destructive/20 text-center">
            {error}
          </div>
        ) : loading ? (
          <div className="grid gap-6 md:grid-cols-2">
            {[1, 2].map(i => (
              <Card key={i} className="animate-pulse">
                <CardHeader className="h-24 bg-muted/50 rounded-t-lg" />
                <CardContent className="h-32 mt-4 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-4 bg-muted rounded w-1/2"></div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : prescriptions.length === 0 ? (
          <Card className="border-dashed border-2">
            <CardContent className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
              <Pill className="h-12 w-12 mb-4 text-muted/50" />
              <p>You have no prescription history on record.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {prescriptions.map((prescription) => (
              <Card key={prescription.id} className="border-primary/10 shadow-sm transition-all hover:shadow-md h-full flex flex-col group relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-blue-500 transform origin-left transition-transform group-hover:scale-x-[3]" />
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <Pill className="h-5 w-5 text-blue-500" />
                        Prescription
                      </CardTitle>
                      <CardDescription className="flex items-center gap-1 mt-1">
                        <CalendarDays className="h-3 w-3" />
                        {new Date(prescription.createdAt).toLocaleDateString(undefined, {
                          year: 'numeric', month: 'long', day: 'numeric'
                        })}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 space-y-4">
                  <div>
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Medicines</span>
                    <div className="mt-2 bg-muted/30 p-3 rounded-md border text-sm prose dark:prose-invert max-w-none line-clamp-3 group-hover:line-clamp-none transition-all">
                      <ReactMarkdown>{formatMedicines(prescription.medicines)}</ReactMarkdown>
                    </div>
                  </div>
                  {prescription.notes && (
                    <div>
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Instructions</span>
                      <p className="mt-1 text-sm italic">{prescription.notes}</p>
                    </div>
                  )}
                </CardContent>

              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
