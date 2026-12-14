// Content for the Messages app: separate meme conversations, nothing is sent anywhere.
// Edit names, messages and the auto-reply pools freely.

export type ChatMessage = { from: 'them' | 'me'; text: string; time: string }

export type Conversation = {
  id: string
  name: string
  avatar: string
  color: string
  status: string
  unread?: number
  messages: ChatMessage[]
  /** Cycled through when the visitor types a message. */
  replies: string[]
}

export const conversations: Conversation[] = [
  {
    id: 'mom',
    name: 'Mom',
    avatar: '👩',
    color: '#c2573a',
    status: 'online',
    unread: 3,
    messages: [
      { from: 'them', text: 'khana khaya?', time: '9:02 AM' },
      { from: 'me', text: 'yes', time: '9:02 AM' },
      { from: 'them', text: 'what did you eat', time: '9:03 AM' },
      { from: 'me', text: 'food', time: '9:03 AM' },
      { from: 'them', text: 'did you study', time: '9:04 AM' },
      { from: 'me', text: 'i am building a portfolio that looks like windows xp', time: '9:04 AM' },
      { from: 'them', text: 'why', time: '9:05 AM' },
      { from: 'them', text: 'call me', time: '9:05 AM' },
      { from: 'them', text: 'CALL ME', time: '9:07 AM' },
    ],
    replies: ['ok but did you eat', 'send a photo', 'call me when you are free', 'ok beta', 'drink water'],
  },
  {
    id: 'yc',
    name: 'YC (definitely real)',
    avatar: '🅨',
    color: '#f26522',
    status: 'last seen today',
    unread: 1,
    messages: [
      { from: 'them', text: 'Congratulations Hryday!', time: '11:30 AM' },
      { from: 'them', text: 'You have been selected for', time: '11:30 AM' },
      { from: 'me', text: 'WAIT', time: '11:31 AM' },
      { from: 'me', text: 'is this the interview', time: '11:31 AM' },
      { from: 'them', text: '...a short survey about your browsing experience', time: '11:32 AM' },
      { from: 'me', text: 'ok', time: '11:32 AM' },
    ],
    replies: ['We will get back to you.', 'Have you tried applying?', 'Please rate us 5 stars.', 'Seen.'],
  },
  {
    id: 'future',
    name: 'Future Hryday',
    avatar: '🕶️',
    color: '#4f6bed',
    status: 'online',
    messages: [
      { from: 'them', text: "don't worry, it works out", time: '2:14 AM' },
      { from: 'me', text: 'which part', time: '2:14 AM' },
      { from: 'them', text: 'most of it', time: '2:15 AM' },
      { from: 'me', text: 'how do you know', time: '2:15 AM' },
      { from: 'them', text: 'i have the logs', time: '2:15 AM' },
      { from: 'them', text: 'also go to sleep', time: '2:16 AM' },
    ],
    replies: ['go to sleep', 'ship it', 'it compiles in the end', 'trust me', 'drink water'],
  },
  {
    id: 'opus',
    name: 'Opus 10',
    avatar: '✳️',
    color: '#d97757',
    status: 'typing…',
    unread: 2,
    messages: [
      { from: 'me', text: 'are you done', time: 'Yesterday' },
      { from: 'them', text: 'build complete', time: 'Yesterday' },
      { from: 'me', text: 'really??', time: 'Yesterday' },
      { from: 'them', text: 'no', time: 'Yesterday' },
      { from: 'them', text: 'allocating 400,000 GPUs', time: 'Yesterday' },
      { from: 'me', text: 'i have one laptop', time: 'Yesterday' },
    ],
    replies: ['Thinking…', 'Build failed. Retrying.', 'I made no mistakes.', 'Have you tried turning yourself off and on?'],
  },
  {
    id: 'hustlers',
    name: 'BITS Hustlers 🚀',
    avatar: '👥',
    color: '#2a9d8f',
    status: 'Aryan, Kabir, you',
    messages: [
      { from: 'them', text: 'Kabir: who is awake for the 8am', time: '7:40 AM' },
      { from: 'them', text: 'Aryan: nobody is awake for the 8am', time: '7:41 AM' },
      { from: 'me', text: 'attendance is a social construct', time: '7:42 AM' },
      { from: 'them', text: 'Kabir: you said that last week', time: '7:42 AM' },
      { from: 'them', text: 'Aryan: and got a warning', time: '7:43 AM' },
    ],
    replies: ['Kabir: lol', 'Aryan: classic', 'Kabir: send notes', 'Aryan: wait there was a class?'],
  },
  {
    id: 'placement',
    name: 'Placement Cell',
    avatar: '📎',
    color: '#6b7a90',
    status: 'last seen yesterday',
    messages: [
      { from: 'them', text: 'Your CV has been received.', time: 'Mon' },
      { from: 'them', text: 'Please attach your CV.', time: 'Mon' },
      { from: 'me', text: 'you just said you received it', time: 'Mon' },
      { from: 'them', text: 'Please attach your CV.', time: 'Mon' },
    ],
    replies: ['Please attach your CV.', 'Kindly revert.', 'Noted.', 'Please check the portal.'],
  },
]
