import { Page, Block, BlockType } from '../types'
import { v4 as uuidv4 } from 'uuid'
import BlockComponent from './BlockComponent'
import styles from './Editor.module.css'
import { useState } from 'react'

interface EditorProps {
  page: Page
  onUpdatePage: (updates: Partial<Page>) => void
}

export default function Editor({ page, onUpdatePage }: EditorProps) {
  const [draggedBlockId, setDraggedBlockId] = useState<string | null>(null)

  const updateTitle = (title: string) => {
    onUpdatePage({ title })
  }

  const updateBlock = (blockId: string, updates: Partial<Block>) => {
    const updatedBlocks = page.blocks.map((block) =>
      block.id === blockId ? { ...block, ...updates } : block
    )
    onUpdatePage({ blocks: updatedBlocks })
  }

  const addBlock = (afterBlockId: string, type: BlockType = 'text') => {
    const index = page.blocks.findIndex((b) => b.id === afterBlockId)
    const newBlock: Block = {
      id: uuidv4(),
      type,
      content: '',
      level: 1,
    }
    const updatedBlocks = [
      ...page.blocks.slice(0, index + 1),
      newBlock,
      ...page.blocks.slice(index + 1),
    ]
    onUpdatePage({ blocks: updatedBlocks })
    return newBlock.id
  }

  const deleteBlock = (blockId: string) => {
    if (page.blocks.length === 1) return
    const updatedBlocks = page.blocks.filter((b) => b.id !== blockId)
    onUpdatePage({ blocks: updatedBlocks })
  }

  const moveBlock = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return
    const updatedBlocks = [...page.blocks]
    const [movedBlock] = updatedBlocks.splice(fromIndex, 1)
    updatedBlocks.splice(toIndex, 0, movedBlock)
    onUpdatePage({ blocks: updatedBlocks })
  }

  const handleDragStart = (blockId: string) => {
    setDraggedBlockId(blockId)
  }

  const handleDragOver = (e: React.DragEvent, blockId: string) => {
    e.preventDefault()
    if (!draggedBlockId || draggedBlockId === blockId) return

    const draggedIndex = page.blocks.findIndex((b) => b.id === draggedBlockId)
    const targetIndex = page.blocks.findIndex((b) => b.id === blockId)

    if (draggedIndex !== -1 && targetIndex !== -1) {
      moveBlock(draggedIndex, targetIndex)
    }
  }

  const handleDragEnd = () => {
    setDraggedBlockId(null)
  }

  return (
    <div className={styles.editor}>
      <div className={styles.content}>
        <input
          type="text"
          className={styles.titleInput}
          placeholder="Untitled"
          value={page.title}
          onChange={(e) => updateTitle(e.target.value)}
        />
        <div className={styles.blocks}>
          {page.blocks.map((block, index) => (
            <BlockComponent
              key={block.id}
              block={block}
              isFirst={index === 0}
              isLast={index === page.blocks.length - 1}
              onUpdate={(updates) => updateBlock(block.id, updates)}
              onAddBlock={(type) => addBlock(block.id, type)}
              onDelete={() => deleteBlock(block.id)}
              onDragStart={() => handleDragStart(block.id)}
              onDragOver={(e) => handleDragOver(e, block.id)}
              onDragEnd={handleDragEnd}
              isDragging={draggedBlockId === block.id}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
