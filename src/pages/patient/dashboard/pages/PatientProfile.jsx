import { useEffect, useState } from "react"
import api from "../../../../api"
import ProfilePage from "../../../../components/dashboard/ProfilePage"
import { useToast } from "../../../../components/Toast"
import { getErrorMessage } from "../../../../utils/format"

const fields = [
  { name: "name", label: "Full name", placeholder: "John Doe", full: true },
  { name: "email", label: "Email", type: "email", placeholder: "you@example.com" },
  { name: "phone", label: "Phone", type: "tel", placeholder: "03001234567" },
  { name: "gender", label: "Gender", options: ["Male", "Female", "Other"] },
  { name: "age", label: "Age", type: "number", placeholder: "25" },
  { name: "bloodGroup", label: "Blood group", options: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] },
  { name: "disease", label: "Disease / condition", placeholder: "e.g. Diabetes", full: true },
]

const PatientProfile = () => {
  const toast = useToast()
  const [patient, setPatient] = useState(null)

  useEffect(() => {
    const getPatientProfile = async () => {
      try {
        const { data } = await api.get("/api/patient/profile")
        setPatient(data.patient)
      } catch (error) {
        console.log(error.response?.data || error.message)
      }
    }
    getPatientProfile()
  }, [])

  // return true when it worked, false when it failed
  const handleSave = async (formData) => {
    try {
      const { data } = await api.put(`/api/patient/patient-update/${patient._id}`, formData)
      setPatient(data.patient)
      toast.success("Profile updated successfully.")
      return true
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update the profile."))
      return false
    }
  }

  if (!patient) return <p className="text-sm text-navy-800/60">Loading...</p>

  return (
    <ProfilePage
      name={patient.name}
      role="Patient"
      email={patient.email}
      fields={fields}
      values={patient}
      onSubmit={handleSave}
      passwordUrl="/api/patient/update-password"
    />
  )
}

export default PatientProfile
