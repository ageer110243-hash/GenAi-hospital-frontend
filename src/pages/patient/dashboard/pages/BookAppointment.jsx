import { useEffect, useMemo, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Calendar, FileText, Stethoscope, UserRound } from "lucide-react"
import api from "../../../../api"
import PageHeader from "../../../../components/dashboard/PageHeader"
import FormAlert from "../../../../components/FormAlert"
import { fieldClass, labelClass } from "../../../../components/dashboard/ProfilePage"
import { useToast } from "../../../../components/Toast"
import { formatDate, getErrorMessage, todayISO } from "../../../../utils/format"

const slots = ["09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM"]
const iconClass = "pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-brand-600"

// "02:30 PM" -> minutes since midnight
const toMinutes = (slot) => {
  const [time, ampm] = slot.split(" ")
  let [h, m] = time.split(":").map(Number)
  if (ampm === "PM" && h !== 12) h += 12
  if (ampm === "AM" && h === 12) h = 0
  return h * 60 + m
}

// on today only: a time that has already passed cannot be booked
const hasPassed = (date, slot) => {
  if (date !== todayISO()) return false
  const now = new Date()
  return toMinutes(slot) <= now.getHours() * 60 + now.getMinutes()
}

const initialForm = { doctor: "", department: "", appointmentDate: "", time: "", reason: "" }

