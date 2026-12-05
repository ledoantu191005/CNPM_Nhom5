'use client';

import React from 'react';
import ReadingComprehensionQuestion, { QuestionComponentProps } from './ReadingComprehensionQuestion';
import FillBlankSentenceQuestion from './FillBlankSentenceQuestion';
import FillBlankPassageQuestion from './FillBlankPassageQuestion';
import VocabGrammarQuestion from './VocabGrammarQuestion';
import TrueFalseQuestion from './TrueFalseQuestion';
import ShortWritingQuestion from './ShortWritingQuestion';

// Bộ điều phối render đúng component theo từng dạng câu hỏi
export default function QuestionRenderer({ question, answer, onAnswer }: QuestionComponentProps) {
  switch (question.type) {
    case 'reading_comprehension':
      return <ReadingComprehensionQuestion question={question} answer={answer} onAnswer={onAnswer} />;
    case 'fill_blank_sentence':
      return <FillBlankSentenceQuestion question={question} answer={answer} onAnswer={onAnswer} />;
    case 'fill_blank_passage':
      return <FillBlankPassageQuestion question={question} answer={answer} onAnswer={onAnswer} />;
    case 'vocab_grammar':
      return <VocabGrammarQuestion question={question} answer={answer} onAnswer={onAnswer} />;
    case 'true_false':
      return <TrueFalseQuestion question={question} answer={answer} onAnswer={onAnswer} />;
    case 'short_writing':
      return <ShortWritingQuestion question={question} answer={answer} onAnswer={onAnswer} />;
    default:
      return <VocabGrammarQuestion question={question} answer={answer} onAnswer={onAnswer} />;
  }
}
