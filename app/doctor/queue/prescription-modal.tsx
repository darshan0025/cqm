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
import { Pill, PlusCircle, Loader2, Trash2, Plus } from "lucide-react";
import api from "@/lib/api";
import { useRouter } from "next/navigation";

interface Medicine {
  name: string;
  dosage: string;
  duration: string;
}

export function PrescriptionModal({ appointmentId, onSuccess }: { appointmentId: string, onSuccess: () => void }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const [medicines, setMedicines] = useState<Medicine[]>([
    { name: "", dosage: "", duration: "" }
  ]);
  const [notes, setNotes] = useState("");

  const addMedicine = () => {
    setMedicines([...medicines, { name: "", dosage: "", duration: "" }]);
  };

  const removeMedicine = (index: number) => {
    if (medicines.length > 1) {
      setMedicines(medicines.filter((_, i) => i !== index));
    }
  };

  const updateMedicine = (index: number, field: keyof Medicine, value: string) => {
    const newMedicines = [...medicines];
    newMedicines[index][field] = value;
    setMedicines(newMedicines);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Validate that all fields are filled
      const invalid = medicines.some(m => !m.name || !m.dosage || !m.duration);
      if (invalid) {
        throw new Error("All medicine fields (Name, Dosage, Duration) are required.");
      }

      const payload = {
        medicines,
        notes: notes || undefined,
      };
      
      console.log("Prescription payload:", JSON.stringify(payload, null, 2));
      // Ensure appointmentId is passed as integer if the backend specifically expects it
      // though usually strings in template literals are fine if the backend converts
      await api.post(`/prescriptions/${appointmentId}`, payload);
      
      setOpen(false);
      setMedicines([{ name: "", dosage: "", duration: "" }]);
      setNotes("");
      onSuccess();
      router.refresh();
    } catch (err: any) {
      const detail = err.response?.data;
      console.error("Prescription save error:", JSON.stringify(detail, null, 2), "status:", err.response?.status);
      setError(err.message || detail?.message || detail?.error || JSON.stringify(detail) || "Failed to add prescription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 border-blue-200 hover:bg-blue-50 hover:text-blue-700 dark:border-blue-800 dark:hover:bg-blue-950">
          <Pill className="h-4 w-4 text-blue-500" />
          <span className="hidden sm:inline">Prescription</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[650px] max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pill className="h-5 w-5 text-blue-500" /> Add Prescription
          </DialogTitle>
          <DialogDescription>
            Record medications and instructions. All medicine fields are required by the system.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto py-4 pr-1 space-y-6">
          {error && (
            <div className="p-3 text-sm bg-destructive/15 text-destructive border border-destructive/20 rounded-md">
              {error}
            </div>
          )}
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-base font-semibold">Medicines</Label>
              <Button 
                type="button" 
                variant="outline" 
                size="sm" 
                onClick={addMedicine}
                className="h-8 gap-1 text-xs"
              >
                <Plus className="h-3 w-3" /> Add Row
              </Button>
            </div>

            <div className="space-y-3">
              {medicines.map((medicine, index) => (
                <div key={index} className="flex gap-2 items-start p-3 rounded-lg border bg-muted/30 relative group">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 flex-1">
                    <div className="space-y-1">
                      <Label htmlFor={`name-${index}`} className="text-[10px] uppercase text-muted-foreground">Medicine Name</Label>
                      <Input
                        id={`name-${index}`}
                        placeholder="e.g. Paracetamol"
                        value={medicine.name}
                        onChange={(e) => updateMedicine(index, "name", e.target.value)}
                        required
                        className="h-9"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor={`dosage-${index}`} className="text-[10px] uppercase text-muted-foreground">Dosage</Label>
                      <Input
                        id={`dosage-${index}`}
                        placeholder="e.g. 500mg"
                        value={medicine.dosage}
                        onChange={(e) => updateMedicine(index, "dosage", e.target.value)}
                        required
                        className="h-9"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor={`duration-${index}`} className="text-[10px] uppercase text-muted-foreground">Duration</Label>
                      <Input
                        id={`duration-${index}`}
                        placeholder="e.g. 5 days"
                        value={medicine.duration}
                        onChange={(e) => updateMedicine(index, "duration", e.target.value)}
                        required
                        className="h-9"
                      />
                    </div>
                  </div>
                  {medicines.length > 1 && (
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => removeMedicine(index)}
                      className="mt-5 h-8 w-8 text-destructive hover:bg-destructive/10 shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor={`notes-${appointmentId}`} className="text-base font-semibold">Doctor's Notes (Optional)</Label>
            <Textarea
              id={`notes-${appointmentId}`}
              placeholder="Additional instructions, dietary advice, or follow-up recommendations..."
              className="min-h-[100px]"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <DialogFooter className="pt-4 sticky bottom-0 bg-background pb-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="gap-2 bg-blue-600 hover:bg-blue-700">
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <PlusCircle className="h-4 w-4" />
              )}
              {loading ? "Saving..." : "Save Prescription"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
