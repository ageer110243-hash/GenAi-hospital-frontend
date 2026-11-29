import { useEffect, useState } from "react"
import { Calendar, CheckCircle2, ClipboardCheck, Clock, Droplet, Phone, XCircle } from "lucide-react"
import api from "../../../../api"
import PageHeader from "../../../../components/dashboard/PageHeader"
import StatusBadge from "../../../../components/dashboard/StatusBadge"
import UserCell from "../../../../components/dashboard/UserCell"
import { ConfirmModal } from "../../../../components/dashboard/Modal"
import { useToast } from "../../../../components/Toast"
import { formatDate, getErrorMessage } from "../../../../utils/format"

const FILTERS = ["All", "Pending", "Approved", "Complete", "Rejected", "Cancelled"]

const DoctorAppointments = () => {
  const toast = useToast()
  const [appointments, setAppointments] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [filter, setFilter] = useState("All")
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [rejectTarget, setRejectTarget] = useState(null)
  const [notes, setNotes] = useState("") // notes written when the visit is completed

  const fetchAppointments = async () => {
    try {
      const response = await api.get("/api/appointment/doctor")
      const data = response.data.appointments || []
      setAppointments(data)
      setSelectedId((prev) => (data.some((a) => a._id === prev) ? prev : data[0]?._id ?? null))
    } catch (error) {
      console.log(error.response?.data || error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAppointments()
  }, [])

  // one helper for approve / reject / complete
  const runAction = async (action, id, body = {}, successText) => {
    try {
      setActionLoading(true)
      await api.put(`/api/appointment/${action}/${id}`, body)
      toast.success(successText)
      setNotes("")
      await fetchAppointments()
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update the appointment."))
    } finally {
      setActionLoading(false)
    }
  }

  const approveAppointment = (id) => runAction("approve", id, {}, "Appointment approved.")
  const completeAppointment = (id) => runAction("complete", id, { notes }, "Appointment marked as complete.")
  const rejectAppointment = async () => {
    await runAction("reject", rejectTarget._id, {}, "Appointment rejected.")
    setRejectTarget(null)
  }

  const visible = filter === "All" ? appointments : appointments.filter((a) => a.status === filter)
  const selected = appointments.find((a) => a._id === selectedId)

  return (
    <>
      <PageHeader title="Appointments" subtitle="Select an appointment to see the full details." />

      {loading ? (
        <p className="text-sm text-navy-800/60">Loading appointments...</p>
      ) : appointments.length === 0 ? (
        <p className="rounded-2xl border border-navy-900/5 bg-white p-10 text-center text-sm text-navy-800/60 shadow-sm">
          No one has booked an appointment with you yet.
        </p>
      ) : (
        <div className="grid gap-6 xl:grid-cols-5">
          {/* list */}
          <div className="xl:col-span-2">
            <div className="mb-4 flex flex-wrap gap-2">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                    filter === f
                      ? "border-brand-700 bg-brand-700 text-white"
                      : "border-navy-900/10 bg-white text-navy-800 hover:border-brand-600 hover:text-brand-700"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="max-h-[70vh] space-y-3 overflow-y-auto pr-1">
              {visible.length === 0 && <p className="py-8 text-center text-sm text-navy-800/60">No {filter.toLowerCase()} appointments.</p>}
              {visible.map((a) => (
                <button
                  key={a._id}
                  onClick={() => setSelectedId(a._id)}
                  className={`w-full rounded-2xl border bg-white p-4 text-left shadow-sm transition hover:shadow-lg hover:shadow-navy-900/5 ${
                    selectedId === a._id ? "border-brand-500 ring-2 ring-brand-200" : "border-navy-900/5"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <UserCell name={a.patient?.name || "Deleted patient"} sub={`${formatDate(a.appointmentDate)} at ${a.time || "—"}`} />
                    <StatusBadge status={a.status} />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* details */}
          {selected && (
            <div className="h-fit rounded-2xl border border-navy-900/5 bg-white p-6 shadow-sm sm:p-8 xl:col-span-3">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold">{selected.patient?.name || "Deleted patient"}</h2>
                  <p className="text-sm text-navy-800/60">
                    {selected.patient?.age ? `${selected.patient.age} years old` : "Age not available"}
                    {selected.patient?.gender ? ` · ${selected.patient.gender}` : ""}
                  </p>
                </div>
                <StatusBadge status={selected.status} />
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {[
                  { icon: Calendar, label: "Date", value: formatDate(selected.appointmentDate) },
                  { icon: Clock, label: "Time", value: selected.time || "—" },
                  { icon: Phone, label: "Phone", value: selected.patient?.phone || "—" },
                  { icon: Droplet, label: "Blood group", value: selected.patient?.bloodGroup || "—" },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-3 rounded-xl bg-surface p-4">
                    <span className="grid h-10 w-10 place-items-center rounded-lg bg-white text-brand-600"><Icon size={18} /></span>
                    <div>
                      <p className="text-xs font-semibold text-navy-800/50">{label}</p>
                      <p className="text-sm font-bold">{value}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <p className="text-sm font-semibold text-navy-800/70">Known condition</p>
                <p className="mt-2 rounded-xl bg-surface p-4 text-sm text-navy-800">{selected.patient?.disease || "Not provided"}</p>
              </div>

              <div className="mt-4">
                <p className="text-sm font-semibold text-navy-800/70">Reason for visit</p>
                <p className="mt-2 rounded-xl bg-surface p-4 text-sm leading-relaxed text-navy-800">{selected.reason || "No reason provided"}</p>
              </div>

              {/* what the doctor can do depends on the status */}
              {selected.status === "Pending" && (
                <div className="mt-6 flex flex-wrap justify-end gap-3">
                  <button disabled={actionLoading} onClick={() => setRejectTarget(selected)} className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50">
                    <XCircle size={16} /> Reject
                  </button>
                  <button disabled={actionLoading} onClick={() => approveAppointment(selected._id)} className="btn-primary rounded-xl disabled:opacity-50">
                    <CheckCircle2 size={16} /> Approve
                  </button>
                </div>
              )}

              {selected.status === "Approved" && (
                <div className="mt-6 rounded-xl border border-brand-200 bg-brand-50/50 p-5">
                  <label htmlFor="notes" className="text-sm font-semibold text-brand-800">Visit notes for the patient (optional)</label>
                  <textarea
                    id="notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Diagnosis, medicine, advice..."
                    className="mt-2 w-full resize-none rounded-xl border border-navy-900/10 bg-white p-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                  />
                  <div className="mt-3 flex justify-end">
                    <button disabled={actionLoading} onClick={() => completeAppointment(selected._id)} className="btn-primary rounded-xl disabled:opacity-50">
                      <ClipboardCheck size={16} /> Mark as complete
                    </button>
                  </div>
                </div>
              )}

              {selected.status === "Complete" && selected.notes && (
                <div className="mt-6">
                  <p className="text-sm font-semibold text-navy-800/70">Your visit notes</p>
                  <p className="mt-2 whitespace-pre-line rounded-xl bg-surface p-4 text-sm leading-relaxed text-navy-800">{selected.notes}</p>
                </div>
              )}

              {["Rejected", "Cancelled"].includes(selected.status) && (
                <p className="mt-6 rounded-xl bg-surface p-4 text-sm font-semibold text-navy-800">
                  This appointment was {selected.status.toLowerCase()}.
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {rejectTarget && (
        <ConfirmModal
          title="Reject appointment"
          text={`Reject the appointment of ${rejectTarget.patient?.name || "this patient"} on ${formatDate(rejectTarget.appointmentDate)}? The time slot becomes free again.`}
          confirmLabel="Reject appointment"
          danger
          loading={actionLoading}
          onConfirm={rejectAppointment}
          onClose={() => setRejectTarget(null)}
        />
      )}
    </>
  )
}

export default DoctorAppointments
