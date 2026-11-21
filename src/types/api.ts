/* Types mirroring the doctor-tracker-api response contract. */

export interface FieldError {
  field: string;
  message: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface ApiErrorBody {
  success: false;
  message: string;
  errors?: FieldError[];
}

export type SortOrder = "asc" | "desc";

/* ---------- Auth ---------- */

export interface Admin {
  _id: string;
  name: string;
  email: string;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/* ---------- Doctors ---------- */

export interface Doctor {
  _id: string;
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
  patientCount: number;
  createdAt: string;
  updatedAt: string;
}

export type DoctorSummary = Pick<Doctor, "_id" | "name" | "specialization" | "hospital">;

export type DoctorSortField = "name" | "specialization" | "hospital" | "createdAt";

export interface DoctorListParams {
  page?: number;
  limit?: number;
  search?: string;
  specialization?: string;
  hospital?: string;
  createdFrom?: string;
  createdTo?: string;
  sortBy?: DoctorSortField;
  sortOrder?: SortOrder;
}

export interface DoctorFilterOptions {
  specializations: string[];
  hospitals: string[];
}

/* ---------- Patients ---------- */

export type Gender = "male" | "female" | "other";

export interface Patient {
  _id: string;
  name: string;
  age: number;
  gender?: Gender;
  phone: string;
  email?: string;
  condition: string;
  /** Populated summary; null only if the doctor record is missing. */
  doctor: DoctorSummary | null;
  createdAt: string;
  updatedAt: string;
}

export type PatientSortField = "name" | "age" | "condition" | "createdAt";

export interface PatientListParams {
  page?: number;
  limit?: number;
  search?: string;
  condition?: string;
  doctor?: string;
  gender?: Gender;
  minAge?: number;
  maxAge?: number;
  createdFrom?: string;
  createdTo?: string;
  sortBy?: PatientSortField;
  sortOrder?: SortOrder;
}

export interface PatientFilterOptions {
  conditions: string[];
}

/* ---------- Analytics ---------- */

export interface AnalyticsOverview {
  summary: {
    totalDoctors: number;
    totalPatients: number;
    avgPatientsPerDoctor: number;
    doctorsWithoutPatients: number;
    newPatientsThisMonth: number;
    newPatientsLastMonth: number;
    patientGrowthPercent: number | null;
    newDoctorsThisMonth: number;
  };
  patientsPerDoctor: {
    doctorId: string;
    name: string;
    specialization: string;
    hospital: string;
    patientCount: number;
  }[];
  doctorsBySpecialization: { specialization: string; count: number }[];
  patientsByCondition: { condition: string; count: number }[];
  patientsByGender: { gender: string; count: number }[];
  patientsByAgeGroup: { range: string; count: number }[];
  registrationTrend: { period: string; label: string; patients: number; doctors: number }[];
  dailyRegistrations: { date: string; patients: number }[];
  generatedAt: string;
}

export interface AnalyticsParams {
  months?: number;
  topDoctors?: number;
}
