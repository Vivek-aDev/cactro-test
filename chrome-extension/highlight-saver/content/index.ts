import type { HighlightItem, RuntimeMessage } from '../src/types'

let bubbleEl: HTMLDivElement | null = null
let lastSelectionText = ''

function ensureBubble() {
	if (bubbleEl) return bubbleEl
	bubbleEl = document.createElement('div')
	bubbleEl.id = 'highlight-saver-bubble'
	bubbleEl.textContent = 'Save Highlight?'
	bubbleEl.style.position = 'fixed'
	bubbleEl.style.zIndex = '2147483647'
	bubbleEl.style.background = '#111827'
	bubbleEl.style.color = '#fff'
	bubbleEl.style.padding = '6px 10px'
	bubbleEl.style.borderRadius = '8px'
	bubbleEl.style.boxShadow = '0 4px 12px rgba(0,0,0,0.25)'
	bubbleEl.style.fontSize = '12px'
	bubbleEl.style.cursor = 'pointer'
	bubbleEl.style.userSelect = 'none'
	bubbleEl.style.display = 'none'
	document.documentElement.appendChild(bubbleEl)
	bubbleEl.addEventListener('click', onBubbleClick, { passive: true })
	return bubbleEl
}

function showBubbleAt(x: number, y: number) {
	const el = ensureBubble()
	const left = Math.max(8, Math.min(x, window.innerWidth - 8))
	const top = Math.max(8, Math.min(y, window.innerHeight - 8))
	el.style.left = `${left}px`
	el.style.top = `${top}px`
	el.style.display = 'block'
}

function hideBubble() {
	if (bubbleEl) bubbleEl.style.display = 'none'
}

async function onBubbleClick() {
	const selection = window.getSelection()
	const text = selection?.toString().trim() ?? ''
	if (!text) return
	const item: HighlightItem = {
		id: crypto.randomUUID(),
		text,
		url: location.href,
		title: document.title,
		createdAt: Date.now(),
		context: getSelectionContext()
	}
	const message: RuntimeMessage = { type: 'save-highlight', payload: item }
	try {
		await chrome.runtime.sendMessage(message)
		hideBubble()
	} catch {
		// ignore
	}
}

function getSelectionContext(): string {
	const selection = window.getSelection()
	if (!selection || selection.rangeCount === 0) return ''
	const range = selection.getRangeAt(0)
	const container = range.commonAncestorContainer
	const element = container.nodeType === Node.ELEMENT_NODE ? (container as Element) : container.parentElement
	if (!element) return ''
	const text = element.textContent ?? ''
	return text.trim().slice(0, 500)
}

function getSelectionViewportRect(): DOMRect | null {
	const selection = window.getSelection()
	if (!selection || selection.rangeCount === 0) return null
	const range = selection.getRangeAt(0)
	const rects = range.getClientRects()
	for (let i = rects.length - 1; i >= 0; i--) {
		const r = rects[i]
		if (r.width > 0 && r.height > 0) return r
	}
	const r = range.getBoundingClientRect()
	if (r.width > 0 || r.height > 0) return r
	return null
}

function onMouseUp() {
	const selection = window.getSelection()
	const text = selection?.toString().trim() ?? ''
	if (!text) {
		hideBubble()
		lastSelectionText = ''
		return
	}
	if (text === lastSelectionText) return
	lastSelectionText = text
	try {
		const rect = getSelectionViewportRect()
		if (!rect) { hideBubble(); return }
		const x = rect.left
		const y = rect.bottom + 8
		showBubbleAt(x, y)
	} catch {
		hideBubble()
	}
}

document.addEventListener('mouseup', onMouseUp)

document.addEventListener('mousedown', (e) => {
	if (bubbleEl && e.target instanceof Node && !bubbleEl.contains(e.target)) {
		hideBubble()
	}
}, true) 