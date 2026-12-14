"use client"

import type { Ref } from "react"

import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { MenuIcon, XIcon } from "lucide-react"

export function MenuButton({ open, onToggle, ref }: {
  open: boolean
  onToggle: () => void
  ref: Ref<HTMLButtonElement>
}) {
  return (
    <Button
      type="button"
      ref={ref}
      aria-controls="sections"
      size="icon"
      variant="outline"
      aria-label={open ? "Close menu" : "Open menu"}
      aria-expanded={open}
      onClick={onToggle}
    >
      <span className="relative flex size-4 items-center justify-center">
        <MenuIcon aria-hidden="true" className={cn(
                          "absolute size-4 transition-all duration-200",
                          open
                            ? "scale-75 rotate-90 opacity-0"
                            : "scale-100 rotate-0 opacity-100"
                        )} />
        <XIcon aria-hidden="true" className={cn(
                          "absolute size-4 transition-all duration-200",
                          open
                            ? "scale-100 rotate-0 opacity-100"
                            : "scale-75 -rotate-90 opacity-0"
                        )} />
      </span>
    </Button>
  )
}
