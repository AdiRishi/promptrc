import { type ReactNode } from 'react'

import { Pane } from '@/components/ui/pane'
import { KindMark } from '@/features/prompt-library/components/kind-mark'
import { PROMPT_KIND_DEFINITIONS, PROMPT_KINDS } from '@/features/prompt-library/model/prompt-kinds'
import { isSameProject } from '@/features/prompt-library/model/prompt-projects'
import { type PromptLibraryFacets } from '@/features/prompt-library/selectors/prompt-library-selectors'
import { type PromptLibraryFilter } from '@/features/prompt-library/types'
import { cn } from '@/lib/utils'

type LibraryPaneProps = {
  facets: PromptLibraryFacets
  filter: PromptLibraryFilter
  active: boolean
  className?: string
  /** Changes some parts of the filter; the rest stay. */
  onFilterChange: (patch: Partial<PromptLibraryFilter>) => void
  onOpenFinder: () => void
  onOpenCommandLine: () => void
  onOpenHelp: () => void
}

const MAX_TAGS = 18

/** The prompt glyph + `rc`, as it would sit at the start of a shell line. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-baseline font-extrabold tracking-tight', className)}>
      <span className="text-accent">❯</span>
      <span className="ml-[0.5ch] text-fg">prompt</span>
      <span className="text-accent">rc</span>
      <span aria-hidden="true" className="cursor-block" />
    </span>
  )
}

export function LibraryPane({
  facets,
  filter,
  active,
  className,
  onFilterChange,
  onOpenFinder,
  onOpenCommandLine,
  onOpenHelp,
}: LibraryPaneProps) {
  const tags = facets.here.tags.slice(0, MAX_TAGS)

  return (
    <Pane active={active} className={cn('h-full', className)} index={1} title="library">
      <nav
        aria-label="Projects"
        className="scrollbar-term min-h-0 flex-1 overflow-y-auto pt-4 pb-2"
        data-pane-focus
      >
        <TreeHeading>projects/</TreeHeading>
        <FilterRow
          active={filter.project === null}
          count={facets.total}
          label="everything"
          lead={<Branch last={facets.projects.length === 0} />}
          onClick={() => onFilterChange({ project: null, tag: null })}
        />
        {facets.projects.map((project, index) => (
          <FilterRow
            active={filter.project !== null && isSameProject(filter.project, project.label)}
            count={project.count}
            key={project.key}
            label={`${project.label}/`}
            lead={<Branch last={index === facets.projects.length - 1} />}
            onClick={() => onFilterChange({ project: project.label, tag: null })}
          />
        ))}

        {tags.length > 0 ? (
          <>
            <TreeHeading>
              {filter.project === null ? 'tags/' : `tags in ${filter.project}/`}
            </TreeHeading>
            {tags.map((tag, index) => {
              const selected = filter.tag === tag.key

              return (
                <FilterRow
                  active={selected}
                  count={tag.count}
                  key={tag.key}
                  label={`#${tag.label}`}
                  lead={<Branch last={index === tags.length - 1} />}
                  onClick={() => onFilterChange({ tag: selected ? null : tag.key })}
                  pressed={selected}
                />
              )
            })}
          </>
        ) : null}
      </nav>

      {/* Fixed under the tree, so a long list of Projects never scrolls it away. */}
      <fieldset className="min-w-0 shrink-0 border-t border-line">
        <legend className="sr-only">Kinds and pinned</legend>
        <div className="py-1.5 max-md:grid max-md:py-0 min-[360px]:max-md:grid-cols-2">
          {PROMPT_KINDS.map((kind) => {
            const selected = filter.kind === kind

            return (
              <FilterRow
                active={selected}
                count={facets.here.kinds[kind]}
                key={kind}
                label={PROMPT_KIND_DEFINITIONS[kind].plural.toLowerCase()}
                lead={<KindMark className="mr-[1ch]" kind={kind} label={false} />}
                onClick={() => onFilterChange({ kind: selected ? null : kind })}
                pressed={selected}
              />
            )
          })}
          <FilterRow
            active={filter.pinned}
            count={facets.here.pinned}
            label="pinned"
            lead={
              <span
                aria-hidden="true"
                className="mr-[1ch] w-[2ch] shrink-0 text-center text-yellow"
              >
                ★
              </span>
            }
            onClick={() => onFilterChange({ pinned: !filter.pinned })}
            pressed={filter.pinned}
          />
        </div>
      </fieldset>

      {/* With a keyboard these are keys, hinted in the message row. Touch needs buttons. */}
      <div className="flex border-t border-line px-[1ch] text-fg-dim md:hidden">
        {[
          { label: 'find', onClick: onOpenFinder },
          { label: 'command', onClick: onOpenCommandLine },
          { label: 'manual', onClick: onOpenHelp },
        ].map((launcher) => (
          <button
            className="h-11 px-[1ch] transition-colors hover:bg-bg-hover hover:text-fg"
            key={launcher.label}
            onClick={launcher.onClick}
            type="button"
          >
            {launcher.label}
          </button>
        ))}
      </div>
    </Pane>
  )
}

function TreeHeading({ children }: { children: ReactNode }) {
  return <p className="mt-4 mb-1 px-[2ch] text-meta text-fg-faint first:mt-0">{children}</p>
}

type FilterRowProps = {
  active: boolean
  count: number
  label: string
  /** What sits before the label: a tree branch, or a kind's glyph. */
  lead: ReactNode
  onClick: () => void
  /** Set for toggles (tags, kinds, pinned); rows that move you (Projects) leave it out. */
  pressed?: boolean
}

function FilterRow({ active, count, label, lead, onClick, pressed }: FilterRowProps) {
  return (
    <button
      aria-current={pressed === undefined && active ? 'page' : undefined}
      aria-pressed={pressed}
      className={cn(
        'flex h-6 w-full items-center px-[2ch] text-left -outline-offset-2 transition-colors max-md:h-11',
        active
          ? 'row-selected font-semibold text-fg'
          : 'text-fg-dim hover:bg-bg-hover hover:text-fg',
      )}
      onClick={onClick}
      type="button"
    >
      {lead}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <span className="pl-[1ch] font-normal text-fg-faint tabular-nums">{count}</span>
    </button>
  )
}

/** The branch is drawn, not typed, so it stays unbroken at any row height. */
function Branch({ last }: { last: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative mr-[1ch] w-[2ch] shrink-0 self-stretch before:absolute before:top-0 before:left-[0.5ch] before:w-px before:bg-line-strong after:absolute after:top-1/2 after:left-[0.5ch] after:h-px after:w-[1.5ch] after:bg-line-strong',
        last ? 'before:h-1/2' : 'before:h-full',
      )}
    />
  )
}
