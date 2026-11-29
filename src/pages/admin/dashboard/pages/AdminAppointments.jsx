import { useEffect, useState } from "react"
import { Eye, Pencil, Trash2 } from "lucide-react"
import api from "../../../../api"
import PageHeader from "../../../../components/dashboard/PageHeader"
import DataTable from "../../../../components/dashboard/DataTable"
import StatusBadge from "../../../../components/dashboard/StatusBadge"
import UserCell from "../../../../components/dashboard/UserCell"
import Modal, { ConfirmModal, DetailRow } from "../../../../components/dashboard/Modal"
import { useToast } from "../../../../components/Toast"
import { formatDate, getErrorMessage } from "../../../../utils/format"

// these must match the status values in appointmentModel.js
const APPROVE_STATUS = "Approved"
const REJECT_STATUS = "Rejected"
const FILTERS = ["All", "Pending", "Approved", "Rejected", "Cancelled", "Complete"]

const iconBtn = "grid h-9 w-9 place-items-center rounded-lg transition"

const AdminAppointments = () => {
  const toast = useToast()
  const [appointments, setAppointments] = useState([])
  const [filter, setFilter] = useState("All")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [detail, setDetail] = useState(null)         // eye modal
  const [editData, setEditData] = useState(null)     // edit modal
  const [deleteData, setDeleteData] = useState(null) // delete modal

  // all appointments, or only one status (your /status/:status API)
  const getAppointments = async (status = filter) => {
    try {
      setLoading(true)
      const url = status === "All" ? "/api/appointment/allApointment" : `/api/appointment/status/${status}`
      const response = await api.get(url)
      setAppointments(response.data.appointments || [])
    } catch (error) {
      console.log(error)
      setAppointments([])
      toast.error(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getAppointments(filter)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter])

  // eye icon: show the row at once, then load the full detail
  const getAllAppointmentDetail = async (row) => {
    setDetail(row)
    try {
      const response = await api.get(`/api/appointment/${row._id}`)
      setDetail(response.data.appointment)
    } catch (error) {
      console.log(error)
    }
  }

  const UpdateAppointment = async (newStatus) => {
    try {
      setSaving(true)
      const response = await api.put(`/api/appointment/update/${editData._id}`, { status: newStatus })
      toast.success(response.data.message)
      setEditData(null)
      getAppointments()
    } catch (error) {
      toast.error(getErrorMessage(error, "Update failed"))
    } finally {
      setSaving(false)
    }
  }

  const deleteAppointment = async () => {
    try {
      setSaving(true)
      const response = await api.delete(`/api/appointment/delete/${deleteData._id}`)
      toast.success(response.data.message)
      setDeleteData(null)
      getAppointments()
    } catch (error) {
      toast.error(getErrorMessage(error, "Delete failed"))
    } finally {
      setSaving(false)
    }
  }

  const columns = [
    { key: "patient", label: "Patient", render: (r) => <UserCell name={r.patient?.name || "Deleted patient"} sub={r.patient?.phone} /> },
    { key: "doctor", label: "Doctor", render: (r) => r.doctor?.name || "Deleted doctor" },
    { key: "department", label: "Department", render: (r) => r.department || r.doctor?.specialization || "—" },
    {
      key: "date",
      label: "Date",
      render: (r) => (
        <div>
          <p>{formatDate(r.appointmentDate)}</p>
          <p className="text-xs text-navy-800/60">{r.time || "—"}</p>
        </div>
      ),
    },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <div className="flex items-center gap-1">
          <button onClick={() => getAllAppointmentDetail(r)} className={`${iconBtn} text-brand-700 hover:bg-brand-50`} aria-label="View details" title="View details"><Eye size={16} /></button>
          <button onClick={() => setEditData(r)} className={`${iconBtn} text-navy-800 hover:bg-navy-900/5`} aria-label="Approve or reject" title="Approve or reject"><Pencil size={16} /></button>
          <button onClick={() => setDeleteData(r)} className={`${iconBtn} text-red-600 hover:bg-red-50`} aria-label="Delete" title="Delete"><Trash2 size={16} /></button>
        </div>
      ),
    },
  ]

  // status filter next to the search box
  const statusFilter = (
    <select
      value={filter}
      onChange={(e) => setFilter(e.target.value)}
      aria-label="Filter by status"
      className="rounded-xl border border-navy-900/10 bg-surface px-4 py-2.5 text-sm font-medium focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
    >
      {FILTERS.map((s) => (
        <option key={s} value={s}>{s === "All" ? "All statuses" : s}</option>
      ))}
    </select>
  )

  return (
    <>
      <PageHeader title="Appointments" subtitle="Track and manage every appointment in one place." />

      <DataTable
        columns={columns}
        rows={appointments}
        searchPlaceholder="Search patient, doctor, status..."
        toolbarExtra={statusFilter}
        loading={loading}
        emptyText={filter === "All" ? "No appointments yet." : `No ${filter.toLowerCase()} appointments.`}
      />

      {/* VIEW MODAL */}
      {detail && (
        <Modal title="Appointment details" onClose={() => setDetail(null)}>
          <dl>
            <DetailRow label="Patient" value={detail.patient?.name} />
            <DetailRow label="Patient phone" value={detail.patient?.phone} />
            <DetailRow label="Patient email" value={detail.patient?.email} />
            <DetailRow label="Doctor" value={detail.doctor?.name} />
            <DetailRow label="Department" value={detail.department || detail.doctor?.specialization} />
            <DetailRow label="Date" value={formatDate(detail.appointmentDate)} />
            <DetailRow label="Time" value={detail.time} />
            <DetailRow label="Status" value={<StatusBadge status={detail.status} />} />
            <DetailRow label="Reason" value={detail.reason} />
            {detail.rejectionReason && <DetailRow label="Rejection reason" value={detail.rejectionReason} />}
            {detail.notes && <DetailRow label="Doctor notes" value={detail.notes} />}
          </dl>
        </Modal>
      )}

      {/* EDIT MODAL: only Approve / Reject */}
      {editData && (
        <Modal title="Update status" onClose={() => setEditData(null)} width="max-w-md">
          <p className="text-sm text-navy-800/70">
            {editData.patient?.name || "Patient"}
            {editData.doctor?.name ? ` with ${editData.doctor.name}` : ""} — now <StatusBadge status={editData.status} />
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              disabled={saving}
              onClick={() => UpdateAppointment(APPROVE_STATUS)}
              className="rounded-xl bg-brand-700 py-3 text-sm font-bold text-white transition hover:bg-brand-800 disabled:opacity-60"
            >
              Approve
            </button>
            <button
              disabled={saving}
              onClick={() => UpdateAppointment(REJECT_STATUS)}
              className="rounded-xl border border-red-200 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
            >
              Reject
            </button>
          </div>
        </Modal>
      )}

      {/* DELETE MODAL */}
      {deleteData && (
        <ConfirmModal
          title="Delete appointment"
          text="This appointment will be deleted for good. This cannot be undone."
          confirmLabel="Delete appointment"
          danger
          loading={saving}
          onConfirm={deleteAppointment}
          onClose={() => setDeleteData(null)}
        />
      )}
    </>
  )
}

export default AdminAppointments
