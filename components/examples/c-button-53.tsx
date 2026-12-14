import { Button } from "@/components/ui/button"
import { ArrowRightIcon } from "lucide-react"

export function SlidingLink({ href, label }: { href: string; label: string }) {
  return (
    <Button nativeButton={false} render={<a href={href} />} size="lg" className="group/sliding relative overflow-hidden rounded-full px-6">
      <span className="inline-flex items-center transition-transform duration-300 group-hover/sliding:-translate-x-2">
        {label}
      </span>
      <ArrowRightIcon aria-hidden="true" className="absolute right-2.5 translate-x-8 opacity-0 transition-all duration-300 group-hover/sliding:translate-x-0 group-hover/sliding:opacity-100" />
    </Button>
  )
}
