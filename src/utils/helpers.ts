import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export const cn = (...inputs: ClassValue[]) => {
    return twMerge(clsx(inputs))
};
export function cleanConversation(raw: string) {
  return raw
    .replace(/AI:/g, "Assistant:")
    .replace(/User:/g, "User:")
    .replace(/\n+/g, "\n")
    .trim();
}
