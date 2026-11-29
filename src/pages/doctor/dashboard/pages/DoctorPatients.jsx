import { useEffect, useState } from "react"
import api from "../../../../api"
import PageHeader from "../../../../components/dashboard/PageHeader"
import DataTable from "../../../../components/dashboard/DataTable"
import UserCell from "../../../../components/dashboard/UserCell"

const columns = [
  { key: "name", label: "Patient", render: (r) => <UserCell name={r.name} sub={r.email} /> },
  { key: "phone", label: "Phone" },
  { key: "age", label: "Age" },
  { key: "gender", label: "Gender" },
  { key: "bloodGroup", label: "Blood group", render: (r) => <span className="rounded-lg bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700">{r.bloodGroup}</span> },
  { key: "disease", label: "Condition" },
]

const DoctorPatients = () => {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)

  // the backend now sends ONLY the patients who booked with this doctor
  const getAllPatient = async () => {
    try {
      const response = await api.get("/api/patient/getAll-patient")
      setPatients(response.data.patients || [])
    } catch (error) {
      console.log(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getAllPatient()
  }, [])

  return (
    <>
      <PageHeader title="My patients" subtitle="Patients who have booked appointments with you." />
      <DataTable columns={columns} rows={patients} searchPlaceholder="Search by name, condition..." loading={loading} emptyText="No patient has booked with you yet." />
    </>
  )
}

export default DoctorPatients
