export type Skill = {
  name: string
  icon: string
  category: 'Mechanical Engineering' | 'Electronics' | 'Building' | 'Design' | 'Finance' | 'AI'
  proficiency: number // 1-5
  color: string
}

export const skills: Skill[] = [
  // Mechanical Engineering
  { name: 'Fusion 360',                  icon: 'autodesk',    category: 'Mechanical Engineering', proficiency: 4, color: '#E8720C' },
  { name: 'OrcaSlicer',                  icon: 'orcaslicer',  category: 'Mechanical Engineering', proficiency: 2, color: '#FF6D00' },
  { name: 'MATLAB',                      icon: 'matlab',      category: 'Mechanical Engineering', proficiency: 2, color: '#E16737' },
  // Electronics
  { name: 'KiCad',                       icon: 'kicad',       category: 'Electronics', proficiency: 1, color: '#314CB0' },
  { name: 'LTspice',                     icon: 'ltspice',     category: 'Electronics', proficiency: 2, color: '#CC0000' },
  // Building (with AI doing the typing)
  { name: 'Claude Code',                 icon: 'claude',      category: 'Building',    proficiency: 3, color: '#D97757' },
  { name: 'GitHub',                      icon: 'github',      category: 'Building',    proficiency: 2, color: '#7C7C7C' },
  { name: 'Vercel',                      icon: 'vercel',      category: 'Building',    proficiency: 2, color: '#7C7C7C' },
  { name: 'Supabase',                    icon: 'supabase',    category: 'Building',    proficiency: 2, color: '#3FCF8E' },
  // Design
  { name: 'Figma',                       icon: 'figma',       category: 'Design',      proficiency: 2, color: '#F24E1E' },
  // AI
  { name: 'Prompt Engineering',          icon: 'anthropic',   category: 'AI',          proficiency: 3, color: '#D97757' },
  { name: 'Workflow Automation (n8n)',   icon: 'n8n',         category: 'AI',          proficiency: 2, color: '#EA4B71' },
  // Finance
  { name: 'Financial Statement Analysis', icon: 'chartdotjs', category: 'Finance',     proficiency: 3, color: '#10B981' },
  { name: 'Accounting',                  icon: 'accounting',  category: 'Finance',     proficiency: 2, color: '#3B82F6' },
]
