import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { CalendarDays, CheckCircle2, Clock, Users } from "lucide-react"
import api from "../../../../api"
import PageHeader from "../../../../components/dashboard/PageHeader"
import StatCard from "../../../../components/dashboard/StatCard"
import DataTable from "../../../../components/dashboard/DataTable"
import StatusBadge from "../../../../components/dashboard/StatusBadge"
import UserCell from "../../../../components/dashboard/UserCell"
import { todayISO } from "../../../../utils/format"

const columns = [
  { key: "patient", label: "Patient", render: (r) => <UserCell name={r.patient?.name || "Deleted patient"} sub={r.patient?.phone} /> },
  { key: "reason", label: "Reason", render: (r) => <span className="line-clamp-1 max-w-[16rem]">{r.reason}</span> },
  { key: "time", label: "Time", render: (r) => r.time || "—" },
  { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
]

const DoctorOverview = () => {
  const [appointments, setAppointments] = useState([]) // only THIS doctor appointments
  const [doctor, setDoctor] = useState(null)
  const [loading, setLoading] = useState(true)

  // call 1: this doctor appointments (the backend finds the doctor from the login cookie)
  const getAppointments = async () => {
    try {
      const response = await api.get("/api/appointment/doctor")
      setAppointments(response.data.appointments || [])
    } catch (error) {
      console.log(error.response?.data || error.message)
    }
  }

  // call 2: the doctor name for the heading
  const getDoctorProfile = async () => {
    try {
      const response = await api.get("/api/doctor/profile")
      setDoctor(response.data.doctor)
    } catch (error) {
      console.log(error.response?.data || error.message)
    }
  }

  useEffect(() => {
    Promise.all([getAppointments(), getDoctorProfile()]).finally(() => setLoading(false))
  }, [])

  const count = (status) => appointments.filter((a) => a.status === status).length
  // one patient can book many times, so every patient is counted once
  const totalPatients = new Set(appointments.map((a) => a.patient?._id).filter(Boolean)).size
  const today = todayISO()
  const todays = appointments
    .filter((a) => String(a.appointmentDate).slice(0, 10) === today)
    .sort((a, b) => String(a.time).localeCompare(String(b.time)))

  return (
    <>
      <PageHeader
        title={doctor ? `Welcome back, ${doctor.name}` : "Welcome back"}
        subtitle="Here is a summary of your appointments."
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={CalendarDays} label="Total appointments" value={appointments.length} note={`${count("Complete")} completed`} />
        <StatCard icon={Users} label="Total patients" value={totalPatients} tone="navy" note="Different patients" />
        <StatCard icon={Clock} label="Waiting for you" value={count("Pending")} tone="gold" note={count("Pending") ? "Approve or reject them" : "Nothing waiting"} />
        <StatCard icon={CheckCircle2} label="Approved" value={count("Approved")} tone="teal" note="Accepted by you" />
      </div>

      <div className="mb-4 mt-8 flex items-center justify-between">
        <h2 className="text-lg font-bold">Today’s schedule</h2>
        <Link to="/doctor-dashboard/appointments" className="text-sm font-semibold text-brand-700 hover:text-brand-800">All appointments</Link>
      </div>
      <DataTable columns={columns} rows={todays} showToolbar={false} loading={loading} emptyText="No appointments scheduled for today." />
    </>
  )
}

export default DoctorOverview
