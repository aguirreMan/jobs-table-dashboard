export default function TableLegend() {
    return (
        <section className="flex flex-col gap-2 rounded-lg ">
            <h2 className="mb-2 text-sm font-semibold text-foreground">Status Legend</h2>
            <ul className="flex flex-wrap gap-4 list-none p-0 m-0">
                <li className="flex items-center gap-2 text-sm font-medium text-gray-700 capitalize">
                    <span className="w-3 h-3 rounded-full bg-status-active" />
                    active
                </li>
                <li className="flex items-center gap-2 text-sm font-medium text-gray-700 capitalize">
                    <span className="w-3 h-3 rounded-full bg-status-contacted" />
                    contacted
                </li>
                <li className="flex items-center gap-2 text-sm font-medium text-gray-700 capitalize">
                    <span className="w-3 h-3 rounded-full bg-status-rejected" />
                    rejected
                </li>
                <li className="flex items-center gap-2 text-sm font-medium text-gray-700 capitalize">
                    <span className="w-3 h-3 rounded-full bg-status-ghosted" />
                    ghosted
                </li>
            </ul>
        </section>
    )
}