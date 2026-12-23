// Financial history comes from persisted capture/refund records, never redirects.
export function orderPaymentEvents(collections = []) {
  const events = [], seen = new Set()
  function append(type, record) {
    if (!record.id || record.deleted_at) return
    const id = type + ':' + record.id
    const at = Date.parse(record.created_at), amount = Number(record.amount)
    if (seen.has(id) || !Number.isFinite(at) || !Number.isFinite(amount) || amount <= 0) return
    seen.add(id)
    events.push({ id, type, at, amount: type === 'refund' ? -amount : amount })
  }
  for (const collection of collections) {
    for (const payment of collection.payments || []) {
      for (const capture of payment.captures || []) append('capture', capture)
      for (const refund of payment.refunds || []) {
        if (refund.status === 'succeeded') append('refund', refund)
      }
    }
  }
  return events.sort((a, b) => a.at - b.at || a.id.localeCompare(b.id))
}
