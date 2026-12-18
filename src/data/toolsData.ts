import type { CodeToolId } from '../types';

export interface ToolMeta {
  id: CodeToolId;
  name: string;
  shortDesc: string;
  route: string;
  defaultLanguage: string;
  sampleCode: string;
}

export const CODE_TOOLS_META: ToolMeta[] = [
  {
    id: 'bug-detective',
    name: 'Smart Bug Detective',
    shortDesc: 'Pinpoint logic bugs, off-by-one boundaries, null risks, and root causes.',
    route: '/tools/bug-detective',
    defaultLanguage: 'JavaScript',
    sampleCode: `function sumScores(scores) {
  var total = 0;
  for (let i = 0; i <= scores.length; i++) {
    if (scores[i] == 0) continue;
    total += scores[i];
  }
  return total;
}`,
  },
  {
    id: 'security-guardian',
    name: 'Security Guardian',
    shortDesc: 'Detect XSS sinks, SQL injection patterns, hardcoded secrets, and unsafe evals.',
    route: '/tools/security-guardian',
    defaultLanguage: 'JavaScript',
    sampleCode: `const apiKey = "sk-demo-123456789";
function renderComment(el, comment) {
  el.innerHTML = comment;
}
function findUser(db, email) {
  return db.query("SELECT * FROM users WHERE email = '" + email + "'");
}`,
  },
  {
    id: 'performance-doctor',
    name: 'Performance Doctor',
    shortDesc: 'Estimate time/space complexity, spot nested bottlenecks, and compare optimizations.',
    route: '/tools/performance-doctor',
    defaultLanguage: 'JavaScript',
    sampleCode: `function findMatches(items, referenceList) {
  const matches = [];
  for (let i = 0; i < items.length; i++) {
    for (let j = 0; j < referenceList.length; j++) {
      if (items[i].id === referenceList[j]) {
        matches.push(items[i]);
      }
    }
  }
  return matches;
}`,
  },
  {
    id: 'code-translator',
    name: 'Code Translator',
    shortDesc: 'Translate unfamiliar code into beginner-friendly line-by-line explanations.',
    route: '/tools/code-translator',
    defaultLanguage: 'Python',
    sampleCode: `# Calculate average passing score
def average_passing(scores):
    passed = [s for s in scores if s >= 60]
    if not passed:
        return 0
    return sum(passed) / len(passed)

print(average_passing([55, 78, 92]))`,
  },
  {
    id: 'code-repair',
    name: 'Smart Code Repair',
    shortDesc: 'Review proposed diff repairs with explicit Accept or Reject user approval.',
    route: '/tools/code-repair',
    defaultLanguage: 'JavaScript',
    sampleCode: `function getLastItem(items) {
  for (let i = 0; i <= items.length; i++) {
    if (items[i] == "target") {
      return items[i];
    }
  }
  return null;
}`,
  },
  {
    id: 'code-health',
    name: 'Code Health Score',
    shortDesc: 'Evaluate readability, maintainability, security, and performance out of 100.',
    route: '/tools/code-health',
    defaultLanguage: 'TypeScript',
    sampleCode: `// Compute normalized completion percentage
export function completionRate(done: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((done / total) * 100));
}`,
  },
];

export const TOOL_LANGUAGES = [
  'JavaScript',
  'TypeScript',
  'Python',
  'Java',
  'C',
  'C++',
  'SQL',
  'HTML',
  'CSS',
];
