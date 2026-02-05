import { clsx, type ClassValue } from "clsx"
import { text } from "stream/consumers";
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
export const getNavItemClasses = (href: string, pathname: string) => {
  const isHome = href === "/dashboard";

  const isActive = 
  isHome ? pathname === "/dashboard" :
  pathname === href || pathname.startsWith(href + "/");
  return {
    button: isActive ? "bg-blue-950 hover:bg-blue-950 border border-blue-800" : "",
    icon: isActive ? "text-blue-400" : "",
    text: isActive ? "text-blue-50" : ""
  }
  
}