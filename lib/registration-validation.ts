export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function isValidPhone(phone: string) {
  const digits = phone.replace(/\D/g, "")
  return (
    /^[+()\-\s\d]+$/.test(phone) && digits.length >= 7 && digits.length <= 15
  )
}
