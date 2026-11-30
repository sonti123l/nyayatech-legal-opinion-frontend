import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/__layout/templates/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/__layout/templates/"!</div>
}
