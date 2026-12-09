import { useState, useMemo } from 'react'
import type { ApplicationProps, ApplicationStatus, SettableStatus } from '@/types'
import StatusSelector from './StatusSelector'
import ApplicationActions from './ApplicationActions'
import SearchBar from './SearchBar'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface TableProps {
  applications: ApplicationProps[]
  onStatusChange: (id: number, status: SettableStatus) => Promise<void>
  updatingId: number | null
  onDelete: (id: number) => Promise<void>
  deletingId: number | null
  onUpdated: (application: ApplicationProps) => void
}

export default function Table({ applications, onStatusChange, updatingId, onDelete, deletingId, onUpdated }: TableProps) {
  console.count('Table render')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | 'all'>('all')
  const [notesExpanded, setNotesExpanded] = useState<number | null>(null)

  function colorRow(status: ApplicationStatus) {
    switch (status) {
      case 'active':
        return 'bg-status-active'
      case 'contacted':
        return 'bg-status-contacted'
      case 'rejected':
        return 'bg-status-rejected'
      case 'ghosted':
        return 'bg-status-ghosted text-muted-foreground'
      default:
        return 'bg-card'
    }
  }

  function toggleNotes(id: number) {
    setNotesExpanded((currentId) =>
      currentId === id ? null : id
    )
  }

  const difficultyColor: Record<string, string> = {
    'fair-game': 'text-difficulty-fair-game',
    'reach': 'text-difficulty-reach',
    'moonshot': 'text-difficulty-moonshot',
  }

  function formatDate(date: string) {
    const options = {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    } as const

    return new Date(date).toLocaleDateString('en-US', options)
  }

  const filteredApplications = useMemo(() => {
    const query = searchQuery.toLowerCase()

    return applications.filter((application) => {
      const matchesSearch =
        application.company.toLowerCase().includes(query) ||
        application.role.toLowerCase().includes(query)

      const matchesStatus =
        statusFilter === 'all' ||
        application.effective_status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [applications, searchQuery, statusFilter])


  const groupApplications = useMemo(() => {
    console.count('Grouping applications')

    return Object.groupBy(
      applications,
      app => app.effective_status
    )
  }, [applications])

  const activeCount = groupApplications.active?.length ?? 0
  const contactedCount = groupApplications.contacted?.length ?? 0
  const rejectedCount = groupApplications.rejected?.length ?? 0
  const ghostedCount = groupApplications.ghosted?.length ?? 0

  return (
    <>
      <SearchBar
        onSearch={setSearchQuery}
        value={searchQuery}
        placeholder='Browse companies or roles'
      />

      {/**Tab buttons here */}
      <Tabs className="mt-4 gap-4" value={statusFilter} onValueChange={setStatusFilter}>
        <TabsList>
          <TabsTrigger value='all'>All ({applications.length})</TabsTrigger>
          <TabsTrigger value="active">Active ({activeCount})</TabsTrigger>
          <TabsTrigger value="contacted">Contacted ({contactedCount})</TabsTrigger>
          <TabsTrigger value="rejected">Rejected ({rejectedCount})</TabsTrigger>
          <TabsTrigger value="ghosted">Ghosted ({ghostedCount})</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="w-full overflow-x-auto mt-10 rounded-xl border border-border shadow-sm">
        <table className="w-full border-collapse text-left text-sm text-card-foreground">
          <thead className="bg-secondary text-xs font-semibold uppercase tracking-wider text-muted-foreground">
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
              <th className="px-6 py-4">Status</th>
              <th className='px-6 py-4'>Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-card">
            {filteredApplications.map((application) => (
              <tr
                key={application.id}
                className={`${colorRow(application.effective_status)} hover:brightness-95 dark:hover:brightness-110 transition-all`}
              >
                <td className="px-6 py-4 font-semibold text-foreground whitespace-nowrap">
                  {application.company}
                </td>

                <td className="px-6 py-4 text-foreground whitespace-nowrap">
                  {application.role}
                </td>

                <td className="px-6 py-4 text-muted-foreground whitespace-nowrap">
                  {application.location}
                </td>

                <td className="px-6 py-4 text-muted-foreground whitespace-nowrap">
                  {formatDate(application.applied_date)}
                </td>

                <td className={`px-6 py-4 whitespace-nowrap font-medium ${difficultyColor[application.difficulty] ?? 'text-muted-foreground'
                  }`}
                >
                  {application.difficulty}
                </td>

                <td className="px-6 py-4 text-muted-foreground whitespace-nowrap">
                  {application.application_type}
                </td>

                <td className="px-6 py-4 text-muted-foreground whitespace-nowrap">
                  {application.source}
                </td>

                <td className="px-6 py-4 whitespace-nowrap">
                  {application.effective_status}
                </td>

                <td className="px-6 py-4 max-w-xs text-muted-foreground">
                  {application.notes && (
                    <button
                      type="button"
                      aria-expanded={notesExpanded === application.id}
                      onClick={() => toggleNotes(application.id)}
                      className={`block w-full max-w-xs text-left cursor-pointer
                      focus-visible:outline-2 focus-visible:outline-offset-2
                      focus-visible:outline-ring
                      ${notesExpanded === application.id
                          ? "whitespace-pre-wrap wrap-anywhere"
                          : "truncate"
                        }`}
                    >
                      {application.notes}
                    </button>
                  )}
                </td>

                <td className="px-6 py-4 whitespace-nowrap">
                  <StatusSelector
                    applicationId={application.id}
                    currentStatus={application.status}
                    isUpdating={updatingId === application.id}
                    onStatusChange={onStatusChange}
                  />
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <ApplicationActions
                    applicationId={application.id}
                    application={application}
                    onDelete={onDelete}
                    isDeleting={deletingId === application.id}
                    onUpdated={onUpdated}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
