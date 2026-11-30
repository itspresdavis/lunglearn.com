/** FormData values are strings; the educator API validates seats as an integer. */
export function serializeInquiry(form: FormData) {
  return {
    action: "inquiry" as const,
    organization: String(form.get("organization") ?? ""),
    email: String(form.get("email") ?? ""),
    seats: Number(form.get("seats")),
    note: String(form.get("note") ?? ""),
  };
}
