import { clsx, type ClassValue } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatDate(date: string): string {
  return new Date(date + 'T00:00:00').toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function initials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export const STATUS_LABELS: Record<string, string> = {
  inicio: 'Inicio',
  proceso: 'En proceso',
  terminado: 'Terminado',
}

export const STATUS_COLORS: Record<string, string> = {
  inicio: 'bg-gray-100 text-gray-700',
  proceso: 'bg-amber-100 text-amber-700',
  terminado: 'bg-green-100 text-green-700',
}
