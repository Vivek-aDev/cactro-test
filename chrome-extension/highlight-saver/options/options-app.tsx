import React, { useEffect, useState } from 'react'
import { getOpenAIApiKey, setOpenAIApiKey } from '../src/storage'

export function OptionsApp() {
	const [apiKey, setApiKey] = useState('')
	const [saved, setSaved] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')

	useEffect(() => {
		let mounted = true
		;(async () => {
			const key = await getOpenAIApiKey()
			if (mounted && key) setApiKey(key)
		})()
		return () => { mounted = false }
	}, [])

	async function handleSave(e: React.FormEvent) {
		e.preventDefault()
		setSaved('saving')
		try {
			await setOpenAIApiKey(apiKey.trim())
			setSaved('saved')
			setTimeout(() => setSaved('idle'), 1500)
		} catch {
			setSaved('error')
		}
	}

	return (
		<div>
			<h1 style={{ fontSize: 18, margin: '0 0 12px' }}>Options</h1>
			<p style={{ color: '#9ca3af' }}>Store your OpenAI API key for summarization.</p>
			<form onSubmit={handleSave} style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 12 }}>
				<input type="password" value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="sk-..." style={inputStyle} />
				<button type="submit" style={buttonStyle} disabled={!apiKey.trim()}>{saved === 'saving' ? 'Saving…' : 'Save'}</button>
			</form>
			{saved === 'saved' && <div style={{ color: '#34d399', marginTop: 8 }}>Saved!</div>}
			{saved === 'error' && <div style={{ color: '#f87171', marginTop: 8 }}>Failed to save</div>}
		</div>
	)
}

const inputStyle: React.CSSProperties = {
	flex: '1 1 auto',
	padding: '8px 10px',
	borderRadius: 6,
	border: '1px solid #374151',
	background: '#111827',
	color: '#e5e7eb'
}

const buttonStyle: React.CSSProperties = {
	background: '#2563eb',
	border: 'none',
	color: '#fff',
	padding: '8px 12px',
	borderRadius: 6,
	cursor: 'pointer'
} 