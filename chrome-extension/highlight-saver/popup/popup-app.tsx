import React, { useEffect, useState } from 'react'
import type { HighlightItem, RuntimeMessage, SummaryResult } from '../src/types'
import { getHighlights, deleteHighlight } from '../src/storage'

export function PopupApp() {
	const [items, setItems] = useState<HighlightItem[]>([])
	const [loading, setLoading] = useState(true)
	const [summary, setSummary] = useState<string>('')
	const [summarizing, setSummarizing] = useState(false)

	useEffect(() => {
		let isMounted = true
		;(async () => {
			const list = await getHighlights()
			if (isMounted) {
				setItems(list)
				setLoading(false)
			}
		})()
		return () => { isMounted = false }
	}, [])

	const hasItems = items.length > 0

	async function handleDelete(id: string) {
		await deleteHighlight(id)
		setItems(prev => prev.filter(i => i.id !== id))
	}

	async function handleSummarize() {
		setSummarizing(true)
		setSummary('')
		try {
			const message: RuntimeMessage = { type: 'summarize', payload: {} }
			const timeoutMs = 25000
			const res = await Promise.race<Promise<{ ok: boolean; result?: SummaryResult; error?: string }>>([
				chrome.runtime.sendMessage(message) as any,
				new Promise((_, reject) => setTimeout(() => reject(new Error('Timed out waiting for background')), timeoutMs)) as any
			])
			if (!res.ok) throw new Error(res.error || 'Failed to summarize')
			if (res.result?.error) {
				setSummary(`Error: ${res.result.error}`)
				return
			}
			setSummary(res.result?.content || 'No summary returned')
		} catch (e: any) {
			setSummary(`Error: ${e?.message ?? String(e)}`)
		} finally {
			setSummarizing(false)
		}
	}

	return (
		<div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#0b1220', color: '#e5e7eb' }}>
			<header style={{ padding: '12px 14px', borderBottom: '1px solid #1f2937', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
				<div style={{ fontWeight: 600 }}>Saved Highlights</div>
				<button onClick={handleSummarize} disabled={!hasItems || summarizing} style={buttonStyle}>
					{ summarizing ? 'Summarizing…' : 'Summarize' }
				</button>
			</header>
			<div style={{ flex: 1, overflow: 'auto' }}>
				{loading ? (
					<div style={{ padding: 16 }}>Loading…</div>
				) : !hasItems ? (
					<div style={{ padding: 16, color: '#9ca3af' }}>No highlights yet. Select text on a page to save.</div>
				) : (
					<ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
						{items.map(item => (
							<li key={item.id} style={{ padding: '12px 14px', borderBottom: '1px solid #1f2937' }}>
								<div style={{ fontSize: 12, color: '#9ca3af', marginBottom: 6 }}>
									<a href={item.url} target="_blank" rel="noreferrer" style={{ color: '#93c5fd', textDecoration: 'none' }}>{item.title || new URL(item.url).hostname}</a>
									<span style={{ marginLeft: 8 }}>{new Date(item.createdAt).toLocaleString()}</span>
								</div>
								<div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.4 }}>{item.text}</div>
								<div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
									<button onClick={() => handleDelete(item.id)} style={dangerButtonStyle}>Delete</button>
								</div>
							</li>
						))}
					</ul>
				)}
			</div>
			{summary && (
				<section style={{ borderTop: '1px solid #1f2937', padding: '10px 14px', background: '#0f172a' }}>
					<div style={{ fontWeight: 600, marginBottom: 6 }}>Summary</div>
					<div style={{ whiteSpace: 'pre-wrap', fontSize: 13, color: summary.startsWith('Error: ') ? '#fca5a5' : '#d1d5db' }}>{summary}</div>
				</section>
			)}
			<footer style={{ padding: '8px 14px', borderTop: '1px solid #1f2937', fontSize: 12, color: '#9ca3af' }}>
				Open options to set API key if Summarize fails.
			</footer>
		</div>
	)
}

const buttonStyle: React.CSSProperties = {
	background: '#2563eb',
	border: 'none',
	color: '#fff',
	padding: '6px 10px',
	borderRadius: 6,
	cursor: 'pointer'
}

const dangerButtonStyle: React.CSSProperties = {
	background: '#ef4444',
	border: 'none',
	color: '#fff',
	padding: '4px 8px',
	borderRadius: 6,
	cursor: 'pointer'
} 