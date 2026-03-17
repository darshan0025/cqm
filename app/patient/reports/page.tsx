"use client";

import { useEffect, useState, useCallback } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, CalendarDays, Activity } from "lucide-react";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";

interface Report {
  id: string;
  diagnosis: string;
  tests: string;
  remarks: string;
  createdAt: string;
  appointmentId: string;
}

export default function PatientReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get("/reports/my");
      setReports(response.data);
    } catch (err: any) {
      setError("Failed to load your medical reports.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Medical Reports</h2>
          <p className="text-muted-foreground mt-2">
            History of diagnoses and clinical observations.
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
        ) : reports.length === 0 ? (
          <Card className="border-dashed border-2">
            <CardContent className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
              <FileText className="h-12 w-12 mb-4 text-muted/50" />
              <p>You have no medical reports on record.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {reports.map((report) => (
              <Card key={report.id} className="border-primary/10 shadow-sm transition-all hover:shadow-md h-full flex flex-col group relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500 transform origin-left transition-transform group-hover:scale-y-[3]" />
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <FileText className="h-5 w-5 text-emerald-500" />
                        Clinical Report
                      </CardTitle>
                      <CardDescription className="flex items-center gap-1 mt-1">
                        <CalendarDays className="h-3 w-3" />
                        {new Date(report.createdAt).toLocaleDateString(undefined, {
                          year: 'numeric', month: 'long', day: 'numeric'
                        })}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 space-y-4">
                  <div>
                    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Diagnosis</span>
                    <div className="mt-1 p-2 bg-gradient-to-r from-emerald-50 to-transparent dark:from-emerald-950/30 rounded border-l-2 border-emerald-500 font-medium text-emerald-900 dark:text-emerald-300">
                      {report.diagnosis}
                    </div>
                  </div>
                  
                  {report.tests && (
                    <div>
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Recommended Tests</span>
                      <p className="mt-1 text-sm bg-muted/30 p-2 border rounded">{report.tests}</p>
                    </div>
                  )}

                  {report.remarks && (
                    <div>
                      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Remarks</span>
                      <div className="mt-2 bg-muted/20 p-3 rounded-md border text-sm prose dark:prose-invert max-w-none line-clamp-2 group-hover:line-clamp-none transition-all">
                        <ReactMarkdown>{report.remarks}</ReactMarkdown>
                      </div>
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
