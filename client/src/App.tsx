import { useState, useEffect } from 'react'
import type { ApplicationProps, SettableStatus } from './types'
import Table from './components/Table'
import ApplicationDialog from './components/ApplicationDialog'
import TableLegend from './components/TableLegend'
import { API_URL } from './lib/api'

function App() {
  const [applications, setApplications] = useState<ApplicationProps[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const abortController = new AbortController()

    async function fetchApplications() {
      try {
        const response = await fetch(`${API_URL}/applications`, { signal: abortController.signal })

        if (!response.ok) {
          throw new Error('Failed to fetch applications')
        }

        const data: ApplicationProps[] = await response.json()

        if (!abortController.signal.aborted) {
          setApplications((currentApplications) => {
            // A create may have completed while the initial snapshot was in flight.
            const byId = new Map(data.map((application) => [application.id, application]))
            for (const application of currentApplications) {
              byId.set(application.id, application)
            }
            return [...byId.values()].sort((a, b) =>
              b.applied_date.localeCompare(a.applied_date)
            )
          })
        }

      } catch (err) {

        if (abortController.signal.aborted) return

        setError(err instanceof Error ? err.message : 'An error occurred fetching job applications')

      } finally {
        if (!abortController.signal.aborted) {
          setLoading(false)
        }
      }
    }
    fetchApplications()
    return () => {
      abortController.abort()
    }
  }, [])

  const [updateId, setUpdatedId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  async function updateTableStatus(id: number, status: SettableStatus) {
    try {
      setUpdatedId(id)
      setError(null)

      const response = await fetch(`${API_URL}/applications/${id}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status }),
        }
      )

      if (!response.ok) {
        throw new Error('Failed to update application status')
      }

      const updatedApplication: ApplicationProps = await response.json()

      setApplications((prev) => prev.map((application) => (application.id === id ? updatedApplication : application)))
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to update application status')
    } finally {
      setUpdatedId(null)
    }
  }

  async function deleteJobApplication(id: number) {
    try {
      setDeletingId(id)
      setError(null)

      const response = await fetch(`${API_URL}/applications/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete the application')
      }

      setApplications((prev) => prev.filter((application) => application.id !== id))
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to delete application')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-[1600px] px-6 py-10 lg:px-10">
        <header className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Job Dashboard
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Track applications, outcomes, and your job search.
            </p>
          </div>
          <ApplicationDialog
            onCreated={(application) => {
              setApplications((prevApplications) =>
                [
                  ...prevApplications.filter((current) => current.id !== application.id),
                  application,
                ].sort((a, b) => b.applied_date.localeCompare(a.applied_date))
              )
            }}
          />

        </header>

        {error && (
          <div className="mb-6 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3">
            <p className="text-sm text-destructive">
              {error}
            </p>
          </div>
        )}

        <div className="mb-4">
          <TableLegend />
        </div>

        {loading ? (
          <p className="text-sm text-muted-foreground">
            Loading applications...
          </p>
        ) : (
          <Table
            applications={applications}
            onStatusChange={updateTableStatus}
            onDelete={deleteJobApplication}
            updatingId={updateId}
            deletingId={deletingId}
            onUpdated={(updated) => {
              setApplications((currentApplications) =>
                currentApplications
                  .map((application) =>
                    application.id === updated.id ? updated : application
                  )
                  .sort((a, b) =>
                    b.applied_date.localeCompare(a.applied_date)
                  )
              )
            }}
          />
        )}
      </div>
    </main>
  )
}

export default App
