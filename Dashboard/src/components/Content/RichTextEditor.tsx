import { useEffect, useRef, useState } from 'react'
import type { ClipboardEvent, MouseEvent } from 'react'
import toast from 'react-hot-toast'
import { SAFE_LINK_PATTERN, sanitizeHtml } from './helpers'

type RichTextEditorProps = {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

const TOOLBAR_BUTTONS = [
  { command: 'bold', text: 'B', title: 'Bold' },
  { command: 'italic', text: 'I', title: 'Italic' },
  { command: 'underline', text: 'U', title: 'Underline' },
  { command: 'formatBlock:h2', text: 'H2', title: 'Heading' },
  { command: 'formatBlock:h3', text: 'H3', title: 'Subheading' },
  { command: 'formatBlock:blockquote', text: 'Quote', title: 'Quote' },
  { command: 'insertUnorderedList', text: 'Bullets', title: 'Bulleted list' },
  { command: 'insertOrderedList', text: 'Numbers', title: 'Numbered list' },
  { command: 'link', text: 'Link', title: 'Add link' },
  { command: 'removeFormat', text: 'Clear', title: 'Clear formatting' },
]

const RichTextEditor = ({
  label,
  value,
  onChange,
  placeholder = 'Start writing…',
}: RichTextEditorProps) => {
  const editorRef = useRef<HTMLDivElement | null>(null)
  const linkInputRef = useRef<HTMLInputElement | null>(null)
  const savedRangeRef = useRef<Range | null>(null)
  const lastHtmlRef = useRef<string | null>(null)
  const [linkOpen, setLinkOpen] = useState(false)

  useEffect(() => {
    const editor = editorRef.current
    if (!editor) return

    const clean = sanitizeHtml(value)
    if (lastHtmlRef.current === clean) return

    if (sanitizeHtml(editor.innerHTML) !== clean) {
      editor.innerHTML = clean
    }
    lastHtmlRef.current = clean
  }, [value])

  useEffect(() => {
    const handleSelection = () => {
      const editor = editorRef.current
      const selection = window.getSelection()
      if (!editor || !selection || selection.rangeCount === 0) return

      const range = selection.getRangeAt(0)
      if (editor.contains(range.commonAncestorContainer)) {
        savedRangeRef.current = range.cloneRange()
      }
    }

    document.addEventListener('selectionchange', handleSelection)
    return () =>
      document.removeEventListener('selectionchange', handleSelection)
  }, [])

  useEffect(() => {
    if (linkOpen) linkInputRef.current?.focus()
  }, [linkOpen])

  const emit = () => {
    const editor = editorRef.current
    if (!editor) return

    const clean = sanitizeHtml(editor.innerHTML)
    lastHtmlRef.current = clean
    onChange(clean)
  }

  const restoreSelection = () => {
    const editor = editorRef.current
    if (!editor) return

    editor.focus()
    const range = savedRangeRef.current
    if (range && editor.contains(range.commonAncestorContainer)) {
      const selection = window.getSelection()
      if (selection) {
        selection.removeAllRanges()
        selection.addRange(range)
      }
    }
  }

  const runCommand = (command: string) => {
    if (command === 'link') {
      setLinkOpen((open) => !open)
      return
    }

    restoreSelection()

    if (command.startsWith('formatBlock:')) {
      const tag = command.split(':')[1]
      const current = (
        document.queryCommandValue('formatBlock') || ''
      ).toLowerCase()
      document.execCommand('formatBlock', false, current === tag ? 'p' : tag)
    } else {
      document.execCommand(command)
    }

    emit()
  }

  const applyLink = () => {
    const url = linkInputRef.current?.value.trim() ?? ''
    if (!SAFE_LINK_PATTERN.test(url)) {
      toast.error('Enter a full link starting with http:// or https://.')
      return
    }

    restoreSelection()
    document.execCommand('createLink', false, url)
    setLinkOpen(false)
    emit()
  }

  const handlePaste = (event: ClipboardEvent<HTMLDivElement>) => {
    event.preventDefault()
    const text = event.clipboardData.getData('text/plain')
    document.execCommand('insertText', false, text)
    emit()
  }

  const handleToolbarMouseDown = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
  }

  return (
    <div className="rt">
      <div className="tb" role="toolbar" aria-label="Formatting">
        {TOOLBAR_BUTTONS.map((button) => (
          <button
            key={button.command}
            type="button"
            className="tbb"
            title={button.title}
            aria-label={button.title}
            onMouseDown={handleToolbarMouseDown}
            onClick={() => runCommand(button.command)}
          >
            {button.text}
          </button>
        ))}
      </div>

      <div className="lk" hidden={!linkOpen}>
        <input
          ref={linkInputRef}
          className="lkin field flex-1"
          placeholder="https://example.com"
          aria-label="Link address"
        />
        <button
          type="button"
          className="btn btn-sm btn-pri"
          onClick={applyLink}
        >
          Apply
        </button>
      </div>

      <div
        ref={editorRef}
        className="re"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={label}
        data-ph={placeholder}
        onInput={emit}
        onPaste={handlePaste}
      />
    </div>
  )
}

export default RichTextEditor
