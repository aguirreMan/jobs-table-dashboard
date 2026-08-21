import type { ApplicationProps } from '../types'


export default function Table({ applications }: { applications: ApplicationProps[] }) {
  return (
    // Responsive wrapper prevents layout breaking on small screens
    <div className="w-full overflow-x-auto mt-10 rounded-xl border border-slate-200 shadow-sm">
      <table className="w-full border-collapse text-left text-sm text-slate-600">
        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-700 border-b border-slate-200">
          <tr>
            <th className="px-6 py-4">Company</th>
            <th className="px-6 py-4">Role</th>
            <th className="px-6 py-4">Location</th>
            <th className="px-6 py-4">Applied Date</th>
            <th className="px-6 py-4">Difficulty</th>
            <th className="px-6 py-4">Application type</th>
            <th className="px-6 py-4">Source</th>
            <th className="px-6 py-4">Application Status</th>
            <th className="px-6 py-4">Notes</th> {/* Added missing header for notes */}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white">
          {applications.map((application) => (
            <tr key={application.id} className="hover:bg-slate-50 transition-colors odd:bg-white even:bg-slate-50/50">
              <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">{application.company}</td>
              <td className="px-6 py-4 whitespace-nowrap">{application.role}</td>
              <td className="px-6 py-4 whitespace-nowrap">{application.location}</td>
              <td className="px-6 py-4 whitespace-nowrap">{application. applied_date}</td>
              <td className="px-6 py-4 whitespace-nowrap">{application.difficulty}</td>
              <td className="px-6 py-4 whitespace-nowrap">{application. application_type}</td>
              <td className="px-6 py-4 whitespace-nowrap">{application.source}</td>
              <td className="px-6 py-4 whitespace-nowrap">{application.status}</td>
              <td className="px-6 py-4 max-w-xs truncate">{application?.notes}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
