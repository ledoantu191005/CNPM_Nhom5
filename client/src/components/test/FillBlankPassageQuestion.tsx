'use client';

import React from 'react';
import { FileSpreadsheet } from 'lucide-react';
import { QuestionComponentProps } from './ReadingComprehensionQuestion';

// Dạng c: Điền từ vào đoạn văn (Part 6 style)
export default function FillBlankPassageQuestion({ question, answer, onAnswer }: QuestionComponentProps) {
  return (
    <div className="space-y-5">
      <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
        <FileSpreadsheet size={13} /> Điền từ vào đoạn văn (Part 6)
      </div>

      {question.passage && (
        <div className="bg-gray-50 dark:bg-gray-700/70 rounded-xl p-4 sm:p-5 text-sm text-gray-800 dark:text-gray-200 leading-relaxed whitespace-pre-wrap border-l-4 border-indigo-500">
          {question.passage}
        </div>
      )}

      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white text-base mb-4">
          {question.question}
          {question.blankPosition && (
            <span className="ml-2 text-xs font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300">
              Chỗ trống ({question.blankPosition})
            </span>
          )}
          {question.questionVi && (
            <span className="block text-sm font-normal text-gray-500 dark:text-gray-400 mt-1 italic">
              {question.questionVi}
            </span>
          )}
        </h3>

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
    </div>
  );
}
