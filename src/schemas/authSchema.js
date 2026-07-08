import { z } from 'zod'

/**
 * Auth validatsiya sxemalari (Zod)
 * - Tez, type-safe, minimal kod
 * - Backend xatolarini ham ushbu yerda normalize qilamiz
 */

const passwordSchema = z
  .string()
  .min(4, "Parol kamida 4 ta belgi bo'lishi kerak")
  .max(64, "Parol 64 belgidan oshmasligi kerak")

const usernameSchema = z
  .string()
  .min(3, "Username kamida 3 ta belgi bo'lishi kerak")
  .max(32, "Username 32 belgidan oshmasligi kerak")
  .regex(/^[a-zA-Z0-9_.]+$/, "Faqat harflar, raqamlar, _ va . ruxsat etiladi")
  .transform((v) => v.toLowerCase())

const fullNameSchema = z
  .string()
  .trim()
  .min(2, "Ism va familiya kiriting")
  .max(64, "Juda uzun")

export const loginSchema = z.object({
  username: usernameSchema,
  password: z.string().min(1, "Parolni kiriting"),
})

export const registerSchema = z
  .object({
    username: usernameSchema,
    fullName: fullNameSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Parolni tasdiqlang"),
    bio: z.string().max(200, "Bio 200 belgidan oshmasligi kerak").optional().default(''),
    track: z.string().optional().default(''),
    grade: z.string().optional().default(''),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ['confirmPassword'],
    message: "Parollar mos kelmadi",
  })

/** Serverdan kelgan xatolarni Zod sxema ko'rinishiga moslashtirish */
export const parseServerErrors = (fieldErrors = {}) => {
  const out = {}
  for (const [key, val] of Object.entries(fieldErrors)) {
    out[key] = Array.isArray(val) ? val[0] : String(val)
  }
  return out
}

export const defaultLoginValues = { username: '', password: '' }
export const defaultRegisterValues = {
  username: '',
  fullName: '',
  password: '',
  confirmPassword: '',
  bio: '',
  track: '',
  grade: '',
}
