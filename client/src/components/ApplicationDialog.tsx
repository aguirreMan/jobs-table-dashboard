import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

import { Button } from '@/components/ui/button'

export default function ApplicationDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>
        Add Application
      </DialogTrigger>

      <DialogContent>
        <DialogTitle>Add Application</DialogTitle>

        <form>
          {/* form */}
        </form>
      </DialogContent>
    </Dialog>
  )
}
