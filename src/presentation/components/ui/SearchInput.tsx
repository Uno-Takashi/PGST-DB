import { useId } from 'react'
import { LuSearch } from 'react-icons/lu'

/** 絞り込みの検索欄。見出しは読み上げだけに出し、見た目はプレースホルダで示す。 */
export function SearchInput({
  value,
  onChange,
  label,
  placeholder,
}: {
  value: string
  onChange: (value: string) => void
  label: string
  placeholder: string
}) {
  const id = useId()
  return (
    <search className="glass-card flex items-center gap-2 rounded-full px-4 py-2 transition focus-within:border-gold/60 focus-within:shadow-[0_0_0_4px_rgb(242_193_78/0.12)]">
      <LuSearch aria-hidden className="text-muted shrink-0" />
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-white/35"
      />
    </search>
  )
}
