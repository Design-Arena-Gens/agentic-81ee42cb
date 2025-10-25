'use client'

import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import Editor from './components/Editor'
import { Page, Block } from './types'
import { v4 as uuidv4 } from 'uuid'

export default function Home() {
  const [pages, setPages] = useState<Page[]>([])
  const [currentPageId, setCurrentPageId] = useState<string | null>(null)

  useEffect(() => {
    const savedPages = localStorage.getItem('notion-clone-pages')
    if (savedPages) {
      const parsed = JSON.parse(savedPages)
      setPages(parsed)
      if (parsed.length > 0 && !currentPageId) {
        setCurrentPageId(parsed[0].id)
      }
    } else {
      const defaultPage: Page = {
        id: uuidv4(),
        title: 'Untitled',
        blocks: [
          {
            id: uuidv4(),
            type: 'text',
            content: '',
            level: 1,
          },
        ],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      }
      setPages([defaultPage])
      setCurrentPageId(defaultPage.id)
    }
  }, [])

  useEffect(() => {
    if (pages.length > 0) {
      localStorage.setItem('notion-clone-pages', JSON.stringify(pages))
    }
  }, [pages])

  const currentPage = pages.find((p) => p.id === currentPageId)

  const updatePage = (pageId: string, updates: Partial<Page>) => {
    setPages((prev) =>
      prev.map((p) =>
        p.id === pageId ? { ...p, ...updates, updatedAt: Date.now() } : p
      )
    )
  }

  const addPage = () => {
    const newPage: Page = {
      id: uuidv4(),
      title: 'Untitled',
      blocks: [
        {
          id: uuidv4(),
          type: 'text',
          content: '',
          level: 1,
        },
      ],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    }
    setPages((prev) => [...prev, newPage])
    setCurrentPageId(newPage.id)
  }

  const deletePage = (pageId: string) => {
    setPages((prev) => {
      const filtered = prev.filter((p) => p.id !== pageId)
      if (currentPageId === pageId && filtered.length > 0) {
        setCurrentPageId(filtered[0].id)
      }
      return filtered
    })
  }

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Sidebar
        pages={pages}
        currentPageId={currentPageId}
        onSelectPage={setCurrentPageId}
        onAddPage={addPage}
        onDeletePage={deletePage}
      />
      {currentPage && (
        <Editor
          page={currentPage}
          onUpdatePage={(updates) => updatePage(currentPage.id, updates)}
        />
      )}
    </div>
  )
}
