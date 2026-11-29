import { useEffect, useState } from "react"
import api from "../../../../api"
import ProfilePage from "../../../../components/dashboard/ProfilePage"
import { useToast } from "../../../../components/Toast"
import { getErrorMessage } from "../../../../utils/format"

// the values must match doctorModel.js
const fields = [
  { name: "name", label: "Full name", placeholder: "Dr. John Doe", full: true },
  { name: "email", label: "Email", type: "email", placeholder: "doctor@example.com" },
  { name: "phone", label: "Phone", type: "tel", placeholder: "03001234567" },
  { name: "specialization", label: "Specialization", options: ["General Physician", "Dermatologist", "Cardiologist", "ENT", "Psychologist", "Dentist"] },
  { name: "license", label: "License number", readOnly: true },
  { name: "gender", label: "Gender", options: ["Male", "Female", "Other"] },
  { name: "age", label: "Age", type: "number", placeholder: "35" },
  { name: "experience", label: "Experience (years)", type: "number", placeholder: "10" },
]

const DoctorProfile = () => {
  const toast = useToast()
  const [doctor, setDoctor] = useState(null)

  useEffect(() => {
    const getDoctorProfile = async () => {
      try {
        const { data } = await api.get("/api/doctor/profile")
        setDoctor(data.doctor)
      } catch (error) {
        console.log(error.response?.data || error.message)
      }
    }
    getDoctorProfile()
  }, [])

  // return true when it worked, false when it failed
  const handleSave = async (formData) => {
    try {
      const { data } = await api.put(`/api/doctor/update/${doctor._id}`, formData)
      setDoctor(data.doctor)
      toast.success("Profile updated successfully.")
      return true
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update the profile."))
      return false
    }
  }

  if (!doctor) return <p className="text-sm text-navy-800/60">Loading...</p>

  return (
    <ProfilePage
      name={doctor.name}
      role={doctor.specialization}
      email={doctor.email}
      fields={fields}
      values={doctor}
      onSubmit={handleSave}
      passwordUrl="/api/doctor/update-password"
    />
  )
}

export default DoctorProfile
