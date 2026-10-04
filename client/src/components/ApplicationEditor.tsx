import type { ApplicationProps } from '@/types'
import ApplicationForm from './ApplicationForm'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'

interface ApplicationEditorProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    application: ApplicationProps
    onUpdated: (application: ApplicationProps) => void
}

export default function ApplicationEditor({ open, onOpenChange, application, onUpdated }: ApplicationEditorProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-lg'>
                <DialogHeader>
                    <DialogTitle>Edit application</DialogTitle>
                    <DialogDescription>
                        Update your application details
                    </DialogDescription>
                </DialogHeader>

                {open && (
                    <ApplicationForm
                        application={application}
                        onUpdated={(updated) => {
                            onUpdated(updated)
                            onOpenChange(false)
                        }}
                    />
                )}
            </DialogContent>
        </Dialog>
    )
}