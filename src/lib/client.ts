export async function shop<T>(action: string, body?: unknown): Promise<T> {
  const res = await fetch(`/api/shop/${action}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { "Content-Type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || "Please try again")
  return data
}
