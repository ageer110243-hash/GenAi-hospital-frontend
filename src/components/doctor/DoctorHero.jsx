
import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Stethoscope } from 'lucide-react'

const DoctorHero = () => {
  return (
    <section className="relative overflow-hidden bg-navy-950 py-20 text-white">
      <div className="container-x relative z-10 mx-auto grid items-center gap-10 px-6 md:grid-cols-2">

        <div>
          <span className="mb-4 inline-block rounded-full bg-white/10 px-4 py-2 text-sm text-blue-200">
            Our Medical Experts
          </span>

          <h1 className="text-4xl font-bold leading-tight md:text-5xl">
            Meet Our
            <span className="block text-blue-400">
              Expert Doctors
            </span>
          </h1>

          <p className="mt-6 max-w-lg leading-7 text-slate-300">
            Our experienced doctors are dedicated to providing
            quality healthcare and personalized treatment for every patient.
          </p>

          <Link
            to="/patient-signup"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-green-900 px-6 py-3 font-semibold text-white transition hover:bg-blue-600"
          >
            Book an Appointment
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="flex justify-center">
          <div className="flex h-64 w-64 items-center justify-center rounded-full bg-white/10 md:h-80 md:w-80">
            <Stethoscope size={130} className="text-blue-300" />
          </div>
        </div>

      </div>
    </section>
  )
}

export default DoctorHero
