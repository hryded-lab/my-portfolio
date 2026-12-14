// Content for the Messages app: separate conversations, nothing is sent anywhere.
// Empty for now. Add a conversation like this and it shows up in the list:
//
// {
//   id: 'elon',
//   name: 'Elon Musk',
//   pinned: true,            // shows in the avatar row at the top
//   unread: true,            // blue dot in the list
//   messages: [
//     { from: 'them', text: 'The billion just cleared.', time: '11:41 AM' },
//     { from: 'me', text: 'i think you have the wrong number', time: '11:42 AM', reaction: '❓' },
//   ],
//   replies: ['Classic humility.', 'See you on Mars.'],   // cycled when a visitor types
// },

export type ChatMessage = {
  from: 'them' | 'me'
  text: string
  time: string
  /** Optional emoji reaction pinned to the bubble corner. */
  reaction?: string
}

export type Conversation = {
  id: string
  name: string
  pinned?: boolean
  unread?: boolean
  messages: ChatMessage[]
  /** Cycled through when the visitor types a message. */
  replies: string[]
}

export const conversations: Conversation[] = []
