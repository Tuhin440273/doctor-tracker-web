import type { Metadata } from "next";
import { Suspense } from "react";
import { PatientsView } from "@/components/patients/patients-view";
import Loading from "../loading";

export const metadata: Metadata = { title: "Patients" };

export default function PatientsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <PatientsView />
    </Suspense>
  );
}
