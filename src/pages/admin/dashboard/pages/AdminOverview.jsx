import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { CalendarCheck, Stethoscope, UserCheck, Users } from "lucide-react"
import api from "../../../../api"
import PageHeader from "../../../../components/dashboard/PageHeader"
import StatCard from "../../../../components/dashboard/StatCard"
import DataTable from "../../../../components/dashboard/DataTable"
import StatusBadge from "../../../../components/dashboard/StatusBadge"
import UserCell from "../../../../components/dashboard/UserCell"
import { useToast } from "../../../../components/Toast"
import { formatDate, getErrorMessage, todayISO } from "../../../../utils/format"

const columns = [
  { key: "patient", label: "Patient", render: (r) => <UserCell name={r.patient?.name || "Deleted patient"} sub={r.patient?.phone} /> },
  { key: "doctor", label: "Doctor", render: (r) => r.doctor?.name || "Deleted doctor" },
  { key: "date", label: "When", render: (r) => <div><p>{formatDate(r.appointmentDate)}</p><p className="text-xs text-navy-800/60">{r.time || "—"}</p></div> },
  { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
]

const AdminOverview = () => {
  const toast = useToast()
  const [appointments, setAppointments] = useState([])
  const [doctors, setDoctors] = useState([])
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)

  // one function per call, same style as before
  const getAllAppointment = async () => {
    try {
      const response = await api.get("/api/appointment/allApointment")
      setAppointments(response.data.appointments || [])
    } catch (error) {
      console.log(error)
    }
  }

  const getAllDoctor = async () => {
    try {
      const response = await api.get("/api/admin/doctors")
      setDoctors(response.data.doctors || [])
    } catch (error) {
      console.log(error)
    }
  }

  const getPatient = async () => {
    try {
      const response = await api.get("/api/patient/getAll-patient")
      setPatients(response.data.patients || [])
    } catch (error) {
      console.log(error)
    }
  }

  useEffect(() => {
    Promise.all([getAllAppointment(), getAllDoctor(), getPatient()]).finally(() => setLoading(false))
  }, [])

  const reviewDoctor = async (id, action) => {
    if (action === "reject" && !window.confirm("Reject this doctor? The application will be deleted.")) return
    try {
      setBusyId(id)
      const response = await api.post(`/api/admin/${action}-doctor/${id}`)
      toast.success(response.data.message)
      await getAllDoctor()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setBusyId(null)
    }
  }

  const pendingDoctors = doctors.filter((d) => d.status === "pending")
  const today = todayISO()
  const todayCount = appointments.filter((a) => String(a.appointmentDate).slice(0, 10) === today).length
  const recent = appointments.slice(0, 5)

  return (
    <>
      <PageHeader title="Dashboard overview" subtitle="A quick look at how the hospital is doing today." />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Stethoscope} label="Total doctors" value={doctors.filter((d) => d.status === "Approved").length} note={`${pendingDoctors.length} waiting for approval`} />
        <StatCard icon={Users} label="Total patients" value={patients.length} tone="navy" note="Registered patients" />
        <StatCard icon={CalendarCheck} label="Appointments" value={appointments.length} tone="gold" note={`${todayCount} scheduled for today`} />
        <StatCard icon={UserCheck} label="Pending approvals" value={pendingDoctors.length} tone="red" note={pendingDoctors.length ? "Needs your review" : "All caught up"} />
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold">Recent appointments</h2>
            <Link to="/admin-dashboard/appointments" className="text-sm font-semibold text-brand-700 hover:text-brand-800">View all</Link>
          </div>
          <DataTable columns={columns} rows={recent} showToolbar={false} loading={loading} emptyText="No appointments yet." />
        </div>

        <div>
          <h2 className="mb-4 text-lg font-bold">Doctor approvals</h2>
          <div className="space-y-3 rounded-2xl border border-navy-900/5 bg-white p-5 shadow-sm">
            {pendingDoctors.length === 0 && (
              <p className="py-6 text-center text-sm text-navy-800/60">No doctors are waiting for approval.</p>
            )}
            {pendingDoctors.map((d) => (
              <div key={d._id} className="space-y-3 border-b border-navy-900/5 pb-4 last:border-0 last:pb-0">
                <UserCell name={d.name} sub={d.specialization} />
                <div className="grid grid-cols-2 gap-2">
                  <button disabled={busyId === d._id} onClick={() => reviewDoctor(d._id, "approve")} className="rounded-lg bg-brand-700 py-2 text-xs font-bold text-white transition hover:bg-brand-800 disabled:opacity-50">Approve</button>
                  <button disabled={busyId === d._id} onClick={() => reviewDoctor(d._id, "reject")} className="rounded-lg border border-red-200 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50">Reject</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

export default AdminOverview
