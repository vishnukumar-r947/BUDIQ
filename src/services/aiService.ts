import type {
  AssistantMessage,
  BugFinding,
  CodeHealthReport,
  CodeRepairProposal,
  PerformanceReport,
  SecurityFinding,
  TranslationLine,
} from '../types';

export interface AiAnalysisEnvelope<T> {
  data: T;
  isDemo: boolean;
  providerLabel: string;
}

const AI_ENDPOINT = import.meta.env.VITE_AI_SERVICE_ENDPOINT as string | undefined;
const SANDBOX_ENDPOINT = import.meta.env.VITE_SANDBOX_ENDPOINT as string | undefined;

export const isRealAiConfigured = Boolean(
  AI_ENDPOINT && !AI_ENDPOINT.includes('localhost:5000')
);

export const serviceStatus = {
  aiEndpoint: AI_ENDPOINT || 'Not connected (Demo analyzer active)',
  sandboxEndpoint:
    SANDBOX_ENDPOINT || 'Not connected (Static analysis preview only — user code is never executed on host)',
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function analyzeBugs(
  code: string,
  language: string
): Promise<AiAnalysisEnvelope<BugFinding[]>> {
  await delay(650);
  const lines = code.split('\n');
  const findings: BugFinding[] = [];

  lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    if (/==(?!=)/.test(line) && (language === 'JavaScript' || language === 'TypeScript')) {
      findings.push({
        id: `bug-eq-${lineNum}`,
        title: 'Loose equality (==) can cause unexpected type coercion',
        line: lineNum,
        severity: 'medium',
        rootCause:
          'Using == coerces operands of different types before comparison (e.g., "" == 0 evaluates to true), leading to subtle logic bugs.',
        suggestion: 'Replace == with strict equality === to compare both value and type.',
        exampleInput: 'compare("0", 0)',
        exampleOutput: 'Expected false, returned true with ==',
      });
    }
    if (/\bvar\s+/.test(line) && language === 'JavaScript') {
      findings.push({
        id: `bug-var-${lineNum}`,
        title: 'Function-scoped var declaration inside block',
        line: lineNum,
        severity: 'low',
        rootCause:
          'var is hoisted to the nearest function scope rather than block scope, which frequently causes stale closures inside loops.',
        suggestion: 'Use const by default, or let when reassignment is required.',
        exampleInput: 'Loop index captured in async callback',
        exampleOutput: 'Prints final loop count instead of 0, 1, 2',
      });
    }
    if (/\[.+\]\s*$/m.test(line) && /<=/.test(line) && /length|size|len/.test(line)) {
      findings.push({
        id: `bug-oob-${lineNum}`,
        title: 'Potential off-by-one array index boundary',
        line: lineNum,
        severity: 'high',
        rootCause:
          'Loop condition uses <= with collection length. Zero-indexed arrays stop at length - 1, causing undefined access or IndexOutOfBounds.',
        suggestion: 'Change <= length to < length so iteration stops at the final valid element.',
        exampleInput: 'items = [10, 20, 30]',
        exampleOutput: 'Index 3 throws RangeError / undefined',
      });
    }
    if (/null|None|nullptr/.test(line) && !/if\s*\(|!==|!=|is\s+not/.test(line)) {
      findings.push({
        id: `bug-null-${lineNum}`,
        title: 'Possible unguarded null/None reference',
        line: lineNum,
        severity: 'high',
        rootCause:
          'A nullable value is referenced or returned without an explicit guard, risking a runtime NullPointerException or TypeError.',
        suggestion: 'Add an early null check or optional chaining before dereferencing.',
        exampleInput: 'user = null',
        exampleOutput: 'Runtime TypeError when reading property',
      });
    }
  });

  if (findings.length === 0) {
    findings.push(
      {
        id: 'bug-default-1',
        title: 'Missing edge-case guard for empty input',
        line: Math.max(1, Math.min(lines.length, 2)),
        severity: 'medium',
        rootCause:
          'The function assumes the incoming collection or parameter is non-empty and well-formed.',
        suggestion:
          'Add an explicit guard clause at the top of the function to handle empty arrays, null values, or zero denominators safely.',
        exampleInput: 'input = []',
        exampleOutput: 'Unhandled empty state or NaN result',
      },
      {
        id: 'bug-default-2',
        title: 'Silent error propagation risk',
        line: Math.max(1, lines.length),
        severity: 'low',
        rootCause:
          'No explicit error boundary or descriptive fallback is returned when an unexpected state occurs.',
        suggestion: 'Return a typed result or throw a contextual error message for easier debugging.',
        exampleInput: 'malformed payload',
        exampleOutput: 'Silent failure without diagnostic context',
      }
    );
  }

  return {
    data: findings,
    isDemo: true,
    providerLabel: 'BUDIQ Demo Static Analyzer (connect VITE_AI_SERVICE_ENDPOINT for live LLM inference)',
  };
}

