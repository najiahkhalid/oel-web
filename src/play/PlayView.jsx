import ModeToggle from '../components/ModeToggle.jsx'
import BadgeShelf from './BadgeShelf.jsx'
import Celebration from './Celebration.jsx'
import QuietXpSummary from './QuietXpSummary.jsx'
import StatsPanel from './StatsPanel.jsx'

// Owner: Zeeshan. Placeholder that already mounts Bilal's components.
// TODO: PlayTaskItem, FilterBar and animations.
export default function PlayView() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <h1>Play mode</h1>
      <ModeToggle />
      <QuietXpSummary />
      <StatsPanel />
      <BadgeShelf />
      <Celebration />
    </main>
  )
}
