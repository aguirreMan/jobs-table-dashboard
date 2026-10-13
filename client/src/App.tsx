import { useState, useEffect } from 'react'
import type { ApplicationProps, SettableStatus } from './types'
import Table from './components/Table'
import ApplicationDialog from './components/ApplicationDialog'
import TableLegend from './components/TableLegend'


function App() {
  const [applications, setApplications] = useState<ApplicationProps[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const abortController = new AbortController()
    async function fetchApplications() {
      try {
        setLoading(true)
        const response = await fetch('http://localhost:3000/api/applications', { signal: abortController.signal })
        if (!response.ok) {
          throw new Error('Failed to fetch applications')
        }

        const data: ApplicationProps[] = await response.json()
        setApplications(data)
        //console.log(data)
      } catch (err) {

        if (err instanceof Error && err.name === 'AbortError') {
          return
        }
        setError(err instanceof Error ? err.message : 'An error occurred fetching job applications')
      } finally {
        setLoading(false)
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

      const response = await fetch(`http://localhost:3000/api/applications/${id}`,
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

      // 1. Fixed URL to include /api prefix
      const response = await fetch(`http://localhost:3000/api/applications/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete the application')
      }

      // 2. Directly update the single source of truth (applications state)
      setApplications((prev) => prev.filter((application) => application.id !== id))
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to delete application')
    } finally {
      setDeletingId(null) // 3. Reset loading state for the button/spinner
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
              setApplications((prevApplications) => [
                ...prevApplications,
                application,
              ])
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
                currentApplications.map((application) => application.id === updated.id ? updated : application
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