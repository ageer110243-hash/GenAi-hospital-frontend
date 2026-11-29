import { useEffect, useState } from "react"
import { Check, Eye, Trash2, X } from "lucide-react"
import api from "../../../../api"
import PageHeader from "../../../../components/dashboard/PageHeader"
import DataTable from "../../../../components/dashboard/DataTable"
import StatusBadge from "../../../../components/dashboard/StatusBadge"
import UserCell from "../../../../components/dashboard/UserCell"
import Modal, { ConfirmModal, DetailRow } from "../../../../components/dashboard/Modal"
import { useToast } from "../../../../components/Toast"
import { formatDate, getErrorMessage } from "../../../../utils/format"

const iconBtn = "grid h-9 w-9 place-items-center rounded-lg transition"

const AdminDoctors = () => {
  const toast = useToast()
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState(null)
  const [confirm, setConfirm] = useState(null) // { doctor, mode: "reject" | "delete" }
  const [saving, setSaving] = useState(false)

  const getAllDoctor = async () => {
    try {
      const response = await api.get("/api/admin/doctors")
      setDoctors(response.data.doctors || [])
    } catch (error) {
      console.log(error)
      toast.error(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getAllDoctor()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const approvedDoctor = async (id) => {
    try {
      const response = await api.post(`/api/admin/approve-doctor/${id}`)
      toast.success(response.data.message)
      getAllDoctor()
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  // reject = delete the application, delete = remove an approved doctor
  const removeDoctor = async () => {
    const { doctor, mode } = confirm
    try {
      setSaving(true)
      const url = mode === "reject" ? `/api/admin/reject-doctor/${doctor._id}` : `/api/admin/delete-doctor/${doctor._id}`
      const response = mode === "reject" ? await api.post(url) : await api.delete(url)
      toast.success(response.data.message)
      setConfirm(null)
      getAllDoctor()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  const columns = [
    { key: "name", label: "Doctor", render: (r) => <UserCell name={r.name} sub={r.email} /> },
    { key: "specialization", label: "Specialization" },
    { key: "experience", label: "Experience", render: (r) => `${r.experience} yrs` },
    { key: "phone", label: "Phone" },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <div className="flex items-center gap-1">
          <button onClick={() => setView(r)} className={`${iconBtn} text-brand-700 hover:bg-brand-50`} aria-label="View details" title="View details"><Eye size={16} /></button>
          {r.status === "pending" ? (
            <>
              <button onClick={() => approvedDoctor(r._id)} className={`${iconBtn} text-brand-700 hover:bg-brand-50`} aria-label="Approve" title="Approve"><Check size={16} /></button>
              <button onClick={() => setConfirm({ doctor: r, mode: "reject" })} className={`${iconBtn} text-red-600 hover:bg-red-50`} aria-label="Reject" title="Reject"><X size={16} /></button>
            </>
          ) : (
            <button onClick={() => setConfirm({ doctor: r, mode: "delete" })} className={`${iconBtn} text-red-600 hover:bg-red-50`} aria-label="Delete doctor" title="Delete doctor"><Trash2 size={16} /></button>
          )}
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader title="Doctors" subtitle="Approve, review and manage all registered doctors." />
      <DataTable columns={columns} rows={doctors} searchPlaceholder="Search by name, email, specialization..." loading={loading} emptyText="No doctors have registered yet." />

      {view && (
        <Modal title="Doctor details" onClose={() => setView(null)}>
          <dl>
            <DetailRow label="Name" value={view.name} />
            <DetailRow label="Email" value={view.email} />
            <DetailRow label="Phone" value={view.phone} />
            <DetailRow label="Specialization" value={view.specialization} />
            <DetailRow label="License number" value={view.license} />
            <DetailRow label="Age" value={view.age} />
            <DetailRow label="Gender" value={view.gender} />
            <DetailRow label="Experience" value={`${view.experience} years`} />
            <DetailRow label="Registered on" value={formatDate(view.createdAt)} />
            <DetailRow label="Status" value={<StatusBadge status={view.status} />} />
          </dl>
        </Modal>
      )}

      {confirm && (
        <ConfirmModal
          title={confirm.mode === "reject" ? "Reject application" : "Delete doctor"}
          text={
            confirm.mode === "reject"
              ? `${confirm.doctor.name}’s application will be deleted.`
              : `${confirm.doctor.name} and all of the doctor’s appointments will be deleted. This cannot be undone.`
          }
          confirmLabel={confirm.mode === "reject" ? "Reject application" : "Delete doctor"}
          danger
          loading={saving}
          onConfirm={removeDoctor}
          onClose={() => setConfirm(null)}
        />
      )}
    </>
  )
}

export default AdminDoctors
