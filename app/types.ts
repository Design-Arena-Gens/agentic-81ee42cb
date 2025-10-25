export type BlockType = 
  | 'text' 
  | 'heading1' 
  | 'heading2' 
  | 'heading3'
  | 'bulletList'
  | 'numberedList'
  | 'todo'
  | 'code'
  | 'quote'

export interface Block {
  id: string
  type: BlockType
  content: string
  level: number
  checked?: boolean
}

export interface Page {
  id: string
  title: string
  blocks: Block[]
  createdAt: number
  updatedAt: number
}
