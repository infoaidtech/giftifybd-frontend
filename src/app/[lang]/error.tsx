"use client"
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main" className="section">
      <h1>The gift room is taking a moment.</h1>
      <p>We couldn’t connect to the store. Please try again shortly.</p>
      <button className="btn" onClick={reset}>
        Try again
      </button>
    </main>
  )
}
