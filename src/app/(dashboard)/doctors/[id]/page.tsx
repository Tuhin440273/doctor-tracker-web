import type { Metadata } from "next";
import { Suspense } from "react";
import { DoctorDetailView } from "@/components/doctors/doctor-detail-view";
import Loading from "../../loading";

export const metadata: Metadata = { title: "Doctor details" };

export default function DoctorDetailPage() {
  return (
    <Suspense fallback={<Loading />}>
      <DoctorDetailView />
    </Suspense>
  );
}
