// Content for the Messages app: separate conversations, nothing is sent anywhere.
// Add a conversation like this and it shows up in the list:
//
// {
//   id: 'elon',
//   name: 'Elon Musk',
//   avatar: '/messages/elon-musk.webp',
//   unread: true,            // blue dot in the list
//   messages: [
//     { from: 'them', text: 'The billion just cleared.', time: '11:41 AM' },
//     { from: 'me', text: 'i think you have the wrong number', time: '11:42 AM', status: 'read' },
//     { from: 'system', text: 'You blocked this number.' },
//   ],
//   replies: ['Classic humility.'],   // cycled when a visitor types; empty means no reply and a single tick
// },

export type ChatMessage = {
  /** 'system' is a centred grey notice, like "You blocked this number." */
  from: 'them' | 'me' | 'system'
  text: string
  time?: string
  /** Optional emoji reaction pinned to the bubble corner. */
  reaction?: string
  /** Ticks under one of my messages: sent ✓, delivered ✓✓, read ✓✓ in blue. */
  status?: 'sent' | 'delivered' | 'read'
  /** Shows a UPI payment card instead of a text bubble. */
  payment?: { amount: string; to: string; note?: string }
}

export type Conversation = {
  id: string
  name: string
  avatar?: string
  unread?: boolean
  messages: ChatMessage[]
  /** Cycled through when the visitor types a message. Empty: no reply, the message stays on one tick. */
  replies: string[]
}