export async function analyzeSecurity(
  code: string,
  language: string
): Promise<AiAnalysisEnvelope<SecurityFinding[]>> {
  await delay(650);
  const lines = code.split('\n');
  const findings: SecurityFinding[] = [];

  lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    if (/innerHTML|dangerouslySetInnerHTML/.test(line)) {
      findings.push({
        id: `sec-xss-${lineNum}`,
        title: 'Cross-Site Scripting (XSS) sink via raw HTML injection',
        cwe: 'CWE-79',
        line: lineNum,
        severity: 'critical',
        riskExplanation:
          'Assigning untrusted input directly to innerHTML allows attackers to execute arbitrary JavaScript in the user session.',
        securePractice:
          'Use textContent for plain text, or sanitize HTML strictly with DOMPurify before rendering.',
      });
    }
    if (/SELECT\s+.*(\+|`|\$\{|%s|format\()/i.test(line)) {
      findings.push({
        id: `sec-sqli-${lineNum}`,
        title: 'SQL Injection risk via string-concatenated query',
        cwe: 'CWE-89',
        line: lineNum,
        severity: 'critical',
        riskExplanation:
          'Interpolating user-controlled strings directly into SQL lets an attacker alter query logic or exfiltrate database tables.',
        securePractice:
          'Use parameterized prepared statements (e.g., ? or $1 placeholders) instead of string concatenation.',
      });
    }
    if (/eval\(|exec\(|Function\(/.test(line)) {
      findings.push({
        id: `sec-eval-${lineNum}`,
        title: 'Dynamic code execution sink detected',
        cwe: 'CWE-95',
        line: lineNum,
        severity: 'high',
        riskExplanation:
          'Evaluating dynamic strings enables arbitrary code execution if any part of the string originates from external input.',
        securePractice:
          'Replace eval/exec with structured JSON parsing, a safe lookup table, or an isolated sandbox.',
      });
    }
    if (/(apiKey|secret|password|token)\s*=\s*['"][^'"]+['"]/i.test(line)) {
      findings.push({
        id: `sec-secret-${lineNum}`,
        title: 'Hardcoded credential or API key in source code',
        cwe: 'CWE-798',
        line: lineNum,
        severity: 'high',
        riskExplanation:
          'Secrets committed to frontend or repository files can be extracted by anyone inspecting the bundle or git history.',
        securePractice:
          'Move secrets to server-side environment variables and never expose private keys in client bundles.',
      });
    }
  });

  if (findings.length === 0) {
    findings.push({
      id: 'sec-baseline',
      title: `Input validation & boundary hardening (${language})`,
      cwe: 'CWE-20',
      line: 1,
      severity: 'low',
      riskExplanation:
        'No high-risk sinks (eval, raw SQL interpolation, hardcoded secrets) were flagged in this snippet, though explicit schema validation is recommended at boundaries.',
      securePractice:
        'Validate input length, type, and allowed characters at system entry points before processing.',
    });
  }

  return {
    data: findings,
    isDemo: true,
    providerLabel: 'BUDIQ Demo Security Heuristic Scanner',
  };
}

export async function analyzePerformance(
  code: string,
  language: string
): Promise<AiAnalysisEnvelope<PerformanceReport>> {
  await delay(650);
  const hasNestedLoop =
    /(for|while)\b[\s\S]*?(for|while)\b/.test(code) || /\.forEach[\s\S]*?\.find\(/.test(code);
  const hasRecursion = /function\s+(\w+)[\s\S]*?\1\(/.test(code) || /def\s+(\w+)[\s\S]*?\1\(/.test(code);

  const timeComplexity = hasNestedLoop
    ? 'O(n²)'
    : hasRecursion
      ? 'O(2ⁿ) without memoization'
      : 'O(n)';
  const spaceComplexity = /new\s+Map|new\s+Set|\{\}|\[\]/.test(code) ? 'O(n)' : 'O(1)';

  return {
    data: {
      timeComplexity,
      spaceComplexity,
      estimatedSpeedup: hasNestedLoop ? 'Up to 18x faster on 10k items' : '1.4x - 2.2x micro-optimization',
      bottlenecks: hasNestedLoop
        ? [
            {
              id: 'perf-1',
              line: 2,
              issue: 'Nested linear scan inside outer loop creates quadratic O(n²) growth',
              impact: 'high',
              recommendation:
                'Pre-index the lookup collection in a Hash Map / Set so inner lookups run in O(1) average time.',
            },
            {
              id: 'perf-2',
              line: 4,
              issue: 'Repeated allocations inside hot iteration path',
              impact: 'medium',
              recommendation: 'Hoist invariant computations and buffer allocations outside the loop.',
            },
          ]
        : [
            {
              id: 'perf-opt-1',
              line: 1,
              issue: `Linear traversal in ${language} — check early-exit conditions`,
              impact: 'low',
              recommendation:
                'Return or break as soon as the target condition is satisfied to minimize unnecessary iterations.',
            },
          ],
      beforeSnippet: code.trim(),
      afterSnippet: hasNestedLoop
        ? `// Optimized O(n) lookup using a Hash Set\nconst seen = new Set(referenceList);\nconst matches = items.filter((item) => seen.has(item.id));`
        : `// Optimized with early return & minimal allocations\n${code.trim()}\n// Tip: short-circuit empty inputs before allocating results.`,
    },
    isDemo: true,
    providerLabel: 'BUDIQ Demo Complexity & Bottleneck Analyzer',
  };
}

