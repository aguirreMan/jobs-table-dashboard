import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import ApplicationForm from '@/components/ApplicationForm'
import type { ApplicationProps } from '@/types'

type ApplicationDialogProps = {
  onCreated?: (application: ApplicationProps) => void
}

export default function ApplicationDialog({
  onCreated,
}: ApplicationDialogProps) {
  const [open, setOpen] = useState(false)

  function handleCreated(application: ApplicationProps) {
    onCreated?.(application)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        Add Application
      </DialogTrigger>

      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            Add application
          </DialogTitle>

          <DialogDescription>
            Enter the details for the job application you want to track.
          </DialogDescription>
        </DialogHeader>

        <ApplicationForm onCreated={handleCreated} />
      </DialogContent>
    </Dialog>
  )
}
