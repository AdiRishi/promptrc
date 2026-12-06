import { Show, UserButton } from '@clerk/tanstack-react-start'

import { KeyAction } from '@/components/ui/key-action'
import { Wordmark } from '@/features/prompt-library/components/library-pane'
import { SyncMark } from '@/features/prompt-library/components/sync-mark'
import { type PromptSyncMode, type PromptSyncStatus } from '@/features/prompt-library/types'
import { useColorScheme } from '@/lib/theme'
import { cn } from '@/lib/utils'

/** 1 library · 2 list · 3 entry. Narrow screens show one pane at a time. */
export type PaneId = 1 | 2 | 3

/** A pane gets a tab only at the widths where it can be off screen. */
const PANE_TABS = [
  { pane: 1, label: 'library', className: 'lg:hidden' },
  { pane: 2, label: 'list', className: 'md:hidden' },
  { pane: 3, label: 'entry', className: 'md:hidden' },
] as const satisfies ReadonlyArray<{ pane: PaneId; label: string; className: string }>

type TabLineProps = {
  activePane: PaneId
  syncMode: PromptSyncMode
  syncStatus: PromptSyncStatus
  onFocusPane: (pane: PaneId) => void
  onCapture: () => void
}

/**
 * The top line, laid out like tmux's: the brand and the panes as windows on
 * the left, and on the right what is true of the whole app, which is the
 * colorscheme, where the library is kept, and the account.
 */
export function TabLine({
  activePane,
  syncMode,
  syncStatus,
  onFocusPane,
  onCapture,
}: TabLineProps) {
  const colorScheme = useColorScheme()

  return (
    <header className="flex h-8 shrink-0 items-stretch gap-[2ch] max-md:h-11 max-md:gap-[1ch]">
      {/* The narrowest phones have room for the tabs and the account, and the page's heading
          still names the app. A failed save adds its mark to the account, so the wordmark
          gives way a little sooner. */}
      <Wordmark
        className={cn(
          'self-center max-sm:[&>.cursor-block]:hidden',
          syncStatus === 'error' ? 'max-[370px]:hidden' : 'max-[360px]:hidden',
        )}
      />
      <nav aria-label="Panes" className="flex items-stretch lg:hidden">
        <ol className="flex items-stretch">
          {PANE_TABS.map(({ pane, label, className }) => {
            const active = activePane === pane

            return (
              <li className={cn('flex', className)} key={pane}>
                <button
                  aria-current={active ? 'true' : undefined}
                  className={cn(
                    'px-[1ch] -outline-offset-2 transition-colors',
                    active ? 'bg-bg-sel text-fg' : 'text-fg-faint hover:bg-bg-hover hover:text-fg',
                  )}
                  onClick={() => onFocusPane(pane)}
                  type="button"
                >
                  <span className="max-md:hidden">
                    <span className={active ? 'text-accent' : undefined}>{pane}</span>:
                  </span>
                  {label}
                </button>
              </li>
            )
          })}
        </ol>
      </nav>
      {/* A phone has no `c` key, and no room here: its capture button is on the list. */}
      <KeyAction
        className="self-center font-semibold text-accent max-md:hidden"
        keys={['c']}
        label="capture"
        onClick={onCapture}
      />

      <div className="ml-auto flex items-center gap-[3ch]">
        <button
          className="group flex h-7 items-center gap-[1ch] px-[1ch] text-meta text-fg-faint transition-colors hover:bg-bg-hover hover:text-fg max-md:hidden"
          onClick={colorScheme.cycle}
          title="Cycle colorscheme (or :colorscheme <name>)"
          type="button"
        >
          scheme
          <span className="text-fg-dim underline decoration-line-strong underline-offset-4 transition-colors group-hover:text-fg">
            {colorScheme.scheme}
          </span>
          {colorScheme.preference === 'system' ? 'auto' : null}
        </button>
        <Account syncMode={syncMode} syncStatus={syncStatus} />
      </div>
    </header>
  )
}

type SyncProps = {
  syncMode: PromptSyncMode
  syncStatus: PromptSyncStatus
}

/** Where the library is kept, and the way to change that: sign in, or the account menu. */
function Account(sync: SyncProps) {
  return (
    <div className="flex items-center gap-[1ch] whitespace-nowrap">
      <Show when="signed-out">
        {/* A phone has room for the link alone, and the link says enough unless saving failed. */}
        <SyncState
          className={sync.syncStatus === 'error' ? undefined : 'max-md:hidden'}
          {...sync}
        />
        <span aria-hidden="true" className="text-fg-faint max-md:hidden">
          ·
        </span>
        <a className="link max-md:flex max-md:h-11 max-md:items-center" href="/sign-in">
          sign in<span className="max-md:sr-only"> to sync</span>
        </a>
      </Show>
      <Show when="signed-in">
        <SyncState {...sync} />
        <UserButton appearance={{ elements: { userButtonAvatarBox: 'size-5 rounded-sm' } }} />
      </Show>
    </div>
  )
}

function SyncState({ syncMode, syncStatus, className }: SyncProps & { className?: string }) {
  return (
    <span
      className={cn(
        'flex items-center gap-[1ch] text-meta',
        syncStatus === 'error' ? 'text-red' : 'text-fg-dim',
        className,
      )}
    >
      <SyncMark mode={syncMode} status={syncStatus} />
      <span className="max-md:sr-only">
        {syncStatus === 'error'
          ? 'sync error'
          : syncStatus === 'loading'
            ? 'mounting…'
            : syncMode === 'remote'
              ? 'cloud'
              : 'local'}
      </span>
    </span>
  )
}
