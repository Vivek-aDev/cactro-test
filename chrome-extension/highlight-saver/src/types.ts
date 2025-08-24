export type HighlightItem = {
	id: string
	text: string
	url: string
	title: string
	createdAt: number
	context?: string
}

export type SummaryResult = {
	content: string
	error?: string
}

export type RuntimeMessage =
	| { type: 'get-highlights' }
	| { type: 'save-highlight'; payload: HighlightItem }
	| { type: 'delete-highlight'; payload: { id: string } }
	| { type: 'summarize'; payload: { ids?: string[] } } 