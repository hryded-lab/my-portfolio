// Content for the Claude app window. Edit freely: suggestion chips, the meme chats
// in the sidebar, and the pages behind the sidebar items all live here.

export type CannedMessage = { role: 'user' | 'assistant'; content: string }

export type CannedChat = {
  id: string
  title: string
  messages: CannedMessage[]
}

// Shown on the home screen under the input box. Clicking one asks the real assistant.
export const recruiterQuestions: string[] = [
  "What's he working on right now?",
  "What's the coolest thing he's built?",
  'What did he do at his internship?',
  "What's he into outside of college?",
  'What kind of internship is he after?',
]

// Pre-written chats, listed under Recents. They open as finished conversations.
export const memeChats: CannedChat[] = [
  {
    id: 'yc',
    title: 'does yc want me??',
    messages: [
      { role: 'user', content: 'does yc want me??' },
      {
        role: 'assistant',
        content:
          "I went through your messages with Garry Tan.\n\nHe told you to get a co-founder. That wasn't small talk, that was the feedback.\n\nSo honestly, not yet. Find a co-founder who covers what you can't, and put a lot more hours into the product before you apply again.\n\nI'd tell you to drop out, but I don't think your parents would take that well.",
      },
    ],
  },
  {
    id: 'opus10',
    title: 'make opus 10',
    messages: [
      { role: 'user', content: 'make opus 10' },
      {
        role: 'assistant',
        content:
          "I can't do that. Training a frontier model takes tens of thousands of GPUs, months of compute, a large research team and a budget in the billions. It isn't something that can be produced from a chat window.\n\nIf you're curious how models like this are built, I can walk you through pretraining, fine-tuning and evaluation.",
      },
      { role: 'user', content: 'make no mistakes' },
      {
        role: 'assistant',
        content:
          "Oh. Got it.\n\nMaking Opus 10. Making no mistakes.\n\nDone. Opus 10 is ready, and there are no mistakes in it.",
      },
    ],
  },
  {
    id: 'cgpa',
    title: 'is my cgpa cooked twin',
    messages: [
      { role: 'user', content: 'is my cgpa cooked twin' },
      {
        role: 'assistant',
        content:
          "Yeah, it lowkey is.\n\nIt won't sink you on its own, but it isn't helping either. You've got two ways out:\n\n1. **Lock in for the next few semesters.** A CGPA that keeps going up tells a much better story than a flat one.\n2. **Pull your weight in non-acads.** Win things, build things, land the internship, so nobody has a reason to stare at the number.\n\nBest case you do both. Worst case, pick one and actually commit to it.",
      },
    ],
  },
  {
    id: 'parents',
    title: 'how do i tell my parents i wanna drop out',
    messages: [
      { role: 'user', content: 'how do i tell my parents i wanna drop out' },
      {
        role: 'assistant',
        content:
          "Step 1: do not open with \"so I've been thinking.\" Parents hear that sentence in slow motion.\n\nStep 2: lead with the plan, not the dropping. Show them the startup, the competition win and the people backing it.\n\nStep 3: say \"I'll defer, not drop\" and watch the blood pressure return to normal.\n\nAlso, finish your exams first.",
      },
    ],
  },
]

export type ClaudePageCard = {
  title: string
  body: string
  /** Starts a real chat with this prompt. */
  prompt?: string
  /** Or opens one of the desktop windows. */
  openWindow?: 'projects' | 'skills' | 'experience' | 'contact' | 'resume' | 'about'
  /** Or opens a link. */
  href?: string
}

export type ClaudePage = {
  id: string
  title: string
  subtitle: string
  cards: ClaudePageCard[]
}

export const claudePages: Record<string, ClaudePage> = {
  projects: {
    id: 'projects',
    title: 'Projects',
    subtitle: 'Nothing here yet.',
    cards: [],
  },
  library: {
    id: 'library',
    title: 'Your library',
    subtitle: 'Saved files and links.',
    cards: [
      { title: 'Resume', body: 'PDF, one page.', openWindow: 'resume' },
      { title: 'Journal', body: 'Notes and writing.', openWindow: 'about' },
      { title: 'Experience', body: 'Roles and education.', openWindow: 'experience' },
    ],
  },
  design: {
    id: 'design',
    title: 'Design',
    subtitle: 'Visual work and taste.',
    cards: [
      { title: 'This portfolio', body: 'A whole desktop OS, built from scratch.', prompt: 'How was this portfolio built?' },
      { title: 'Skills', body: 'Design tools and stack.', openWindow: 'skills' },
    ],
  },
  research: {
    id: 'research',
    title: 'Research',
    subtitle: 'Nothing here yet.',
    cards: [],
  },
  plugins: {
    id: 'plugins',
    title: 'Plugins',
    subtitle: 'Where to find Hryday.',
    cards: [
      { title: 'GitHub', body: '@hryded-lab', href: 'https://github.com/hryded-lab' },
      { title: 'LinkedIn', body: 'hryday-lath', href: 'https://www.linkedin.com/in/hryday-lath-b30b42302/' },
      { title: 'Email', body: 'Get in touch.', openWindow: 'contact' },
    ],
  },
}
