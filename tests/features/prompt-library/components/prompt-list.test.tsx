import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { PromptList } from '@/features/prompt-library/components/prompt-list'
import { EMPTY_PROMPT_LIBRARY_FILTER } from '@/features/prompt-library/selectors/prompt-library-selectors'
import { type PromptLibraryFilter } from '@/features/prompt-library/types'

const renderList = (filter: PromptLibraryFilter) => {
  const onFilterChange = vi.fn()

  render(
    <PromptList
      active
      activePromptId={null}
      catalogNumbers={new Map()}
      emptyReason="empty-filter"
      filter={filter}
      isLoading={false}
      onCapture={vi.fn()}
      onClearFilter={vi.fn()}
      onFilterChange={onFilterChange}
      onQueryChange={vi.fn()}
      onSelect={vi.fn()}
      onSortChange={vi.fn()}
      prompts={[]}
      query=""
      searchInputRef={createRef()}
      sort="created"
      totalCount={3}
    />,
  )

  return onFilterChange
}

afterEach(() => {
  cleanup()
})

describe('PromptList', () => {
  it('shows each part that narrows the list and lets it go from there', () => {
    const onFilterChange = renderList({
      project: 'Engineering',
      kind: 'sequence',
      pinned: true,
      tag: 'review',
    })

    fireEvent.click(screen.getByRole('button', { name: 'Stop filtering by sequences' }))
    fireEvent.click(screen.getByRole('button', { name: 'Stop filtering by pinned' }))
    fireEvent.click(screen.getByRole('button', { name: 'Stop filtering by #review' }))

    expect(onFilterChange).toHaveBeenCalledWith({ kind: null })
    expect(onFilterChange).toHaveBeenCalledWith({ pinned: false })
    expect(onFilterChange).toHaveBeenCalledWith({ tag: null })
  })

  it('offers nothing to let go while only a Project is chosen', () => {
    renderList({ ...EMPTY_PROMPT_LIBRARY_FILTER, project: 'Engineering' })

    expect(screen.queryByRole('button', { name: /Stop filtering/ })).toBeNull()
  })
})
