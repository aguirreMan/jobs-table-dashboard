import type { SettableStatus } from "@/types"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

interface StatusSelectProps {
    applicationId: number
    currentStatus: SettableStatus
    isUpdating: boolean
    onStatusChange: (id: number, status: SettableStatus) => Promise<void>
}

export default function StatusSelector({ applicationId, currentStatus, isUpdating, onStatusChange }: StatusSelectProps) {
    return (
        <Select<SettableStatus>
            value={currentStatus}
            disabled={isUpdating}
            onValueChange={(status) => {
                if (status === null) return
                void onStatusChange(applicationId, status)
            }}
        >
            <SelectTrigger className="min-w-36 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700">
                <SelectValue
                    placeholder={isUpdating ? 'updating' : 'changing status'}
                />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="active">
                    Active
                </SelectItem>
                <SelectItem value="contacted">
                    Contacted
                </SelectItem>
                <SelectItem value="rejected">
                    Rejected
                </SelectItem>
            </SelectContent>

        </Select>
    )
}