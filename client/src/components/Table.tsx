import type { ApplicationProps, ApplicationStatus, SettableStatus } from '@/types'
import StatusSelector from './StatusSelector'

interface TableProps {
  applications: ApplicationProps[]
  onStatusChange: (id: number, status: SettableStatus) => Promise<void>
  updatingId: number | null
}


export default function Table({ applications, onStatusChange, updatingId }: TableProps) {
  function colorRow(status: ApplicationStatus) {
    switch (status) {
      case 'active':
        return 'bg-emerald-50 dark:bg-emerald-950/20'
      case 'contacted':
        return 'bg-blue-50 dark:bg-blue-950/20'
      case 'rejected':
        return 'bg-rose-50 dark:bg-rose-950/20'
      case 'ghosted':
        return 'bg-red-900 dark:bg-zinc-800/50 text-slate-500 dark:text-zinc-400 line-through/opacity-70'
      default:
        return 'bg-white dark:bg-zinc-900'
    }
  }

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
            <th className="px-6 py-4">Notes</th>
            <th className="px-6 py-4">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white">
          {applications.map((application) => (
            <tr
              key={application.id}
              className={`${colorRow(application.effective_status)} hover:brightness-95 dark:hover:brightness-110 transition-all`}
            >
              <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">
                {application.company}
              </td>

              <td className="px-6 py-4 whitespace-nowrap">
                {application.role}
              </td>

              <td className="px-6 py-4 whitespace-nowrap">
                {application.location ?? '—'}
              </td>

              <td className="px-6 py-4 whitespace-nowrap">
                {application.applied_date}
              </td>

              <td className="px-6 py-4 whitespace-nowrap">
                {application.difficulty}
              </td>

              <td className="px-6 py-4 whitespace-nowrap">
                {application.application_type}
              </td>

              <td className="px-6 py-4 whitespace-nowrap">
                {application.source}
              </td>

              <td className="px-6 py-4 whitespace-nowrap">
                {application.effective_status}
              </td>

              <td className="px-6 py-4 max-w-xs truncate">
                {application.notes}
              </td>

              <td className="px-6 py-4 whitespace-nowrap">
                <StatusSelector
                  applicationId={application.id}
                  currentStatus={application.status}
                  isUpdating={updatingId === application.id}
                  onStatusChange={onStatusChange}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
