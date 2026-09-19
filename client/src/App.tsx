import { useState, useEffect } from 'react'
import type { ApplicationProps, SettableStatus } from './types'
import Table from './components/Table'
import ApplicationDialog from './components/ApplicationDialog'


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
        console.log(data)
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

  return (
    <div className='p-20 '>
      <h2 className='text-3xl font-bold mb-4 items-center'>
        Job Dashboard
      </h2>
      {error && (
        <p className="text-red-500">
          {error}
        </p>
      )}

      {loading ? (
        <p>Loading...</p>
      ) : (
        <Table
          applications={applications}
          onStatusChange={updateTableStatus}
          updatingId={updateId}
        />
      )}
      <ApplicationDialog onCreated={(application) => {
        setApplications((prevApplications) => [...prevApplications, application])
      }} />
    </div>
  )
}

export default App
