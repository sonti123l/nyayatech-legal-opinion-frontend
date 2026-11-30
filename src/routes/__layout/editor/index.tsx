import { useState } from 'react'
import ProhibitedPropertySearch from '@/components/editor/ProhibitedPropertySearch'
import RetrieveDataFromIGRS from '@/components/editor/RetrieveDataFromIGRS'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/__layout/editor/')({
  component: RouteComponent,
})

type Tab = 'ec' | 'prohibited'

const TABS: { id: Tab; label: string; description: string }[] = [
  {
    id: 'ec',
    label: 'Encumbrance Certificate',
    description: 'Look up a registered document by its number, year and Sub-Registrar Office.',
  },
  {
    id: 'prohibited',
    label: 'Prohibited Properties',
    description:
      "Check whether a survey number or door number is on the AP Registration Department's prohibited list (Sec. 22-A).",
  },
]

function RouteComponent() {
  const [tab, setTab] = useState<Tab>('ec')
  const active = TABS.find((t) => t.id === tab)!

  return (
    <div className="mx-auto w-full max-w-6xl">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Retrieve Data from IGRS</h1>
        <p className="mt-1.5 text-sm text-slate-600">{active.description}</p>
      </header>

      <div role="tablist" aria-label="IGRS services" className="mb-6 flex gap-6 border-b border-slate-200">
        {TABS.map((t) => {
          const selected = t.id === tab
          return (
            <button
              key={t.id}
              id={`igrs-tab-${t.id}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`igrs-panel-${t.id}`}
              onClick={() => setTab(t.id)}
              className={[
                '-mb-px cursor-pointer border-b-2 px-1 pb-3 text-sm font-medium transition-colors outline-none',
                'focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-indigo-500',
                selected
                  ? 'border-indigo-600 text-indigo-700'
                  : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-800',
              ].join(' ')}
            >
              {t.label}
            </button>
          )
        })}
      </div>

      {/* Both panels stay mounted so switching tabs never cancels an EC search / OTP session. */}
      <div id="igrs-panel-ec" role="tabpanel" aria-labelledby="igrs-tab-ec" hidden={tab !== 'ec'}>
        <RetrieveDataFromIGRS />
      </div>
      <div
        id="igrs-panel-prohibited"
        role="tabpanel"
        aria-labelledby="igrs-tab-prohibited"
        hidden={tab !== 'prohibited'}
      >
        <ProhibitedPropertySearch />
      </div>
    </div>
  )
}
