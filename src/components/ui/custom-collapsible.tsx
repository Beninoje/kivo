// CustomCollapsible.tsx
"use client"
import React, { useState, ReactNode } from "react";
import { ChevronDownIcon } from "lucide-react";

interface CollapsibleProps {
  title: string;
  children: ReactNode;
  extraLabel?: string;
}

export const CustomCollapsible = ({ title, children, extraLabel }: CollapsibleProps) => {
  const [open, setOpen] = useState(true);

  return (
    <div className="rounded-md p-3 border border-border/20">
      <div
        className="flex w-full items-center justify-between px-3 py-2 cursor-pointer select-none hover:bg-accent/60 rounded-lg transition"
        onClick={() => setOpen(!open)}
      >
        <span className="uppercase text-sm">{title}</span>
        <div className="flex items-center gap-2">
          {extraLabel && <span className="text-xs text-muted-foreground">{extraLabel}</span>}
          <ChevronDownIcon
            className={`w-4 h-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          />
        </div>
      </div>
      {open && <div className="mt-2">{children}</div>}
    </div>
  );
};
