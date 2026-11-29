import { useEffect, useState } from "react"
import api from "../../../../api"
import ProfilePage from "../../../../components/dashboard/ProfilePage"
import { useToast } from "../../../../components/Toast"
import { getErrorMessage } from "../../../../utils/format"

const fields = [
  { name: "name", label: "Full name", placeholder: "Admin name", full: true },
  { name: "email", label: "Email", type: "email", placeholder: "admin@example.com", full: true },
]

const AdminProfile = () => {
  const toast = useToast()
  const [admin, setAdmin] = useState(null)

  useEffect(() => {
    const getAdminProfile = async () => {
      try {
        const { data } = await api.get("/api/admin/profile")
        setAdmin(data.admin)
      } catch (error) {
        console.log(error.response?.data || error.message)
      }
    }
    getAdminProfile()
  }, [])

  // return true when it worked, false when it failed
  const handleSave = async (formData) => {
    try {
      const { data } = await api.put(`/api/admin/update/${admin._id}`, formData)
      setAdmin(data.admin)
      toast.success("Profile updated successfully.")
      return true
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not update the profile."))
      return false
    }
  }

  if (!admin) return <p className="text-sm text-navy-800/60">Loading...</p>

  return (
    <ProfilePage
      name={admin.name}
      role="Administrator"
      email={admin.email}
      fields={fields}
      values={admin}
      onSubmit={handleSave}
      passwordUrl="/api/admin/update-password"
    />
  )
}

export default AdminProfile
