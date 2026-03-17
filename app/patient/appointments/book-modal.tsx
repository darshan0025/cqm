"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Loader2, Calendar } from "lucide-react";
import api from "@/lib/api";
import { useRouter } from "next/navigation";
import { addDays, format } from "date-fns";

export function BookAppointmentModal({ onSuccess }: { onSuccess: () => void }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { user } = useAuth();
  const router = useRouter();

  const [date, setDate] = useState(format(addDays(new Date(), 1), "yyyy-MM-dd"));
  const [selectedTime, setSelectedTime] = useState("10:00-10:15");

  const timeSlots = [
    "09:00-09:15", "09:15-09:30", "09:30-09:45", "09:45-10:00",
    "10:00-10:15", "10:15-10:30", "10:30-10:45", "10:45-11:00",
    "11:00-11:15", "11:15-11:30", "11:30-11:45", "11:45-12:00",
    "14:00-14:15", "14:15-14:30", "14:30-14:45", "14:45-15:00",
    "15:00-15:15", "15:15-15:30", "15:30-15:45", "15:45-16:00",
    "16:00-16:15", "16:15-16:30", "16:30-16:45", "16:45-17:00"
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const payload: Record<string, any> = {
        appointmentDate: date,
        timeSlot: selectedTime,
      };

      if (user?.clinicId) payload.clinicId = Number(user.clinicId);
      if (user?.id) payload.patientId = Number(user.id);

      console.log("Booking payload:", payload);

      await api.post("/appointments", payload);

      setOpen(false);
      onSuccess();
      router.refresh();
    } catch (err: any) {
      const errorDetail = err.response?.data || err.message;
      console.error("Booking error:", JSON.stringify(errorDetail, null, 2));
      const errorMsg = typeof errorDetail === "object"
        ? JSON.stringify(errorDetail)
        : errorDetail;
      setError(`Failed: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 shadow-lg transition-all hover:scale-105 bg-primary hover:shadow-primary/20">
          <Plus className="h-4 w-4" />
          Book Appointment
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] glass border-primary/10">
        <DialogHeader>
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 border border-primary/20">
            <Calendar className="h-6 w-6 text-primary" />
          </div>
          <DialogTitle className="text-2xl font-bold tracking-tight">Book an Appointment</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Select your preferred date and time slot for your visit.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          {error && (
            <div className="p-3 text-xs bg-destructive/15 text-destructive border border-destructive/20 rounded-xl animate-in fade-in zoom-in duration-300">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="date" className="text-xs font-bold uppercase tracking-wider opacity-70">Appointment Date</Label>
            <Input
              id="date"
              type="date"
              min={format(new Date(), "yyyy-MM-dd")}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="rounded-xl bg-muted/30 border-border/50 focus:ring-primary/20 h-12"
              required
            />
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase tracking-wider opacity-70">Available Time Slots</Label>
            <div className="grid grid-cols-3 gap-2 max-h-[180px] overflow-y-auto p-2 border rounded-xl bg-muted/20 scrollbar-hide">
              {timeSlots.map((time) => (
                <Button
                  key={time}
                  type="button"
                  variant={selectedTime === time ? "default" : "outline"}
                  size="sm"
                  className={cn(
                    "text-[10px] h-9 transition-all rounded-lg",
                    selectedTime === time
                      ? "shadow-md shadow-primary/20 scale-95"
                      : "bg-background/50 hover:bg-primary/5 border-border/50"
                  )}
                  onClick={() => setSelectedTime(time)}
                >
                  {time}
                </Button>
              ))}
            </div>
          </div>

          <DialogFooter className="pt-4 gap-2 sm:gap-0">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="rounded-xl hover:bg-muted/50">
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="rounded-xl shadow-lg shadow-primary/20 px-8">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                "Confirm Appointment"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function cn(...classes: any[]) {
  return classes.filter(Boolean).join(" ");
}
