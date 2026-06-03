import * as React from "react"

import { cn } from "@/lib/utils"
import { Label } from "./label"

export interface InputProps extends React.ComponentProps<"input"> {
  label?: string;
  containerClassName?: string;
}

function Input({
  className,
  type,
  label,
  containerClassName,
  id,
  ...props
}: InputProps) {
  const inputElement = (
    <input
      id={id}
      type={type}
      data-slot="input"
      className={cn(
        "umss-input h-9",
        "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )

  if (label) {
    return (
      <div className={cn("flex flex-col gap-1.5", containerClassName)}>
        <Label htmlFor={id}>{label}</Label>
        {inputElement}
      </div>
    )
  }

  return inputElement
}

export { Input }
