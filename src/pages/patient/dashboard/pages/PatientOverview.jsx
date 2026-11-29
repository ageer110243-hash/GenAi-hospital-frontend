import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ArrowRight, CalendarCheck, CalendarDays, CalendarPlus, CheckCircle2, Clock, FileText, History } from "lucide-react"
import api from "../../../../api"
import PageHeader from "../../../../components/dashboard/PageHeader"
import StatCard from "../../../../components/dashboard/StatCard"
import StatusBadge from "../../../../components/dashboard/StatusBadge"
import { ConfirmModal } from "../../../../components/dashboard/Modal"
import { useToast } from "../../../../components/Toast"
import { formatDate, getErrorMessage, todayISO } from "../../../../utils/format"

const quickActions = [
  { to: "/patient-dashboard/book-appointment", icon: CalendarPlus, label: "Book an appointment" },
  { to: "/patient-dashboard/previous-appointments", icon: History, label: "View my appointments" },
  { to: "/patient-dashboard/reports", icon: FileText, label: "Medical reports" },
]

const PatientOverview = () => {
  const toast = useToast()
  const [appointments, setAppointments] = useState([])
  const [patient, setPatient] = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)
  const [saving, setSaving] = useState(false)

  const getData = async () => {
    try {
      const [appointmentsRes, profileRes] = await Promise.all([
        api.get("/api/appointment/patient"),
        api.get("/api/patient/profile"),
      ])
      setAppointments(appointmentsRes.data.appointments || [])
      setPatient(profileRes.data.patient)
    } catch (error) {
      console.log(error.response?.data || error.message)
    }
  }

  useEffect(() => {
    getData()
  }, [])

  const cancelAppointment = async () => {
    try {
      setSaving(true)
      await api.put(`/api/appointment/cancel/${cancelTarget._id}`)
      toast.success("Appointment cancelled.")
      setCancelTarget(null)
      getData()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  // upcoming = waiting or approved, today or later, the nearest first
  const today = todayISO()
  const upcoming = appointments
    .filter((a) => ["Pending", "Approved"].includes(a.status) && String(a.appointmentDate).slice(0, 10) >= today)
    .sort((a, b) => new Date(a.appointmentDate) - new Date(b.appointmentDate) || String(a.time).localeCompare(String(b.time)))
  const next = upcoming[0]
  const count = (status) => appointments.filter((a) => a.status === status).length

  return (
    <>
      <PageHeader
        title={patient ? `Welcome back, ${patient.name}` : "Welcome back"}
        subtitle="Here is a summary of your appointments."
      />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={CalendarDays} label="Total appointments" value={appointments.length} tone="navy" note={`${count("Complete")} completed · ${count("Cancelled")} cancelled`} />
        <StatCard icon={CheckCircle2} label="Approved" value={count("Approved")} tone="teal" note="Confirmed by the doctor" />
        <StatCard icon={Clock} label="Pending" value={count("Pending")} tone="gold" note="Waiting for the doctor" />
        <StatCard icon={FileText} label="Visit reports" value={count("Complete")} tone="red" note="From completed visits" />
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-3">
        {/* next appointment */}
        <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-brand-700 via-brand-800 to-navy-900 p-8 text-white shadow-xl shadow-brand-900/20 xl:col-span-2">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full border border-gold-400/30" />
          <p className="text-sm font-semibold text-gold-300">Next appointment</p>

          {next ? (
            <>
              <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">{next.doctor?.name || "Doctor"}</h2>
              <p className="text-white/70">{next.department || next.doctor?.specialization}</p>
              <div className="mt-6 flex flex-wrap items-center gap-6 text-sm">
                <span className="flex items-center gap-2"><CalendarCheck size={16} className="text-gold-300" /> {formatDate(next.appointmentDate)}</span>
                <span className="flex items-center gap-2"><Clock size={16} className="text-gold-300" /> {next.time || "—"}</span>
                <span className="rounded-full bg-white/15 px-3 py-0.5 text-xs font-bold">{next.status}</span>
              </div>
              <div className="mt-8">
                <button onClick={() => setCancelTarget(next)} className="rounded-xl border border-white/30 px-5 py-3 text-sm font-bold transition hover:bg-white/10">
                  Cancel appointment
                </button>
              </div>
            </>
          ) : (
            <>
              <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">No upcoming appointment</h2>
              <p className="mt-2 text-white/70">Book a visit with one of our doctors.</p>
              <Link to="/patient-dashboard/book-appointment" className="mt-8 inline-flex rounded-xl bg-gold-500 px-5 py-3 text-sm font-bold text-navy-950 transition hover:bg-gold-400">
                Book an appointment
              </Link>
            </>
          )}
        </div>

        {/* quick actions */}
        <div className="rounded-2xl border border-navy-900/5 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold">Quick actions</h2>
          <div className="mt-4 space-y-3">
            {quickActions.map(({ to, icon: Icon, label }) => (
              <Link key={to} to={to} className="group flex items-center justify-between rounded-xl bg-surface p-4 text-sm font-semibold transition hover:bg-brand-50 hover:text-brand-700">
                <span className="flex items-center gap-3"><Icon size={18} className="text-brand-600" /> {label}</span>
                <ArrowRight size={16} className="transition group-hover:translate-x-1 motion-reduce:transition-none" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* latest 3 appointments */}
      {appointments.length > 0 && (
        <div className="mt-8 rounded-2xl border border-navy-900/5 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Latest appointments</h2>
            <Link to="/patient-dashboard/previous-appointments" className="text-sm font-semibold text-brand-700 hover:text-brand-800">View all</Link>
          </div>
          <ul className="mt-4 divide-y divide-navy-900/5">
            {appointments.slice(0, 3).map((a) => (
              <li key={a._id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-semibold">{a.doctor?.name || "Doctor"}</p>
                  <p className="text-xs text-navy-800/60">{formatDate(a.appointmentDate)} at {a.time || "—"}</p>
                </div>
                <StatusBadge status={a.status} />
              </li>
            ))}
          </ul>
        </div>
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

export default PatientOverview
