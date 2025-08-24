import type { RuntimeMessage, SummaryResult } from '../src/types'
import { getHighlights, deleteHighlight, saveHighlight, getOpenAIApiKey } from '../src/storage'

chrome.runtime.onMessage.addListener((message: RuntimeMessage, _sender, sendResponse) => {
	;(async () => {
		try {
			if (message.type === 'get-highlights') {
				const items = await getHighlights()
				sendResponse({ ok: true, items })
				return
			}
			if (message.type === 'save-highlight') {
				await saveHighlight(message.payload)
				sendResponse({ ok: true })
				return
			}
			if (message.type === 'delete-highlight') {
				await deleteHighlight(message.payload.id)
				sendResponse({ ok: true })
				return
			}
			if (message.type === 'summarize') {
				const key = await getOpenAIApiKey()
				if (!key) {
					sendResponse({ ok: false, error: 'Missing OpenAI API key' })
					return
				}
				const items = await getHighlights()
				const targetItems = message.payload.ids && message.payload.ids.length > 0
					? items.filter(i => message.payload.ids!.includes(i.id))
					: items
				const prompt = buildPrompt(targetItems.map(i => i.text))
				const result = await callOpenAI(key, prompt)
				sendResponse({ ok: true, result })
				return
			}
			sendResponse({ ok: false, error: 'Unknown message type' })
		} catch (err: any) {
			sendResponse({ ok: false, error: err?.message ?? String(err) })
		}
	})()
	return true
})

function buildPrompt(texts: string[]): string {
	const joined = texts.map((t, idx) => `# ${idx + 1}\n${t}`).join('\n\n')
	return `Summarize the following highlights concisely as bullet points:\n\n${joined}`
}

async function callOpenAI(apiKey: string, prompt: string): Promise<SummaryResult> {
	try {
		const response = await fetch('https://api.openai.com/v1/chat/completions', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${apiKey}`
			},
			body: JSON.stringify({
				model: 'gpt-4o-mini',
				messages: [
					{ role: 'system', content: 'You are a concise assistant.' },
					{ role: 'user', content: prompt }
				],
				temperature: 0.4,
				max_tokens: 300
			})
		})
		if (!response.ok) {
			return { content: '', error: `OpenAI error ${response.status}` }
		}
		const data = await response.json()
		const content = data.choices?.[0]?.message?.content ?? ''
		return { content }
	} catch (e: any) {
		return { content: '', error: e?.message ?? 'Failed to call OpenAI' }
	}
} 