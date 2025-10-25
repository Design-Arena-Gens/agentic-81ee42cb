import { Block, BlockType } from '../types'
import { useRef, useEffect, useState } from 'react'
import {
  FiType,
  FiMenu,
  FiCheckSquare,
  FiCode,
  FiMessageSquare,
} from 'react-icons/fi'
import styles from './BlockComponent.module.css'

interface BlockComponentProps {
  block: Block
  isFirst: boolean
  isLast: boolean
  onUpdate: (updates: Partial<Block>) => void
  onAddBlock: (type: BlockType) => string
  onDelete: () => void
  onDragStart: () => void
  onDragOver: (e: React.DragEvent) => void
  onDragEnd: () => void
  isDragging: boolean
}

export default function BlockComponent({
  block,
  isFirst,
  isLast,
  onUpdate,
  onAddBlock,
  onDelete,
  onDragStart,
  onDragOver,
  onDragEnd,
  isDragging,
}: BlockComponentProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const [showMenu, setShowMenu] = useState(false)
  const [menuSearch, setMenuSearch] = useState('')

  useEffect(() => {
    adjustHeight()
  }, [block.content])

  const adjustHeight = () => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = textarea.scrollHeight + 'px'
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      const newBlockId = onAddBlock('text')
      setTimeout(() => {
        const nextBlock = document.querySelector(
          `[data-block-id="${newBlockId}"] textarea`
        ) as HTMLTextAreaElement
        nextBlock?.focus()
      }, 0)
    } else if (e.key === 'Backspace' && block.content === '' && !isFirst) {
      e.preventDefault()
      onDelete()
    } else if (e.key === '/' && block.content === '') {
      e.preventDefault()
      setShowMenu(true)
      setMenuSearch('')
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value
    
    if (value.startsWith('/')) {
      setShowMenu(true)
      setMenuSearch(value.slice(1))
    } else {
      setShowMenu(false)
      onUpdate({ content: value })
    }
  }

  const blockTypes = [
    { type: 'text' as BlockType, label: 'Text', icon: FiType, desc: 'Plain text' },
    { type: 'heading1' as BlockType, label: 'Heading 1', icon: FiType, desc: 'Large heading' },
    { type: 'heading2' as BlockType, label: 'Heading 2', icon: FiType, desc: 'Medium heading' },
    { type: 'heading3' as BlockType, label: 'Heading 3', icon: FiType, desc: 'Small heading' },
    { type: 'bulletList' as BlockType, label: 'Bullet List', icon: FiMenu, desc: 'Simple list' },
    { type: 'numberedList' as BlockType, label: 'Numbered List', icon: FiMenu, desc: 'Numbered list' },
    { type: 'todo' as BlockType, label: 'Todo', icon: FiCheckSquare, desc: 'Task list' },
    { type: 'code' as BlockType, label: 'Code', icon: FiCode, desc: 'Code block' },
    { type: 'quote' as BlockType, label: 'Quote', icon: FiMessageSquare, desc: 'Block quote' },
  ]

  const filteredTypes = blockTypes.filter(
    (t) =>
      t.label.toLowerCase().includes(menuSearch.toLowerCase()) ||
      t.desc.toLowerCase().includes(menuSearch.toLowerCase())
  )

  const selectBlockType = (type: BlockType) => {
    onUpdate({ type, content: '' })
    setShowMenu(false)
    textareaRef.current?.focus()
  }

  const getPlaceholder = () => {
    if (block.type === 'text') return "Type '/' for commands"
    if (block.type === 'heading1') return 'Heading 1'
    if (block.type === 'heading2') return 'Heading 2'
    if (block.type === 'heading3') return 'Heading 3'
    if (block.type === 'code') return 'Code'
    if (block.type === 'quote') return 'Quote'
    return 'Type something...'
  }

  const getClassName = () => {
    const base = styles.textarea
    if (block.type === 'heading1') return `${base} ${styles.heading1}`
    if (block.type === 'heading2') return `${base} ${styles.heading2}`
    if (block.type === 'heading3') return `${base} ${styles.heading3}`
    if (block.type === 'code') return `${base} ${styles.code}`
    if (block.type === 'quote') return `${base} ${styles.quote}`
    return base
  }

  const renderBlockContent = () => {
    if (block.type === 'todo') {
      return (
        <div className={styles.todoWrapper}>
          <input
            type="checkbox"
            checked={block.checked || false}
            onChange={(e) => onUpdate({ checked: e.target.checked })}
            className={styles.checkbox}
          />
          <textarea
            ref={textareaRef}
            value={block.content}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="Todo"
            className={`${styles.textarea} ${block.checked ? styles.checked : ''}`}
            rows={1}
          />
        </div>
      )
    }

    if (block.type === 'bulletList') {
      return (
        <div className={styles.listWrapper}>
          <span className={styles.bullet}>•</span>
          <textarea
            ref={textareaRef}
            value={block.content}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="List item"
            className={styles.textarea}
            rows={1}
          />
        </div>
      )
    }

    if (block.type === 'numberedList') {
      return (
        <div className={styles.listWrapper}>
          <span className={styles.number}>1.</span>
          <textarea
            ref={textareaRef}
            value={block.content}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="List item"
            className={styles.textarea}
            rows={1}
          />
        </div>
      )
    }

    return (
      <textarea
        ref={textareaRef}
        value={block.content}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={getPlaceholder()}
        className={getClassName()}
        rows={1}
      />
    )
  }

  return (
    <div
      className={`${styles.block} ${isDragging ? styles.dragging : ''}`}
      data-block-id={block.id}
      draggable
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
    >
      <div className={styles.dragHandle}>
        <FiMenu size={16} />
      </div>
      <div className={styles.blockContent}>
        {renderBlockContent()}
        {showMenu && (
          <div className={styles.menu}>
            {filteredTypes.map((item) => (
              <button
                key={item.type}
                className={styles.menuItem}
                onClick={() => selectBlockType(item.type)}
              >
                <item.icon size={18} />
                <div className={styles.menuItemText}>
                  <div className={styles.menuItemLabel}>{item.label}</div>
                  <div className={styles.menuItemDesc}>{item.desc}</div>
                </div>
              </button>
            ))}
            {filteredTypes.length === 0 && (
              <div className={styles.menuEmpty}>No results</div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
