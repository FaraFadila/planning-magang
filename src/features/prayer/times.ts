import { CalculationMethod, Coordinates, PrayerTimes } from 'adhan'
import type { PrayerCity } from '../../storage/types'

export type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'
export const PRAYERS: { key: PrayerKey; label: string }[] = [
  { key: 'fajr', label: 'Subuh' },
  { key: 'dhuhr', label: 'Dzuhur' },
  { key: 'asr', label: 'Ashar' },
  { key: 'maghrib', label: 'Maghrib' },
  { key: 'isha', label: 'Isya' },
]

export const CITIES: PrayerCity[] = [
  { name: 'Surabaya', lat: -7.2575, lng: 112.7521 },
  { name: 'Sidoarjo', lat: -7.4478, lng: 112.7183 },
  { name: 'Gresik', lat: -7.1566, lng: 112.6555 },
  { name: 'Malang', lat: -7.9666, lng: 112.6326 },
  { name: 'Jakarta', lat: -6.2088, lng: 106.8456 },
  { name: 'Bandung', lat: -6.9175, lng: 107.6191 },
  { name: 'Semarang', lat: -6.9667, lng: 110.4167 },
  { name: 'Yogyakarta', lat: -7.7956, lng: 110.3695 },
  { name: 'Denpasar', lat: -8.6705, lng: 115.2126 },
  { name: 'Makassar', lat: -5.1477, lng: 119.4327 },
  { name: 'Medan', lat: 3.5952, lng: 98.6722 },
]

/**
 * Parameter mendekati standar Kemenag RI: sudut Subuh 20°, Isya 18°,
 * ditambah ihtiyat (pengaman) beberapa menit. Hasil bisa beda ±1–2 menit dari aplikasi Kemenag.
 */
function kemenag() {
  const p = CalculationMethod.Other()
  p.fajrAngle = 20
  p.ishaAngle = 18
  p.methodAdjustments = { fajr: 2, sunrise: -2, dhuhr: 3, asr: 2, maghrib: 2, isha: 2 }
  return p
}

export function prayerTimes(city: PrayerCity, date = new Date()): { key: PrayerKey; label: string; time: Date }[] {
  const t = new PrayerTimes(new Coordinates(city.lat, city.lng), date, kemenag())
  return PRAYERS.map((p) => ({ ...p, time: t[p.key] }))
}

/** Sholat berikutnya dari sekarang (kalau sudah lewat Isya, ambil Subuh besok). */
export function nextPrayer(city: PrayerCity, now = new Date()) {
  const today = prayerTimes(city, now).find((p) => p.time > now)
  if (today) return today
  const tomorrow = new Date(now)
  tomorrow.setDate(now.getDate() + 1)
  return prayerTimes(city, tomorrow)[0]
}

export const clock = (d: Date) => `${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`
