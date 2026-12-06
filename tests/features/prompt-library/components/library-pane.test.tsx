import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { LibraryPane } from '@/features/prompt-library/components/library-pane'
import {
  EMPTY_PROMPT_LIBRARY_FILTER,
  getPromptLibraryFacets,
} from '@/features/prompt-library/selectors/prompt-library-selectors'
import { type PromptLibraryFilter, type PromptRecord } from '@/features/prompt-library/types'

const createPrompt = (overrides: Partial<PromptRecord>): PromptRecord => ({
  id: 'prompt-alpha',
  kind: 'prompt',
  title: 'Alpha',
  body: 'Review the diff.',
  notes: '',
  category: 'Engineering',
  tags: [],
  images: [],
  runs: [],
  pinned: false,
  createdAt: '2026-04-24T00:00:00.000Z',
  updatedAt: '2026-04-24T00:00:00.000Z',
  uses: 0,
  ...overrides,
})

const prompts = [
  createPrompt({ id: 'a', kind: 'prompt' }),
  createPrompt({ id: 'b', kind: 'sequence', pinned: true }),
  createPrompt({ id: 'c', kind: 'sequence' }),
]

const renderPane = (filter: PromptLibraryFilter) => {
  const onFilterChange = vi.fn()

  render(
    <LibraryPane
      active
      facets={getPromptLibraryFacets(prompts, filter.project)}
      filter={filter}
      onFilterChange={onFilterChange}
      onOpenCommandLine={vi.fn()}
      onOpenFinder={vi.fn()}
      onOpenHelp={vi.fn()}
    />,
  )

  return onFilterChange
}

afterEach(() => {
  cleanup()
})

describe('LibraryPane', () => {
  it('names each kind with its count and narrows to it on a press', () => {
    const onFilterChange = renderPane(EMPTY_PROMPT_LIBRARY_FILTER)

    fireEvent.click(screen.getByRole('button', { name: /^sequences\s*2$/ }))

    expect(onFilterChange).toHaveBeenCalledWith({ kind: 'sequence' })
  })

  it('lets a kind and the pinned toggle go when pressed again', () => {
    const onFilterChange = renderPane({
      ...EMPTY_PROMPT_LIBRARY_FILTER,
      kind: 'sequence',
      pinned: true,
    })

    fireEvent.click(screen.getByRole('button', { name: /^sequences\s*2$/, pressed: true }))
    fireEvent.click(screen.getByRole('button', { name: /^pinned\s*1$/, pressed: true }))

    expect(onFilterChange).toHaveBeenCalledWith({ kind: null })
    expect(onFilterChange).toHaveBeenCalledWith({ pinned: false })
  })
})
