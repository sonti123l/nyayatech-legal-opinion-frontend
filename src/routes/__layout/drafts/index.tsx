
import Editor from '@/components/draft/Editor'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/__layout/drafts/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div><Editor/></div>
}
