import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function safeSetItem(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    console.warn(`[Storage Quota Exceeded] Could not save ${key} to localStorage`, error);
    try {
      localStorage.removeItem(key);
    } catch (e) {}
  }
}
