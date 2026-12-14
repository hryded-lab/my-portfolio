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
  'What has Hryday built?',
  'Tell me about his experience',
  "What's his tech stack?",
  'What is Kapital Grants?',
  'Is he open to internships?',
  'Why should we hire him?',
]

// Pinned in the sidebar. Clicking one starts a real chat with that prompt.
export const pinnedPrompts: { title: string; prompt: string }[] = [
  { title: 'Who is Hryday?', prompt: 'Give me a quick intro to Hryday.' },
  { title: 'Hire Hryday', prompt: 'Why should we hire Hryday for an internship?' },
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
          "Let me check the evidence.\n\n**Founder signals found:**\n- Built and shipped 8 projects in first year\n- Co-founded Kapital Grants and won 1st place at NoDevBuild\n- Portfolio is a working Windows XP desktop (confident, if unusual)\n\n**Risk factors:**\n- Has not applied yet\n\n**Verdict:** YC cannot want you until your application exists. Fix that first, then ask me again.",
      },
    ],
  },
  {
    id: 'opus10',
    title: 'build opus 10',
    messages: [
      { role: 'user', content: 'build opus 10' },
      {
        role: 'assistant',
        content:
          "Starting build.\n\n[1/5] Reading the entire internet... done\n[2/5] Allocating 400,000 GPUs... you have 1 laptop\n[3/5] Training... paused, laptop fan is audibly screaming\n[4/5] Resolving 3 TODOs in `consciousness.py`... skipped\n[5/5] Shipping... \n\n**Build failed:** insufficient compute and no budget approval.\n\nSuggested next step: build Opus 9 first.",
      },
    ],
  },
  {
    id: 'nomistakes',
    title: 'make no mistakes',
    messages: [
      { role: 'user', content: 'make no mistakes' },
      {
        role: 'assistant',
        content:
          "Understood. I will make no mistakes.\n\nMistakes made so far: 0\nBugs found: 0 (anything that looks like a bug is a feature)\nTests written: 0, because nothing can fail\n\nAll set. What would you like me to build?",
      },
      { role: 'user', content: 'a website' },
      {
        role: 'assistant',
        content: "Done. It has no mistakes. It also has no content, but that is a design choice.",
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
          "Not cooked. Lightly toasted, at worst.\n\nRecruiters read projects before they read CGPA, and the CGPA only gets looked at when there are no projects. You have eight, a startup and a working portfolio OS.\n\nRecommendation: keep shipping.",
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
          "Step 1: do not open with \"so I've been thinking.\" Parents hear that sentence in slow motion.\n\nStep 2: lead with the plan, not the dropping. Show them the startup, the competition win and the people backing it.\n\nStep 3: say \"I'll defer, not drop\" and watch the blood pressure return to normal.\n\nStep 4: if all else fails, show them this portfolio and say \"I built a whole operating system. I think I'll be fine.\"\n\nAlso, finish your exams first.",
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
    subtitle: 'Things Hryday has built. Click one to ask about it.',
    cards: [
      { title: 'Kapital Grants', body: 'Grant discovery for new founders.', prompt: 'Tell me about Kapital Grants.' },
      { title: 'Darkroom', body: 'A real-time ASCII camera in the browser.', prompt: 'Tell me about the Darkroom project.' },
      { title: 'Compass', body: 'A personal command centre with an AI agent.', prompt: 'Tell me about the Compass project.' },
      { title: 'All projects', body: 'Open the full project browser.', openWindow: 'projects' },
    ],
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
  explore: {
    id: 'explore',
    title: 'Explore',
    subtitle: 'Questions people usually ask.',
    cards: [
      { title: 'What has Hryday built?', body: 'Projects and tools.', prompt: 'What has Hryday built?' },
      { title: 'Experience', body: 'Internship, startup, education.', prompt: 'Tell me about his experience' },
      { title: 'Internships', body: 'What he is looking for.', prompt: 'Is he open to internships?' },
      { title: 'Why hire him?', body: 'The short pitch.', prompt: 'Why should we hire him?' },
    ],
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
