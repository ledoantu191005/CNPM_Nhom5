'use client';

import React from 'react';
import { TextCursorInput } from 'lucide-react';
import { QuestionComponentProps } from './ReadingComprehensionQuestion';

// Dạng b: Điền từ vào chỗ trống - câu đơn (Part 5 style)
export default function FillBlankSentenceQuestion({ question, answer, onAnswer }: QuestionComponentProps) {
  // Tô sáng chỗ trống _____ trong câu
  const parts = question.question.split('_____');

  return (
    <div className="space-y-5">
      <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-cyan-100 text-cyan-700 dark:bg-cyan-900/40 dark:text-cyan-300">
        <TextCursorInput size={13} /> Điền từ vào câu đơn (Part 5)
      </div>

      <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 sm:p-5 border border-gray-200 dark:border-gray-600">
        <p className="font-semibold text-gray-900 dark:text-white text-base leading-relaxed">
          {parts.map((part, idx) => (
            <React.Fragment key={idx}>
              {part}
              {idx < parts.length - 1 && (
                <span className="inline-block min-w-[80px] mx-1 px-2.5 py-0.5 rounded-lg border-b-2 border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-center font-bold">
                  {answer || '_____'}
                </span>
              )}
            </React.Fragment>
          ))}
        </p>
        {question.questionVi && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 italic">{question.questionVi}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {(question.options || []).map((opt, i) => {
          const letter = ['A', 'B', 'C', 'D'][i] || String(i + 1);
          const isSelected = answer === opt;
          return (
            <label
              key={opt}
              className={`flex items-center gap-3 p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                isSelected
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-gray-200 dark:border-gray-600 hover:border-primary-300 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              <input
                type="radio"
                name={question._id}
                value={opt}
                checked={isSelected}
                onChange={() => onAnswer(question._id, opt)}
                className="sr-only"
              />
              <span
                className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                  isSelected ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-300'
                }`}
              >
                {letter}
              </span>
              <span className="text-gray-800 dark:text-gray-200 font-medium">{opt}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
