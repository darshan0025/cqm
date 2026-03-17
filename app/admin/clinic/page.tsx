"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Users, Activity } from "lucide-react";
import api from "@/lib/api";

interface ClinicData {
  id: string;
  name: string;
  code: string;
  createdAt: string;
  _count: {
    users: number;
  };
}

export default function AdminClinicPage() {
  const [clinic, setClinic] = useState<ClinicData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [totalUsers, setTotalUsers] = useState<number | null>(null);


  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [clinicRes, usersRes] = await Promise.all([
          api.get("/admin/clinic"),
          api.get("/admin/users").catch(() => null),
        ]);

        const clinicData = clinicRes.data;
        console.log("Clinic data:", clinicData);
        setClinic(clinicData);

        // Get user count from /admin/users or _count
        if (usersRes?.data) {
          setTotalUsers(Array.isArray(usersRes.data) ? usersRes.data.length : (usersRes.data.total ?? null));
        } else {
          setTotalUsers(clinicData._count?.users ?? null);
        }


      } catch (err: any) {
        setError("Failed to load clinic information.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Clinic Overview</h2>
          <p className="text-muted-foreground mt-2">
            Manage and view details for your clinic.
          </p>
        </div>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader className="h-24 bg-muted/50 rounded-t-lg" />
                <CardContent className="h-16" />
              </Card>
            ))}
          </div>
        ) : error ? (
          <Card className="border-destructive/50 bg-destructive/10">
            <CardContent className="p-6 text-destructive">{error}</CardContent>
          </Card>
        ) : clinic ? (
          <>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card className="bg-gradient-to-br from-primary/10 via-background to-background border-primary/20">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Users
                  </CardTitle>
                  <Users className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalUsers ?? clinic._count?.users ?? "N/A"}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Registered staff and patients
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Clinic Code</CardTitle>
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold font-mono tracking-wider">{clinic.code}</div>
                  <p className="text-xs text-muted-foreground mt-1">Unique identifier</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Status</CardTitle>
                  <Activity className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-500">Active</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    System operational
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card className="mt-6 border-primary/10 shadow-sm">
              <CardHeader>
                <CardTitle>{clinic.name}</CardTitle>
                <CardDescription>System Details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground font-medium block mb-1">Clinic ID</span>
                    <span className="font-mono bg-muted px-2 py-1 rounded text-xs select-all">
                      {clinic.id}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground font-medium block mb-1">Created At</span>
                    <span>{new Date(clinic.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric', month: 'long', day: 'numeric'
                    })}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        ) : null}
      </div>
    </DashboardLayout>
  );
}
