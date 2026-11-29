import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ClipboardList, FileText, Printer } from "lucide-react"
import api from "../../../../api"
import PageHeader from "../../../../components/dashboard/PageHeader"
import { formatDate } from "../../../../utils/format"

const escapeHtml = (s = "") =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;" }[c]))

// opens a clean page with the visit summary and the print dialog (save as PDF from there)
const printReport = (a) => {
  const w = window.open("", "_blank", "width=800,height=900")
  if (!w) return
  w.document.write(`<!doctype html><html><head><title>Visit report</title>
  <style>
    body{font-family:Arial,sans-serif;color:#0b2239;max-width:680px;margin:40px auto;padding:0 20px}
    h1{margin:0 0 4px;font-size:24px} .sub{color:#5b6b7b;margin-bottom:28px}
    table{width:100%;border-collapse:collapse;margin-bottom:24px} td{padding:8px 0;border-bottom:1px solid #e5e9ee;vertical-align:top}
    td:first-child{color:#5b6b7b;width:160px} .box{background:#f4f7f8;padding:16px;border-radius:8px;white-space:pre-line;line-height:1.6}
  </style></head><body>
  <h1>Visit report</h1><p class="sub">Aurelia Hospital</p>
  <table>
    <tr><td>Doctor</td><td>${escapeHtml(a.doctor?.name)}</td></tr>
    <tr><td>Department</td><td>${escapeHtml(a.department || a.doctor?.specialization)}</td></tr>
    <tr><td>Date</td><td>${escapeHtml(formatDate(a.appointmentDate))} ${escapeHtml(a.time)}</td></tr>
    <tr><td>Reason for visit</td><td>${escapeHtml(a.reason)}</td></tr>
  </table>
  <h3>Doctor notes</h3>
  <div class="box">${escapeHtml(a.notes || "No notes were written for this visit.")}</div>
  <script>window.onload=function(){window.print()}</script>
  </body></html>`)
  w.document.close()
}

// Reports = your completed visits with the notes your doctor wrote.
// (The old page showed fixed demo data.)
const MedicalReports = () => {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const { data } = await api.get("/api/appointment/patient")
        setReports((data.appointments || []).filter((a) => a.status === "Complete"))
      } catch (error) {
        console.log(error.response?.data || error.message)
      } finally {
        setLoading(false)
      }
    }
    fetchReports()
  }, [])

  return (
    <>
      <PageHeader title="Medical reports" subtitle="A summary of every completed visit, with your doctor’s notes." />

      {loading ? (
        <p className="text-sm text-navy-800/60">Loading...</p>
      ) : reports.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-navy-900/5 bg-white p-12 text-center shadow-sm">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-700"><ClipboardList size={24} /></span>
          <h2 className="text-lg font-bold">No reports yet</h2>
          <p className="max-w-sm text-sm text-navy-800/60">Your reports appear here after a doctor marks a visit as complete.</p>
          <Link to="/patient-dashboard/book-appointment" className="btn-primary mt-2 rounded-xl">Book an appointment</Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {reports.map((r) => (
            <div key={r._id} className="flex flex-col rounded-2xl border border-navy-900/5 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-brand-50 text-brand-700"><FileText size={22} /></span>
                <span className="rounded-full bg-surface px-3 py-1 text-xs font-bold text-navy-800/70">{r.department || r.doctor?.specialization}</span>
              </div>
              <h3 className="mt-5 text-base font-bold">{r.doctor?.name || "Doctor"}</h3>
              <p className="mt-1 line-clamp-1 text-sm text-navy-800/60">{r.reason}</p>
              <p className="mt-4 line-clamp-4 flex-1 whitespace-pre-line rounded-xl bg-surface p-3 text-sm text-navy-800">
                {r.notes || "No notes were written for this visit."}
              </p>
              <div className="mt-5 flex items-center justify-between border-t border-navy-900/5 pt-4">
                <span className="text-xs font-medium text-navy-800/50">{formatDate(r.appointmentDate)}</span>
                <button onClick={() => printReport(r)} className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 transition hover:text-brand-800">
                  <Printer size={14} /> Print / save PDF
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

export default MedicalReports
