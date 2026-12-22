import Link from "next/link"
export default function NotFound() {
  return (
    <main className="section">
      <h1>This gift has wandered off.</h1>
      <Link href="/en/shop">Explore all gifts →</Link>
    </main>
  )
}
