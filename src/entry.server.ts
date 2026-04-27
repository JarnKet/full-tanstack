import {
  createStartHandler,
  defaultStreamHandler,
} from '@tanstack/react-start/server'
import {
  chat,
  toServerSentEventsResponse,
  convertMessagesToModelMessages,
} from '@tanstack/ai'
import { openaiText } from '@tanstack/ai-openai'
import type { UIMessage } from '@tanstack/ai'

const tanstackFetch = createStartHandler(defaultStreamHandler)

async function handleChat(request: Request): Promise<Response> {
  try {
    const body = (await request.json()) as { messages: Array<UIMessage> }
    const modelMessages = convertMessagesToModelMessages(body.messages)
    const abortController = new AbortController()
    request.signal.addEventListener('abort', () => abortController.abort())

    const stream = chat({
      adapter: openaiText('gpt-4o-mini'),
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      messages: modelMessages as any,
      systemPrompts: [
        'You are a helpful assistant specialising in TanStack libraries and modern web development. Be concise and practical.',
      ],
      abortController,
    })

    return toServerSentEventsResponse(stream, { abortController })
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    )
  }
}

export default {
  async fetch(request: Request, env: unknown, _ctx: unknown) {
    const url = new URL(request.url)

    if (url.pathname === '/api/chat' && request.method === 'POST') {
      return handleChat(request)
    }

    return (tanstackFetch as (req: Request, env?: unknown) => Promise<Response>)(
      request,
      env,
    )
  },
}
