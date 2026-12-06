import { DomainId, DomainMeta, ExamTrack, Question } from '../types';
import rawQuestions from './questions.json';

type LetterKey = 'A' | 'B' | 'C' | 'D';
const LETTER_ORDER: LetterKey[] = ['A', 'B', 'C', 'D'];

interface RawQuestionRecord {
  id: string;
  domainId: DomainId;
  part: number;
  objective: string;
  reference?: string;
  exams?: ExamTrack[];
  exam_tags?: ExamTrack[];
  question: string;
  options: string[] | Record<LetterKey, string>;
  correctIndex?: number;
  correct_answer?: LetterKey;
  rationale?: {
    correct: string;
    distractors: Record<string, string>;
  };
  explanation?: {
    correct: string;
    incorrect: Partial<Record<LetterKey, string>>;
  };
}

function normalizeQuestion(raw: RawQuestionRecord): Question {
  const exams = raw.exam_tags ?? raw.exams ?? ['SY0-701', 'SY0-801'];

  const options = Array.isArray(raw.options)
    ? raw.options
    : LETTER_ORDER.map((letter) => (raw.options as Record<LetterKey, string>)[letter]);

  const correctIndex =
    typeof raw.correctIndex === 'number'
      ? raw.correctIndex
      : Math.max(0, LETTER_ORDER.indexOf(raw.correct_answer ?? 'A'));

  let rationale = raw.rationale;
  if (!rationale && raw.explanation) {
    const distractors: Record<string, string> = {};
    LETTER_ORDER.forEach((letter, idx) => {
      const text = raw.explanation?.incorrect?.[letter];
      if (text) {
        distractors[String(idx)] = text;
      }
    });
    rationale = {
      correct: raw.explanation.correct,
      distractors,
    };
  }

  return {
    id: raw.id,
    domainId: raw.domainId,
    part: raw.part,
    objective: raw.objective,
    reference: raw.reference,
    exams,
    question: raw.question,
    options,
    correctIndex,
    rationale: rationale ?? { correct: '', distractors: {} },
  };
}

export const QUESTIONS: Question[] = (rawQuestions as unknown as RawQuestionRecord[]).map(
  normalizeQuestion
);

export const DOMAINS: DomainMeta[] = [
  {
    id: '1.0',
    shortTitle: 'General Security Concepts',
    title: '1.0 General Security Concepts',
    weight701: '12%',
    weight801: '14%',
  },
  {
    id: '2.0',
    shortTitle: 'Threats, Vulnerabilities & Mitigations',
    title: '2.0 Threats, Vulnerabilities & Mitigations',
    weight701: '22%',
    weight801: '22%',
  },
  {
    id: '3.0',
    shortTitle: 'Security Architecture',
    title: '3.0 Security Architecture',
    weight701: '18%',
    weight801: '18%',
  },
  {
    id: '4.0',
    shortTitle: 'Security Operations',
    title: '4.0 Security Operations',
    weight701: '28%',
    weight801: '26%',
  },
  {
    id: '5.0',
    shortTitle: 'Security Program Management & Oversight',
    title: '5.0 Security Program Management & Oversight',
    weight701: '20%',
    weight801: '20%',
  },
];

export const DOMAIN_MAP: Record<DomainId, DomainMeta> = DOMAINS.reduce(
  (acc, domain) => {
    acc[domain.id] = domain;
    return acc;
  },
  {} as Record<DomainId, DomainMeta>
);
