"use client"

import * as React from "react";

import { cn } from "@/lib/utils";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupTextarea,
} from "@/components/ui/input-group";

type ChatComposerVariant = "default" | "beam" | "card" | "border";

type ChatComposerInset = "default" | "lg";

type ChatComposerProps = React.ComponentProps<typeof InputGroup> & {
  variant?: ChatComposerVariant;
  inset?: ChatComposerInset;
  busy?: boolean;
};

type ChatComposerTextareaProps = React.ComponentProps<
  typeof InputGroupTextarea
> & {
  size?: "default" | "lg" | "auto" | "tall";
};

type ChatComposerInputProps = React.ComponentProps<typeof InputGroupInput>;

type ChatComposerAddonProps = React.ComponentProps<typeof InputGroupAddon>;

type ChatComposerSendProps = Omit<
  React.ComponentProps<typeof InputGroupButton>,
  "variant"
> & {
  shape?: "square" | "circle" | "rounded" | "stock";
  variant?: React.ComponentProps<typeof InputGroupButton>["variant"];
  busy?: boolean;
};

type ChatComposerContextValue = {
  variant: ChatComposerVariant;
  inset: ChatComposerInset;
  busy: boolean;
};

const ChatComposerContext = React.createContext<ChatComposerContextValue>({
  variant: "default",
  inset: "default",
  busy: false,
});

// A chat's composer box, keeping the stock input-group slot styles read; undimmed while Send is off. beam
// drops the ring for a Beam; card sits on the window's ground; border marks focus anywhere inside by the edge.
function ChatComposer({
  variant = "default",
  inset = "default",
  busy = false,
  className,
  ...props
}: ChatComposerProps) {
  const context = React.useMemo(
    () => ({ variant, inset, busy }),
    [variant, inset, busy],
  );

  return (
    <ChatComposerContext.Provider value={context}>
      <InputGroup
        data-chat-composer=""
        data-variant={variant}
        data-inset={inset === "default" ? undefined : inset}
        data-busy={busy || undefined}
        className={cn(
          variant === "card" &&
            "has-disabled:bg-transparent has-disabled:opacity-100 data-busy:border-foreground/30 dark:bg-card dark:has-disabled:bg-card has-[[data-slot=input-group-control]:focus-visible]:border-foreground/30 has-[[data-slot=input-group-control]:focus-visible]:ring-0",
          variant === "beam" &&
            "has-disabled:bg-transparent has-disabled:opacity-100 dark:has-disabled:bg-input/30 has-[[data-slot=input-group-control]:focus-visible]:border-input has-[[data-slot=input-group-control]:focus-visible]:ring-0",
          variant === "default" &&
            "has-disabled:bg-transparent has-disabled:opacity-100 dark:has-disabled:bg-input/30",
          variant === "border" &&
            "has-disabled:bg-transparent has-disabled:opacity-100 dark:has-disabled:bg-input/30 focus-within:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-0",
          className,
        )}
        {...props}
      />
    </ChatComposerContext.Provider>
  );
}

// The text-sm field on the stock control slot the rings read: default grows to 8rem, lg a 42px row, tall
// two to eight 20px lines (its 12px inset a margin, so the lines stay whole), auto the stock box.
function ChatComposerTextarea({
  size = "default",
  className,
  ...props
}: ChatComposerTextareaProps) {
  const { variant, inset } = React.useContext(ChatComposerContext);
  const fit =
    size === "auto" || size === "tall"
      ? size
      : variant === "card"
        ? "card"
        : size;

  return (
    <InputGroupTextarea
      className={cn(
        fit === "auto" && "text-sm",
        fit === "card" && "max-h-32 min-h-0 min-w-0 py-2.5 text-sm leading-5.5",
        fit === "lg" && "max-h-32 min-h-0 py-2.5 text-sm",
        fit === "default" && "max-h-32 min-h-0 text-sm",
        fit === "tall" && "max-h-40 min-h-10 py-0 text-sm leading-5",
        inset === "lg" && "px-3",
        inset === "lg" &&
          fit !== "tall" &&
          "pt-3 pb-3 group-has-[>[data-align=block-end]]/input-group:pb-0 group-has-[>[data-align=block-start]]/input-group:pt-0",
        inset === "lg" &&
          fit === "tall" &&
          "my-3 group-has-[>[data-align=block-end]]/input-group:mb-0 group-has-[>[data-align=block-start]]/input-group:mt-0",
        className,
      )}
      {...props}
    />
  );
}

// A one-line message field, text-sm at every width, on the stock control slot as the textarea.
function ChatComposerInput({ className, ...props }: ChatComposerInputProps) {
  const { inset } = React.useContext(ChatComposerContext);

  return (
    <InputGroupInput
      className={cn("text-sm", inset === "lg" && "px-3", className)}
      {...props}
    />
  );
}

// The stock addon. Under inset lg it keeps 12px from the box's sides and from the edge it sits on.
function ChatComposerAddon({
  align = "inline-start",
  className,
  ...props
}: ChatComposerAddonProps) {
  const { inset } = React.useContext(ChatComposerContext);
  const lg = inset === "lg";

  return (
    <InputGroupAddon
      align={align}
      className={cn(
        lg && align === "inline-start" && "ps-3",
        lg && align === "inline-end" && "pe-3",
        lg && align === "block-start" && "px-3 pt-3",
        lg && align === "block-end" && "px-3 pb-3",
        className,
      )}
      {...props}
    />
  );
}

// Send on the stock button slot, natively disabled while empty: a 28px square grey while off, a circle, the
// style's icon-sm rounded-md or the stock one. While busy it is the run's Stop, in ink; you swap its glyph.
function ChatComposerSend({
  shape = "square",
  variant,
  size = "icon-sm",
  busy,
  disabled,
  className,
  ...props
}: ChatComposerSendProps) {
  const composer = React.useContext(ChatComposerContext);
  const stops = busy ?? composer.busy;
  const flips =
    shape === "circle" || (shape === "square" && composer.variant === "card");

  return (
    <InputGroupButton
      data-chat-composer-send=""
      data-shape={shape}
      data-busy={stops || undefined}
      variant={variant ?? (flips && disabled ? "secondary" : "default")}
      size={size}
      disabled={disabled}
      className={cn(
        shape === "circle" &&
          "rounded-full disabled:opacity-100 disabled:text-muted-foreground",
        shape === "stock" &&
          "disabled:bg-input disabled:text-muted-foreground disabled:opacity-100 dark:disabled:bg-secondary",
        shape === "rounded" &&
          "rounded-md disabled:bg-input disabled:text-muted-foreground disabled:opacity-100 dark:disabled:bg-secondary",
        shape === "square" &&
          composer.variant === "card" &&
          "size-7 rounded-md disabled:bg-border disabled:text-muted-foreground disabled:opacity-100",
        shape === "square" &&
          composer.variant !== "card" &&
          "size-7 rounded-md disabled:bg-input disabled:text-muted-foreground disabled:opacity-100 dark:disabled:bg-secondary",
        stops &&
          "bg-foreground text-background transition-none hover:bg-foreground/80",
        className,
      )}
      {...props}
    />
  );
}

export {
  ChatComposer,
  ChatComposerAddon,
  ChatComposerInput,
  ChatComposerSend,
  ChatComposerTextarea,
};
export type {
  ChatComposerAddonProps,
  ChatComposerInset,
  ChatComposerInputProps,
  ChatComposerProps,
  ChatComposerSendProps,
  ChatComposerTextareaProps,
  ChatComposerVariant,
};