export async function translateCodeLineByLine(
  code: string,
  language: string
): Promise<AiAnalysisEnvelope<{ lines: TranslationLine[]; summary: string }>> {
  await delay(550);
  const rawLines = code.split('\n');
  const translated: TranslationLine[] = rawLines.map((line, i) => {
    const trimmed = line.trim();
    let category: TranslationLine['category'] = 'structure';
    let explanation = 'Structural line organizing the code block.';

    if (!trimmed) {
      explanation = 'Blank line used to visually separate logical steps.';
    } else if (/^(\/\/|#|\/\*|\*)/.test(trimmed)) {
      category = 'comment';
      explanation = 'Developer comment explaining intent; ignored during execution.';
    } else if (/\b(function|def|const\s+\w+\s*=.*=>|public\s+static|void\s+\w+)\b/.test(trimmed)) {
      category = 'function';
      explanation = `Defines a reusable ${language} function/method and its input parameters.`;
    } else if (/\b(for|while|do)\b/.test(trimmed)) {
      category = 'loop';
      explanation = 'Starts a loop that repeats the indented block while the condition holds true.';
    } else if (/\b(if|else|switch|case)\b/.test(trimmed)) {
      category = 'condition';
      explanation = 'Evaluates a conditional branch to decide which path the program should follow.';
    } else if (/\b(console\.log|print|printf|System\.out\.println|SELECT)\b/.test(trimmed)) {
      category = 'io';
      explanation = 'Outputs data or queries an external source so results can be observed.';
    } else if (/\b(let|const|var|int|float|double|String|char)\b|=/.test(trimmed)) {
      category = 'variable';
      explanation = 'Declares or updates a variable to store data in memory for later steps.';
    } else if (/\breturn\b/.test(trimmed)) {
      category = 'function';
      explanation = 'Sends the computed result back to whoever called this function.';
    }

    return {
      lineNumber: i + 1,
      code: line || ' ',
      category,
      explanation,
    };
  });

  return {
    data: {
      lines: translated,
      summary: `This ${language} snippet defines data variables, evaluates control flow (${
        translated.some((l) => l.category === 'loop') ? 'including iteration' : 'sequentially'
      }), and produces a structured output across ${rawLines.length} lines.`,
    },
    isDemo: true,
    providerLabel: 'BUDIQ Demo Code Translator',
  };
}

export async function generateCodeRepair(
  code: string,
  errorDescription: string,
  language: string
): Promise<AiAnalysisEnvelope<CodeRepairProposal>> {
  await delay(650);
  const lines = code.split('\n');
  let repaired = code;
  const changes: CodeRepairProposal['changes'] = [];

  lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    if (/==(?!=)/.test(line) && (language === 'JavaScript' || language === 'TypeScript')) {
      const after = line.replace(/==(?!=)/g, '===');
      changes.push({
        line: lineNum,
        reason: 'Use strict equality (===) to avoid implicit type coercion',
        before: line.trim(),
        after: after.trim(),
      });
    }
    if (/i\s*<=\s*(\w+)\.length/.test(line)) {
      const after = line.replace(/i\s*<=\s*(\w+)\.length/g, 'i < $1.length');
      changes.push({
        line: lineNum,
        reason: 'Fix off-by-one loop condition that reads past array bounds',
        before: line.trim(),
        after: after.trim(),
      });
    }
  });

  if (changes.length > 0) {
    repaired = lines
      .map((line) =>
        line
          .replace(/==(?!=)/g, '===')
          .replace(/i\s*<=\s*(\w+)\.length/g, 'i < $1.length')
      )
      .join('\n');
  } else {
    const guardLine =
      language === 'Python'
        ? '    if not items: return []  # Guard empty input'
        : '  if (!items || items.length === 0) return []; // Guard empty input';
    repaired = `${lines[0] ?? ''}\n${guardLine}\n${lines.slice(1).join('\n')}`;
    changes.push({
      line: 2,
      reason: errorDescription
        ? `Added defensive boundary guard addressing: "${errorDescription}"`
        : 'Added defensive input validation guard before main logic',
      before: '(no empty-input guard)',
      after: guardLine.trim(),
    });
  }

  return {
    data: {
      id: `repair-${Date.now()}`,
      errorDescription: errorDescription || 'General robustness & boundary check',
      originalCode: code,
      proposedCode: repaired,
      changes,
    },
    isDemo: true,
    providerLabel: 'BUDIQ Demo Repair Engine (Requires your explicit approval before applying)',
  };
}

