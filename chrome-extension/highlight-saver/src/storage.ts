import type { HighlightItem } from './types'

const HIGHLIGHTS_KEY = 'highlights'
const OPENAI_KEY = 'openaiApiKey'

export async function getHighlights(): Promise<HighlightItem[]> {
	const result = await chrome.storage.local.get(HIGHLIGHTS_KEY)
	return (result[HIGHLIGHTS_KEY] as HighlightItem[] | undefined) ?? []
}

export async function saveHighlight(item: HighlightItem): Promise<void> {
	const items = await getHighlights()
	items.unshift(item)
	await chrome.storage.local.set({ [HIGHLIGHTS_KEY]: items })
}

export async function deleteHighlight(id: string): Promise<void> {
	const items = await getHighlights()
	const filtered = items.filter(i => i.id !== id)
	await chrome.storage.local.set({ [HIGHLIGHTS_KEY]: filtered })
}

export async function getOpenAIApiKey(): Promise<string | undefined> {
	const result = await chrome.storage.local.get(OPENAI_KEY)
	return result[OPENAI_KEY] as string | undefined
}

export async function setOpenAIApiKey(key: string): Promise<void> {
	await chrome.storage.local.set({ [OPENAI_KEY]: key })
} 