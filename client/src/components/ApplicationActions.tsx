import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from '@/components/ui/alert-dialog'
import { EllipsisIcon } from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/react'

interface ApplicationActionsProps {
    applicationId: number
    isDeleting: boolean
    onDelete: (id: number) => Promise<void>
}

export default function ApplicationActions({ applicationId, isDeleting, onDelete }: ApplicationActionsProps) {
    const [alertDialog, setAlertDialog] = useState(false)
    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger
                    render={
                        <Button
                            disabled={isDeleting}
                            className="size-8 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                            variant='ghost'
                            aria-label="Application actions"
                        />}>

                    {isDeleting ? (
                        'Deleting...'
                    ) : (
                        <HugeiconsIcon
                            icon={EllipsisIcon}
                            size={18}
                            strokeWidth={1.8}
                        />
                    )}
                </DropdownMenuTrigger>

                <DropdownMenuContent>

                    <DropdownMenuGroup>
                        <DropdownMenuLabel>
                            Application Actions
                        </DropdownMenuLabel>
                        <DropdownMenuItem>
                            Edit Notes
                        </DropdownMenuItem>

                        <DropdownMenuItem
                            variant="destructive"
                            disabled={isDeleting}
                            onClick={() => setAlertDialog(true)}
                        >
                            Delete
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
            <AlertDialog open={alertDialog} onOpenChange={setAlertDialog}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete your Application
                            from our servers.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => {
                            void onDelete(applicationId)
                            setAlertDialog(false)
                        }}>
                            Continue
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}