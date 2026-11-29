import { useEffect, useState } from "react"
import { Eye, XCircle } from "lucide-react"
import api from "../../../../api"
import PageHeader from "../../../../components/dashboard/PageHeader"
import DataTable from "../../../../components/dashboard/DataTable"
import StatusBadge from "../../../../components/dashboard/StatusBadge"
import UserCell from "../../../../components/dashboard/UserCell"
import Modal, { ConfirmModal, DetailRow } from "../../../../components/dashboard/Modal"
import { useToast } from "../../../../components/Toast"
import { formatDate, getErrorMessage } from "../../../../utils/format"

const iconBtn = "grid h-9 w-9 place-items-center rounded-lg transition"

const PreviousAppointments = () => {
  const toast = useToast()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)
  const [saving, setSaving] = useState(false)

  const fetchAppointments = async () => {
    try {
      const res = await api.get("/api/appointment/patient")
      setAppointments(res.data.appointments || [])
    } catch (error) {
      console.log(error.response?.data || error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAppointments()
  }, [])

  const cancelAppointment = async () => {
    try {
      setSaving(true)
      await api.put(`/api/appointment/cancel/${cancelTarget._id}`)
      toast.success("Appointment cancelled.")
      setCancelTarget(null)
      fetchAppointments()
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to cancel the appointment."))
    } finally {
      setSaving(false)
    }
  }

  const columns = [
    { key: "doctor", label: "Doctor", render: (r) => <UserCell name={r.doctor?.name || "Doctor"} sub={r.department || r.doctor?.specialization} /> },
    { key: "date", label: "Date", render: (r) => <div><p>{formatDate(r.appointmentDate)}</p><p className="text-xs text-navy-800/60">{r.time || "—"}</p></div> },
    { key: "reason", label: "Reason", render: (r) => <span className="line-clamp-1 max-w-[14rem]">{r.reason}</span> },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <div className="flex items-center gap-1">
          <button onClick={() => setView(r)} className={`${iconBtn} text-brand-700 hover:bg-brand-50`} aria-label="View details" title="View details"><Eye size={16} /></button>
          {["Pending", "Approved"].includes(r.status) && (
            <button onClick={() => setCancelTarget(r)} className={`${iconBtn} text-red-600 hover:bg-red-50`} aria-label="Cancel appointment" title="Cancel appointment"><XCircle size={16} /></button>
          )}
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader title="My appointments" subtitle="Your complete visit history." />
      <DataTable columns={columns} rows={appointments} searchPlaceholder="Search by doctor, status..." loading={loading} emptyText="You have not booked any appointment yet." />

      {view && (
        <Modal title="Appointment details" onClose={() => setView(null)}>
          <dl>
            <DetailRow label="Doctor" value={view.doctor?.name} />
            <DetailRow label="Department" value={view.department || view.doctor?.specialization} />
            <DetailRow label="Date" value={formatDate(view.appointmentDate)} />
            <DetailRow label="Time" value={view.time} />
            <DetailRow label="Status" value={<StatusBadge status={view.status} />} />
            <DetailRow label="Your reason" value={view.reason} />
            {view.rejectionReason && <DetailRow label="Rejection reason" value={view.rejectionReason} />}
            {view.notes && <DetailRow label="Doctor notes" value={view.notes} />}
          </dl>
        </Modal>
      )}

      {cancelTarget && (
        <ConfirmModal
          title="Cancel appointment"
          text={`Cancel your appointment with ${cancelTarget.doctor?.name || "the doctor"} on ${formatDate(cancelTarget.appointmentDate)} at ${cancelTarget.time}?`}
          confirmLabel="Cancel appointment"
          danger
          loading={saving}
          onConfirm={cancelAppointment}
          onClose={() => setCancelTarget(null)}
        />
      )}
    </>
  )
}

export default PreviousAppointments
