"use client"

import { useState } from "react"
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { CheckIcon, CopyIcon } from "lucide-react"

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [manual, setManual] = useState(false)
  const { isCopied, copyToClipboard } = useCopyToClipboard({
    timeout: 1500, onError: () => setManual(true),
  })

  return <>
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            size="icon"
            variant="outline"
            aria-label={isCopied ? "Copied" : label}
            onClick={() => copyToClipboard(value)}
          >
            {isCopied ? (
              <CheckIcon aria-hidden="true" />
            ) : (
              <CopyIcon aria-hidden="true" />
            )}
          </Button>
        }
      />
      <TooltipContent>{isCopied ? "Copied" : label}</TooltipContent>
    </Tooltip>
    <Dialog open={manual} onOpenChange={setManual}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{label}</DialogTitle>
          <DialogDescription>Automatic copying is unavailable. Select the text and copy it manually.</DialogDescription>
        </DialogHeader>
        <Textarea aria-label="Text to copy" value={value} readOnly onFocus={event => event.target.select()} />
      </DialogContent>
    </Dialog>
  </>
}
