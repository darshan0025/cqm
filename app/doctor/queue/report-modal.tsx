"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FileText, PlusCircle, Loader2 } from "lucide-react";
import api from "@/lib/api";
import { useRouter } from "next/navigation";

export function ReportModal({ appointmentId, onSuccess }: { appointmentId: string, onSuccess: () => void }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const [formData, setFormData] = useState({
    diagnosis: "",
    tests: "",
    remarks: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      console.log("Saving report for appointmentId:", appointmentId, "payload:", formData);
      await api.post(`/reports/${appointmentId}`, formData);
      setOpen(false);
      setFormData({ diagnosis: "", tests: "", remarks: "" });
      onSuccess();
      router.refresh();
    } catch (err: any) {
      const detail = err.response?.data;
      console.error("Report save error:", JSON.stringify(detail, null, 2), "status:", err.response?.status);
      setError(detail?.message || detail?.error || JSON.stringify(detail) || "Failed to generate report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 dark:border-emerald-800 dark:hover:bg-emerald-950">
          <FileText className="h-4 w-4 text-emerald-500" />
          <span className="hidden sm:inline">Report</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-emerald-500" /> Generate Medical Report
          </DialogTitle>
          <DialogDescription>
            Record diagnosis and clinical observations for the patient's visit.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          {error && (
            <div className="p-3 text-sm bg-destructive/15 text-destructive border border-destructive/20 rounded-md">
              {error}
            </div>
          )}
          
          <div className="space-y-2">
            <Label htmlFor={`diagnosis-${appointmentId}`}>Primary Diagnosis</Label>
            <Input
              id={`diagnosis-${appointmentId}`}
              placeholder="e.g., Acute Bronchitis"
              value={formData.diagnosis}
              onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor={`tests-${appointmentId}`}>Recommended Tests (Optional)</Label>
            <Input
              id={`tests-${appointmentId}`}
              placeholder="e.g., CBC, Chest X-Ray"
              value={formData.tests}
              onChange={(e) => setFormData({ ...formData, tests: e.target.value })}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor={`remarks-${appointmentId}`}>Clinical Remarks</Label>
            <Textarea
              id={`remarks-${appointmentId}`}
              placeholder="- Patient presents with cough for 3 days&#10;- Mild fever noted&#10;- Lungs clear on auscultation"
              className="min-h-[120px] font-mono text-sm"
              value={formData.remarks}
              onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
              required
            />
          </div>

          <DialogFooter className="pt-4">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="gap-2 bg-emerald-600 hover:bg-emerald-700">
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <PlusCircle className="h-4 w-4" />
              )}
              {loading ? "Saving..." : "Save Report"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
