import bcrypt from "bcryptjs"

// BCrypt — same algorithm as Spring's BCryptPasswordEncoder (strength 10, $2a$).
// bcryptjs verifies the existing $2a$ hashes already stored by the Spring app.

export function hashPassword(raw: string): string {
  return bcrypt.hashSync(raw, 10)
}

export function verifyPassword(raw: string, encoded: string): boolean {
  return bcrypt.compareSync(raw, encoded)
}
