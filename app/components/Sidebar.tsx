import { Page } from '../types'
import { FiPlus, FiFile, FiTrash2, FiMenu } from 'react-icons/fi'
import styles from './Sidebar.module.css'
import { useState } from 'react'

interface SidebarProps {
  pages: Page[]
  currentPageId: string | null
  onSelectPage: (pageId: string) => void
  onAddPage: () => void
  onDeletePage: (pageId: string) => void
}

export default function Sidebar({
  pages,
  currentPageId,
  onSelectPage,
  onAddPage,
  onDeletePage,
}: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      <div className={styles.header}>
        <button 
          className={styles.collapseBtn}
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <FiMenu size={20} />
        </button>
        {!collapsed && (
          <>
            <h2 className={styles.title}>Workspace</h2>
            <button className={styles.addBtn} onClick={onAddPage} title="New page">
              <FiPlus size={20} />
            </button>
          </>
        )}
      </div>
      {!collapsed && (
        <div className={styles.pageList}>
          {pages.map((page) => (
            <div
              key={page.id}
              className={`${styles.pageItem} ${
                currentPageId === page.id ? styles.active : ''
              }`}
            >
              <button
                className={styles.pageButton}
                onClick={() => onSelectPage(page.id)}
              >
                <FiFile size={16} />
                <span className={styles.pageTitle}>
                  {page.title || 'Untitled'}
                </span>
              </button>
              <button
                className={styles.deleteBtn}
                onClick={(e) => {
                  e.stopPropagation()
                  if (confirm('Delete this page?')) {
                    onDeletePage(page.id)
                  }
                }}
                title="Delete page"
              >
                <FiTrash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
