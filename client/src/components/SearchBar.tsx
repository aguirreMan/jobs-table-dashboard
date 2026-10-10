import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'



interface SearchBarProps {
    placeholder?: string
    value: string
    onSearch: (value: string) => void
}

export default function SearchBar({ placeholder = "browse companies", value, onSearch }: SearchBarProps) {

    function updateSearchBar(event: React.ChangeEvent<HTMLInputElement>) {
        onSearch(event.target.value)
    }

    function clearSearchBar() {
        onSearch('')
    }

    return (
        <div className='relative w-full max-w-md'>
            <Input
                type='text'
                value={value}
                onChange={updateSearchBar}
                placeholder={placeholder}
                className='pl-10 pr-10 w-full'
            />

            {value && (
                <Button
                    type='button'
                    variant='ghost'
                    size='sm'
                    onClick={clearSearchBar}
                    className='absolute right-2 top-1/2 -translate-y-1/2 hover:text-foreground transition-colors'
                    aria-label="Clear search"
                >
                    Clear
                </Button>
            )}
        </div>

    )
}