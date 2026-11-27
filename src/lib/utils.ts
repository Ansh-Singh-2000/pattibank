import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount: number): string {
  return `₹${new Intl.NumberFormat('en-IN').format(Math.round(amount))}`;
}

export function formatChips(amount: number): string {
  return formatINR(amount);
}

export const AVATAR_COLORS = [
  '#10B981', // Emerald
  '#F59E0B', // Gold
  '#38BDF8', // Cyan
  '#A855F7', // Purple
  '#EC4899', // Pink
  '#F97316', // Orange
  '#14B8A6', // Teal
  '#6366F1', // Indigo
  '#EAB308', // Yellow
  '#EF4444', // Crimson
];
