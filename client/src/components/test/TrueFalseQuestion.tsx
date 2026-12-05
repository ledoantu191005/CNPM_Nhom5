'use client';

import React from 'react';
import { CheckSquare } from 'lucide-react';
import { QuestionComponentProps } from './ReadingComprehensionQuestion';

const tfLabelMap: Record<string, string> = {
  True: 'Đúng (True)',
  False: 'Sai (False)',
  'Not Given': 'Không đề cập (Not Given)',
};

// Dạng e: Đúng / Sai / Không đề cập (True / False / Not Given)
export default function TrueFalseQuestion({ question, answer, onAnswer }: QuestionComponentProps) {
  const options = question.options && question.options.length > 0 ? question.options : ['True', 'False', 'Not Given'];

  return (
    <div className="space-y-5">
      <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
        <CheckSquare size={13} /> Đúng / Sai / Không đề cập
      </div>

      {question.passage && (
        <div className="bg-gray-50 dark:bg-gray-700/70 rounded-xl p-4 sm:p-5 text-sm text-gray-800 dark:text-gray-200 leading-relaxed whitespace-pre-wrap border-l-4 border-amber-500">
          {question.passage}
        </div>
      )}

      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white text-base mb-4">
          {question.question}
          {question.questionVi && (
            <span className="block text-sm font-normal text-gray-500 dark:text-gray-400 mt-1 italic">
              {question.questionVi}
            </span>
          )}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {options.map((opt) => {
            const isSelected = answer === opt;
            return (
              <label
                key={opt}
                className={`flex items-center justify-center gap-2 p-4 rounded-xl border-2 cursor-pointer font-semibold text-sm transition-all text-center ${
                  isSelected
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                    : 'border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-primary-300 hover:bg-gray-50 dark:hover:bg-gray-700'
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
                {tfLabelMap[opt] || opt}
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}
