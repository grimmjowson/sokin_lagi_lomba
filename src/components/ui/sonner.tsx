"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { resolvedTheme } = useTheme()
  const sonnerTheme = (resolvedTheme === "dark" ? "dark" : "light") as ToasterProps["theme"]

  return (
    <Sonner
      theme={sonnerTheme}
      className="toaster group"
      icons={{
        success: (
          <span className="w-6 h-6 rounded-full bg-status-mint-bg text-status-mint-text flex items-center justify-center shrink-0">
            <CircleCheckIcon className="size-3.5" />
          </span>
        ),
        info: (
          <span className="w-6 h-6 rounded-full bg-status-sky-bg text-accent-primary-text flex items-center justify-center shrink-0">
            <InfoIcon className="size-3.5" />
          </span>
        ),
        warning: (
          <span className="w-6 h-6 rounded-full bg-status-amber-bg text-status-amber-text flex items-center justify-center shrink-0">
            <TriangleAlertIcon className="size-3.5" />
          </span>
        ),
        error: (
          <span className="w-6 h-6 rounded-full bg-status-pink-bg text-status-pink-text flex items-center justify-center shrink-0">
            <OctagonXIcon className="size-3.5" />
          </span>
        ),
        loading: (
          <span className="w-6 h-6 rounded-full bg-bg-subtle text-text-secondary flex items-center justify-center shrink-0">
            <Loader2Icon className="size-3.5 animate-spin" />
          </span>
        ),
      }}
      style={
        {
          "--normal-bg": "var(--km-bg-surface)",
          "--normal-text": "var(--km-text-primary)",
          "--normal-border": "var(--km-border-subtle)",
          "--border-radius": "12px",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            "cn-toast !bg-bg-surface !text-text-primary !border !border-border-subtle !rounded-[12px] !px-4 !py-3.5 !gap-3 !shadow-[0_12px_32px_-8px_rgba(17,24,20,0.12),0_2px_6px_rgba(17,24,20,0.04)] !font-sans",
          title: "!text-[13px] !font-semibold !text-text-primary !tracking-[-0.01em]",
          description: "!text-xs !text-text-secondary !leading-snug",
          actionButton:
            "!bg-accent-primary hover:!bg-accent-primary-hover !text-white !rounded-[8px] !px-3 !py-1.5 !text-xs !font-semibold !h-auto",
          cancelButton:
            "!bg-bg-subtle hover:!bg-border-subtle !text-text-secondary !rounded-[8px] !px-2.5 !py-1.5 !text-xs !font-medium !h-auto",
          icon: "!w-6 !h-6 !m-0 !self-start !mt-0.5",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
