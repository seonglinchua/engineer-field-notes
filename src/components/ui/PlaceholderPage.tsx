export function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return (
    <>
      <h1>{title}</h1>
      <p>{description}</p>
      <p>Coming in a future release.</p>
    </>
  )
}
