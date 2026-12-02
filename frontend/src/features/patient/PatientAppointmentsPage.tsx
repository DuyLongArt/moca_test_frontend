import { Link } from "react-router-dom";
import { MocaPatientLayout } from "../../shared/components/layout/MocaPatientLayout";
import { QueryState } from "../../shared/components/QueryState";
import {
  appointmentStatusVi,
  dateTimeAttr,
  formatDateTimeVi,
} from "../../shared/utils/format";
import type { Appointment } from "../../shared/types/session";
import { usePatientAppointments } from "./usePatientQueries";

const statusClass: Record<Appointment["status"], string> = {
  SCHEDULED: "bg-primary-fixed text-on-primary-fixed-variant",
  COMPLETED: "bg-secondary-container text-on-secondary-container",
  CANCELLED: "bg-surface-container text-outline line-through",
};

export function PatientAppointmentsPage() {
  const { data = [], isLoading, error } = usePatientAppointments();

  return (
    <MocaPatientLayout title="Lịch khám">
      <QueryState
        isLoading={isLoading}
        error={error}
        isEmpty={data.length === 0}
        empty={
          <div className="py-8 text-center">
            <p className="text-sm text-on-surface-variant">Chưa có lịch hẹn.</p>
            <Link
              to="/patient/clinicians"
              className="mt-3 inline-flex items-center justify-center rounded-xl border-2 border-primary px-5 py-2 font-semibold text-primary active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              Chọn bác sĩ phụ trách
            </Link>
          </div>
        }
      >
        <ul role="list" className="space-y-2">
          {data.map((a) => (
            <li
              key={a.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-3"
            >
              <div>
                <p className="font-semibold text-on-surface">{a.doctorName}</p>
                <time
                  className="text-xs text-on-surface-variant"
                  dateTime={dateTimeAttr(a.scheduledAt)}
                >
                  {formatDateTimeVi(a.scheduledAt)}
                </time>
              </div>
              <span
                className={`shrink-0 rounded-full px-2 py-0.5 font-semibold ${statusClass[a.status]}`}
              >
                {appointmentStatusVi(a.status)}
              </span>
            </li>
          ))}
        </ul>
      </QueryState>
    </MocaPatientLayout>
  );
}