export const conversations: Conversation[] = [
  {
    id: 'garry-tan', name: 'Garry Tan', avatar: '/messages/garry-tan.webp', unread: true,
    messages: [
      { from: 'me', text: 'garry please take me into the next yc batch', time: '2:31 AM', status: 'read' },
      { from: 'them', text: 'drop out of college and we\'ll talk', time: '2:33 AM' },
      { from: 'me', text: 'my parents won\'t let me 😭 cmon just check my application', time: '2:33 AM', status: 'read' },
      { from: 'them', text: 'next time, get a co-founder.', time: '2:58 AM' },
    ],
    replies: ['applications close soon', 'have you talked to users yet', 'make something people want'],
  },
  {
    id: 'sam-altman', name: 'Sam Altman', avatar: '/messages/sam-altman.webp', unread: true,
    messages: [
      { from: 'them', text: 'why do you have claude on your portfolio instead of chatgpt', time: '11:52 PM' },
      { from: 'me', text: 'wait pls, i can explain', time: '11:52 PM', status: 'read' },
      { from: 'them', text: 'i\'m cutting off your pro account', time: '11:53 PM' },
      { from: 'them', text: 'and charging your card for my new data center', time: '11:53 PM' },
      { from: 'me', text: 'i\'ll give you all my ram pls no', time: '11:53 PM', status: 'sent' },
    ],
    replies: [],
  },
  {
    id: 'elon-musk', name: 'Elon Musk', avatar: '/messages/elon-musk.webp',
    messages: [
      { from: 'me', text: 'elon can i get a verified tick on my x account', time: '6:47 PM', status: 'read' },
      { from: 'them', text: '$8', time: '6:47 PM' },
      { from: 'me', text: 'bro i\'m a college student', time: '6:49 PM', status: 'read' },
      { from: 'them', text: 'and i need $8', time: '6:49 PM' },
    ],
    replies: ['$8', 'Concerning', 'true'],
  },
  {
    id: 'jensen-huang', name: 'Jensen Huang', avatar: '/messages/jensen-huang.webp',
    messages: [
      { from: 'me', text: 'jensen pls one gpu, i\'m training models on my laptop', time: '1:12 PM', status: 'read' },
      { from: 'them', text: 'How many do you need', time: '1:15 PM' },
      { from: 'me', text: 'one', time: '1:15 PM', status: 'read' },
      { from: 'them', text: 'I\'m sending you ten', time: '1:16 PM' },
      { from: 'me', text: 'i love you', time: '1:16 PM', status: 'read' },
      { from: 'them', text: 'now about that data centre', time: '1:16 PM' },
    ],
    replies: ['The more you buy, the more you save', 'Have you tried more GPUs', 'Leather jacket\'s on the way'],
  },
  {
    id: 'warren-buffett', name: 'Warren Buffett', avatar: '/messages/warren-buffett.webp',
    messages: [
      { from: 'them', text: 'Hryday, I\'ve decided to transfer my Berkshire shares to you.', time: '10:03 AM' },
      { from: 'me', text: 'WAIT FR??', time: '10:03 AM', status: 'read' },
      { from: 'them', text: 'Yes. Please send your bank details.', time: '10:04 AM' },
      { from: 'them', text: 'And a ₹499 processing fee.', time: '10:04 AM' },
      { from: 'me', text: '', time: '10:09 AM', status: 'read', payment: { amount: '₹499', to: 'Warren Buffett', note: 'processing fee' } },
      { from: 'me', text: 'sent', time: '10:09 AM', status: 'read' },
      { from: 'me', text: 'wait why aren\'t you responding', time: '10:41 AM', status: 'sent' },
    ],
    replies: [],
  },
  {
    id: 'michael-saylor', name: 'Michael Saylor', avatar: '/messages/michael-saylor.webp',
    messages: [
      { from: 'them', text: 'Buy Bitcoin.', time: '9:14 AM' },
      { from: 'me', text: 'who is this?', time: '9:20 AM', status: 'read' },
      { from: 'them', text: 'Buy Bitcoin.', time: '9:20 AM' },
      { from: 'me', text: 'dude i\'m not buying bitcoin', time: '9:21 AM', status: 'read' },
      { from: 'them', text: 'Buy Bitcoin.', time: '9:21 AM' },
    ],
    replies: ['Buy Bitcoin.'],
  },
  {
    id: 'gothamchess', name: 'GothamChess', avatar: '/messages/gothamchess.webp',
    messages: [
      { from: 'them', text: 'will you sacrifice the rook', time: '8:15 PM' },
      { from: 'me', text: 'i don\'t have a rook', time: '8:17 PM', status: 'read' },
      { from: 'them', text: 'will you sacrifice the queen', time: '8:17 PM' },
      { from: 'me', text: 'i lost the queen as well', time: '8:18 PM', status: 'read' },
      { from: 'them', text: 'BRILLIANT MOVE !!', time: '8:18 PM' },
    ],
    replies: ['Google en passant', 'THE ROOOOOK 🗿', 'that\'s a blunder'],
  },
  {
    id: 'david-goggins', name: 'David Goggins', avatar: '/messages/david-goggins.webp',
    messages: [
      { from: 'them', text: 'You up?', time: '4:02 AM' },
      { from: 'me', text: 'it\'s 4am', time: '4:02 AM', status: 'read' },
      { from: 'them', text: 'I\'ve run 26 miles already. What have YOU done', time: '4:03 AM' },
      { from: 'me', text: 'i was studying for my finals', time: '4:05 AM', status: 'read' },
      { from: 'them', text: 'WHO\'S GONNA CARRY THE BOATS', time: '4:05 AM', reaction: '🙏' },
    ],
    replies: ['STAY HARD', 'You\'re soft', 'They don\'t know me son'],
  },
  {
    id: 'bill-gates', name: 'Bill Gates', avatar: '/messages/bill-gates.webp',
    messages: [
      { from: 'them', text: 'who approved bringing back windows xp', time: '3:47 PM' },
      { from: 'me', text: 'it\'s my portfolio', time: '3:48 PM', status: 'read' },
      { from: 'them', text: 'I\'m calling legal', time: '3:48 PM' },
      { from: 'them', text: 'also what even is that wallpaper', time: '3:49 PM' },
    ],
    replies: ['Have you tried restarting it', 'It looks like you\'re writing a message. Would you like help? 📎', 'Legal will be in touch'],
  },
  {
    id: 'mark-zuckerberg', name: 'Mark Zuckerberg', avatar: '/messages/mark-zuckerberg.webp',
    messages: [
      { from: 'them', text: 'hey, love the portfolio', time: '5:26 PM' },
      { from: 'them', text: 'we\'d like to acquire it', time: '5:26 PM' },
      { from: 'me', text: 'it\'s not for sale', time: '5:30 PM', status: 'read' },
      { from: 'them', text: '$1B. same as instagram', time: '5:30 PM' },
      { from: 'me', text: 'still no', time: '5:31 PM', status: 'read' },
      { from: 'them', text: 'ok', time: '5:31 PM' },
      { from: 'them', text: 'introducing Threads OS. launching tomorrow', time: '5:31 PM' },
    ],
    replies: ['we\'re acquiring this conversation', 'Senator, we run ads', 'this is now a Meta product'],
  },
]
