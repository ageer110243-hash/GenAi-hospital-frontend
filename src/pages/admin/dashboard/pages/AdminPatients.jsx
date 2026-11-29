import { useEffect, useState } from "react"
import { Eye, Trash2 } from "lucide-react"
import api from "../../../../api"
import PageHeader from "../../../../components/dashboard/PageHeader"
import DataTable from "../../../../components/dashboard/DataTable"
import UserCell from "../../../../components/dashboard/UserCell"
import Modal, { ConfirmModal, DetailRow } from "../../../../components/dashboard/Modal"
import { useToast } from "../../../../components/Toast"
import { formatDate, getErrorMessage } from "../../../../utils/format"

const iconBtn = "grid h-9 w-9 place-items-center rounded-lg transition"

const AdminPatients = () => {
  const toast = useToast()
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState(null)
  const [deleteData, setDeleteData] = useState(null)
  const [saving, setSaving] = useState(false)

  const getAllPatient = async () => {
    try {
      const response = await api.get("/api/patient/getAll-patient")
      setPatients(response.data.patients || [])
    } catch (error) {
      console.log(error)
      toast.error(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getAllPatient()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const deletePatient = async () => {
    try {
      setSaving(true)
      const response = await api.delete(`/api/patient/patient-delete/${deleteData._id}`)
      toast.success(response.data.message)
      setDeleteData(null)
      getAllPatient()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  const columns = [
    { key: "name", label: "Patient", render: (r) => <UserCell name={r.name} sub={r.email} /> },
    { key: "age", label: "Age" },
    { key: "gender", label: "Gender" },
    { key: "bloodGroup", label: "Blood group", render: (r) => <span className="rounded-lg bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700">{r.bloodGroup}</span> },
    { key: "disease", label: "Condition" },
    {
      key: "actions",
      label: "Actions",
      render: (r) => (
        <div className="flex items-center gap-1">
          <button onClick={() => setView(r)} className={`${iconBtn} text-brand-700 hover:bg-brand-50`} aria-label="View details" title="View details"><Eye size={16} /></button>
          <button onClick={() => setDeleteData(r)} className={`${iconBtn} text-red-600 hover:bg-red-50`} aria-label="Delete patient" title="Delete patient"><Trash2 size={16} /></button>
        </div>
      ),
    },
  ]

  return (
    <>
      <PageHeader title="Patients" subtitle="View and manage all registered patients." />
      <DataTable columns={columns} rows={patients} searchPlaceholder="Search by name, email, condition..." loading={loading} emptyText="No patients have registered yet." />

      {view && (
        <Modal title="Patient details" onClose={() => setView(null)}>
          <dl>
            <DetailRow label="Name" value={view.name} />
            <DetailRow label="Email" value={view.email} />
            <DetailRow label="Phone" value={view.phone} />
            <DetailRow label="Age" value={view.age} />
            <DetailRow label="Gender" value={view.gender} />
            <DetailRow label="Blood group" value={view.bloodGroup} />
            <DetailRow label="Condition" value={view.disease} />
            <DetailRow label="Registered on" value={formatDate(view.createdAt)} />
          </dl>
        </Modal>
      )}

      {deleteData && (
        <ConfirmModal
          title="Delete patient"
          text={`${deleteData.name} and all of the patient’s appointments will be deleted. This cannot be undone.`}
          confirmLabel="Delete patient"
          danger
          loading={saving}
          onConfirm={deletePatient}
          onClose={() => setDeleteData(null)}
        />
      )}
    </>
  )
}

export default AdminPatients
