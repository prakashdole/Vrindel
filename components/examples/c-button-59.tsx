import {
  RiGithubFill,
  RiGoogleFill,
} from "@remixicon/react"

import { Button } from "@/components/ui/button"

export function SocialButtons({ google, github, onSelect }: {
  google: boolean
  github: boolean
  onSelect: (provider: "google" | "github") => void
}) {
  return (
    <div className="flex flex-col gap-2">
      <Button type="button" variant="outline" disabled={!google} onClick={() => onSelect("google")}>
        <RiGoogleFill
          data-icon="inline-start"
          aria-hidden="true"
          className="text-[#DB4437] dark:text-white/60"
          size={16}
        />
        <span className="text-muted-foreground">Continue with</span> Google
      </Button>
      <Button type="button" variant="outline" disabled={!github} onClick={() => onSelect("github")}>
        <RiGithubFill
          data-icon="inline-start"
          aria-hidden="true"
          className="text-[#333333] dark:text-white/60"
          size={16}
        />
        <span className="text-muted-foreground">Continue with</span> GitHub
      </Button>
    </div>
  )
}
