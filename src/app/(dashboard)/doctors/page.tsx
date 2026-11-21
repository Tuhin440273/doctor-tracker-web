import type { Metadata } from "next";
import { Suspense } from "react";
import { DoctorsView } from "@/components/doctors/doctors-view";
import Loading from "../loading";

export const metadata: Metadata = { title: "Doctors" };

export default function DoctorsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <DoctorsView />
    </Suspense>
  );
}