export async function scoreCodeHealth(
  code: string,
  language: string
): Promise<AiAnalysisEnvelope<CodeHealthReport>> {
  await delay(600);
  const lines = code.split('\n');
  const hasComments = lines.some((l) => /\/\/|#|\/\*/.test(l));
  const hasLongLines = lines.some((l) => l.length > 100);
  const hasDangerous = /eval\(|innerHTML|==(?!=)|\bvar\s+/.test(code);

  const readability = Math.min(96, 74 + (hasComments ? 14 : 0) - (hasLongLines ? 8 : 0));
  const maintainability = Math.min(95, 72 + (lines.length < 40 ? 15 : 6));
  const security = hasDangerous ? 58 : 91;
  const performance = /(for|while)[\s\S]*?(for|while)/.test(code) ? 68 : 88;
  const overallScore = Math.round((readability + maintainability + security + performance) / 4);

  return {
    data: {
      overallScore,
      readability,
      maintainability,
      security,
      performance,
      structureFeedback: [
        hasComments
          ? 'Helpful inline intent comments improve onboarding clarity.'
          : 'Add brief docstrings or intent comments for non-obvious invariants.',
        hasLongLines
          ? 'Some lines exceed 100 characters; consider wrapping complex expressions.'
          : 'Line lengths stay clean and scannable across desktop and mobile viewports.',
        hasDangerous
          ? 'Avoid loose equality, var declarations, or unsafe DOM sinks to lift your security score.'
          : `Clean ${language} surface with no obvious unsafe anti-patterns detected.`,
      ],
      summary: `Your ${language} snippet scored ${overallScore}/100 overall. ${
        overallScore >= 85
          ? 'Production-ready structure with minor polish opportunities.'
          : 'Solid foundation — addressing the flagged security or complexity items will bring it above 85.'
      }`,
    },
    isDemo: true,
    providerLabel: 'BUDIQ Demo Code Health Rubric',
  };
}

export async function generateAssistantReply(
  prompt: string,
  mode: 'mentor' | 'general',
  activeLanguageContext: string
): Promise<AiAnalysisEnvelope<AssistantMessage>> {
  await delay(700);
  const lower = prompt.toLowerCase();

  if (mode === 'mentor') {
    if (lower.includes('loop') || lower.includes('for') || lower.includes('while')) {
      return {
        data: {
          id: `ast-${Date.now()}`,
          role: 'assistant',
          content: `Great question on loops! Think of a loop as three clear questions: (1) Where do I start? (2) When do I keep going? (3) How do I move closer to the end? Notice in your Academy track (${activeLanguageContext}), using \`< length\` instead of \`<= length\` prevents off-by-one errors.`,
          codeBlock: {
            language: 'javascript',
            code: `const scores = [84, 92, 78];\nfor (let i = 0; i < scores.length; i++) {\n  console.log(\`Lesson \${i + 1}: \${scores[i]}%\`);\n}`,
          },
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isDemo: true,
        },
        isDemo: true,
        providerLabel: 'BUDIQ Demo Programming Mentor',
      };
    }

    if (lower.includes('dsa') || lower.includes('binary search') || lower.includes('complexity')) {
      return {
        data: {
          id: `ast-${Date.now()}`,
          role: 'assistant',
          content:
            'When tackling DSA problems, first build a brute-force solution to confirm edge cases, then look for repeated work you can eliminate with a Hash Map (trading O(n) space for O(1) lookup) or Binary Search on sorted data (O(log n)).',
          codeBlock: {
            language: 'python',
            code: `def two_sum(nums: list[int], target: int) -> list[int]:\n    seen: dict[int, int] = {}\n    for idx, val in enumerate(nums):\n        need = target - val\n        if need in seen:\n            return [seen[need], idx]\n        seen[val] = idx\n    return []`,
          },
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isDemo: true,
        },
        isDemo: true,
        providerLabel: 'BUDIQ Demo Programming Mentor',
      };
    }

    return {
      data: {
        id: `ast-${Date.now()}`,
        role: 'assistant',
        content: `I reviewed your question in Programming Mentor mode (aligned with your ${activeLanguageContext} track). Break the problem into small pure functions, guard edge cases first, and verify with a tiny trace table. Want me to generate a 3-step practice drill for this?`,
        codeBlock: {
          language: 'typescript',
          code: `// Pattern: Guard early, keep core logic flat\nfunction calculateAverage(values: number[]): number {\n  if (values.length === 0) return 0;\n  const sum = values.reduce((acc, v) => acc + v, 0);\n  return Math.round((sum / values.length) * 100) / 100;\n}`,
        },
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isDemo: true,
      },
      isDemo: true,
      providerLabel: 'BUDIQ Demo Programming Mentor',
    };
  }

  return {
    data: {
      id: `ast-${Date.now()}`,
      role: 'assistant',
      content: `Here is a structured breakdown for "${prompt.slice(0, 72)}${prompt.length > 72 ? '...' : ''}":\n\n1. Start with the core mental model before memorizing syntax.\n2. Pair 20 minutes of concept reading with 25 minutes of hands-on debugging or small exercises.\n3. Review mistakes immediately using BUDIQ's Assessment Evaluation loop so weak areas turn into strengths.\n\n(Note: Running in BUDIQ Frontend Demo Mode. Connect VITE_AI_SERVICE_ENDPOINT to route through your backend LLM proxy.)`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isDemo: true,
    },
    isDemo: true,
    providerLabel: 'BUDIQ Demo General Assistant',
  };
}
