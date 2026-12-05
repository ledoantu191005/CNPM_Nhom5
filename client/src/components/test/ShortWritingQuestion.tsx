'use client';

import React from 'react';
import { PenLine } from 'lucide-react';
import { QuestionComponentProps } from './ReadingComprehensionQuestion';

// Dạng f: Viết ngắn (viết lại câu hoặc đoạn văn ngắn)
export default function ShortWritingQuestion({ question, answer, onAnswer }: QuestionComponentProps) {
  const wordCount = (answer || '').trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-4">
      <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300">
        <PenLine size={13} /> Viết ngắn
      </div>

      <div>
        <h3 className="font-semibold text-gray-900 dark:text-white text-base mb-1">
          {question.question}
        </h3>
        {question.questionVi && (
          <p className="text-sm text-gray-500 dark:text-gray-400 italic">{question.questionVi}</p>
        )}
        {question.writingPrompt && (
          <div className="mt-3 p-3 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-sm text-green-800 dark:text-green-300">
            <strong>Yêu cầu:</strong> {question.writingPrompt}
          </div>
        )}
      </div>

      <div>
        <textarea
          rows={7}
          className="input-field resize-y"
          placeholder="Nhập câu trả lời viết của bạn tại đây..."
          value={answer || ''}
          onChange={(e) => onAnswer(question._id, e.target.value)}
        />
        <div className="flex items-center justify-between text-xs text-gray-400 mt-1.5">
          <span>Gợi ý: Kiểm tra kỹ ngữ pháp, chính tả và từ nối trước khi nộp.</span>
          <span className="font-semibold text-gray-600 dark:text-gray-300">{wordCount} từ</span>
        </div>
      </div>
    </div>
  );
}