const BookAppointment = () => {
  const toast = useToast()
  const navigate = useNavigate()
  const [params] = useSearchParams()

  const [doctors, setDoctors] = useState([])
  const [form, setForm] = useState(initialForm)
  const [bookedSlots, setBookedSlots] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // doctors (approved doctors only, the backend filters them)
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await api.get("/api/doctor/getall-doctors")
        const list = res.data.doctors || []
        setDoctors(list)

        // opened from the website with ?doctor=ID -> select that doctor
        const wanted = list.find((d) => d._id === params.get("doctor"))
        if (wanted) setForm((prev) => ({ ...prev, doctor: wanted._id, department: wanted.specialization }))
      } catch (err) {
        console.log(err)
        setError(getErrorMessage(err, "Could not load the doctors."))
      }
    }
    fetchDoctors()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // times that other patients already booked for this doctor and day
  useEffect(() => {
    if (!form.doctor || !form.appointmentDate) return
    let cancelled = false
    api
      .get("/api/appointment/booked-slots", { params: { doctor: form.doctor, date: form.appointmentDate } })
      .then((res) => !cancelled && setBookedSlots(res.data.slots || []))
      .catch(() => !cancelled && setBookedSlots([]))
    return () => {
      cancelled = true
    }
  }, [form.doctor, form.appointmentDate])

  const departments = useMemo(() => [...new Set(doctors.map((d) => d.specialization))].filter(Boolean), [doctors])
  const filteredDoctors = form.department ? doctors.filter((d) => d.specialization === form.department) : doctors
  const selectedDoctor = doctors.find((d) => d._id === form.doctor)
  // the list from the server only counts for the doctor + day it was loaded for
  const takenNow = form.doctor && form.appointmentDate ? bookedSlots : []

  const change = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value, ...(field === "appointmentDate" ? { time: "" } : {}) }))

  const handleBook = async (e) => {
    e.preventDefault()
    setError("")

    if (!form.department || !form.doctor || !form.appointmentDate || !form.time) {
      return setError("Please choose a department, doctor, date and time.")
    }
    if (!form.reason.trim()) return setError("Please write the reason for your visit.")

    try {
      setLoading(true)
      await api.post("/api/appointment/book", form)
      toast.success("Appointment booked. The doctor will confirm it soon.")
      navigate("/patient-dashboard/previous-appointments")
    } catch (err) {
      setError(getErrorMessage(err, "Booking failed. Please try again."))
      // somebody may have just taken the slot: refresh the list
      if (err.response?.status === 409) {
        setForm((prev) => ({ ...prev, time: "" }))
        setBookedSlots((prev) => [...prev, form.time])
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <PageHeader title="Book an appointment" subtitle="Choose a department, doctor and a time that suits you." />

      <form onSubmit={handleBook} className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 rounded-2xl border border-navy-900/5 bg-white p-6 shadow-sm sm:p-8 xl:col-span-2">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="department" className={labelClass}>Department</label>
              <div className="relative">
                <Stethoscope size={18} className={iconClass} />
                <select
                  id="department"
                  value={form.department}
                  onChange={(e) => setForm((prev) => ({ ...prev, department: e.target.value, doctor: "", time: "" }))}
                  className={`${fieldClass} pl-11 appearance-none`}
                >
                  <option value="" disabled>Select department</option>
                  {departments.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="doctor" className={labelClass}>Doctor</label>
              <div className="relative">
                <UserRound size={18} className={iconClass} />
                <select
                  id="doctor"
                  value={form.doctor}
                  onChange={(e) => setForm((prev) => ({ ...prev, doctor: e.target.value, time: "" }))}
                  className={`${fieldClass} pl-11 appearance-none`}
                >
                  <option value="" disabled>{form.department ? "Select doctor" : "Select a department first"}</option>
                  {filteredDoctors.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
                </select>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="date" className={labelClass}>Date</label>
              <div className="relative">
                <Calendar size={18} className={iconClass} />
                <input
                  id="date"
                  type="date"
                  value={form.appointmentDate}
                  onChange={change("appointmentDate")}
                  min={todayISO()}
                  className={`${fieldClass} pl-11`}
                />
              </div>
            </div>
          </div>

          {/* time slots */}
          <div>
            <p className={labelClass}>Available time slots</p>
            {!form.doctor || !form.appointmentDate ? (
              <p className="rounded-xl bg-surface p-4 text-sm text-navy-800/60">Choose a doctor and a date to see the free times.</p>
            ) : (
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {slots.map((s) => {
                  const unavailable = takenNow.includes(s) || hasPassed(form.appointmentDate, s)
                  return (
                    <button
                      type="button"
                      key={s}
                      disabled={unavailable}
                      onClick={() => setForm((prev) => ({ ...prev, time: s }))}
                      aria-pressed={form.time === s}
                      className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                        unavailable
                          ? "cursor-not-allowed border-navy-900/5 bg-surface text-navy-800/30 line-through"
                          : form.time === s
                            ? "border-brand-700 bg-brand-700 text-white shadow-lg shadow-brand-900/20"
                            : "border-navy-900/10 bg-surface hover:border-brand-500 hover:text-brand-700"
                      }`}
                    >
                      {s}
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <div>
            <label htmlFor="reason" className={labelClass}>Reason for visit</label>
            <div className="relative">
              <FileText size={18} className="pointer-events-none absolute left-4 top-4 text-brand-600" />
              <textarea
                id="reason"
                rows={4}
                maxLength={500}
                value={form.reason}
                onChange={change("reason")}
                placeholder="Briefly describe your symptoms..."
                className={`${fieldClass} pl-11 resize-none`}
              />
            </div>
          </div>

          <FormAlert text={error} />
        </div>

        {/* summary */}
        <div className="h-fit rounded-2xl bg-linear-to-br from-brand-700 via-brand-800 to-navy-900 p-8 text-white shadow-xl shadow-brand-900/20">
          <h2 className="text-lg font-bold">Appointment summary</h2>
          <dl className="mt-6 space-y-4 text-sm">
            {[
              ["Department", form.department || "—"],
              ["Doctor", selectedDoctor?.name || "—"],
              ["Date", form.appointmentDate ? formatDate(form.appointmentDate) : "—"],
              ["Time", form.time || "—"],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-white/10 pb-3">
                <dt className="text-white/60">{k}</dt>
                <dd className="text-right font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <button
            type="submit"
            disabled={loading}
            className="mt-8 w-full rounded-xl bg-gold-500 py-3.5 text-sm font-bold text-navy-950 transition hover:bg-gold-400 disabled:opacity-60"
          >
            {loading ? "Booking..." : "Confirm appointment"}
          </button>
        </div>
      </form>
    </>
  )
}

export default BookAppointment
