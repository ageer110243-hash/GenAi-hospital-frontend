
import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'
import SectionHeading from './SectionHeading'
import { Link } from 'react-router-dom'
import api from '../../api'

const Doctors = () => {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const { data } = await api.get('/api/doctor/getall-doctors')

        setDoctors((data.doctors || []).slice(0, 8))
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load doctors'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchDoctors()
  }, [])

  return (
    <section id="doctors" className="py-24">
      <div className="container-x">

        <SectionHeading
          eyebrow="Our specialists"
          title="Meet the doctors who"
          accent="care for you"
          text="Experienced, board-certified and committed to your wellbeing."
        />

        {loading && (
          <p className="mt-10 text-center">Loading doctors...</p>
        )}

        {error && (
          <p className="mt-10 text-center text-red-500">{error}</p>
        )}

        {!loading && !error && doctors.length === 0 && (
          <p className="mt-10 text-center">No doctors available.</p>
        )}

        {!loading && !error && doctors.length > 0 && (
          <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">

            {doctors.map((d) => (
              <article
                key={d._id}
                className="group overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-navy-900/5 transition hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-navy-900/10"
              >
                <div className="relative grid h-60 place-items-center bg-linear-to-br from-brand-100 to-brand-200">

                  <span className="grid h-28 w-28 place-items-center rounded-full bg-linear-to-br from-brand-600 to-navy-800 font-display text-4xl font-bold text-white ring-4 ring-white">
                    {d.name
                      ?.split(' ')
                      .slice(0, 2)
                      .map(word => word[0])
                      .join('')
                      .toUpperCase()}
                  </span>

                  <span className="absolute right-4 top-4 flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold shadow">
                    <Star size={12} className="fill-gold-500 text-gold-500" />
                    4.9
                  </span>

                </div>

                <div className="p-6 text-center">
                  <h3 className="text-2xl font-semibold">
                    {d.name}
                  </h3>

                  <p className="mt-1 text-sm font-medium text-brand-600">
                    {d.specialization}
                  </p>

                  <p className="text-xs text-navy-800/60">
                    {d.experience} years experience
                  </p>

                  <Link
                    to={`/patient-dashboard/book-appointment?doctor=${d._id}`}
                    className="btn-outline mt-5 w-full py-2.5"
                  >
                    Book now
                  </Link>
                </div>
              </article>
            ))}

          </div>
        )}

      </div>
    </section>
  )
}

export default Doctors
