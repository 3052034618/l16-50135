import { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Clock, Flag, ChevronLeft, ChevronRight, Send, AlertTriangle,
  CheckCircle2, Circle, HelpCircle, ListChecks, X
} from 'lucide-react';
import { useCourseStore } from '@/stores/courseStore';
import { useLearningStore } from '@/stores/learningStore';
import { useAuthStore } from '@/stores/authStore';
import Button from '@/components/ui/Button';
import Badge, { type BadgeVariant } from '@/components/ui/Badge';
import Modal, { ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import Empty from '@/components/Empty';
import useCountdown from '@/hooks/useCountdown';
import type { Question, QuestionType } from '@/types';

function getQuestionTypeLabel(type: QuestionType): string {
  switch (type) {
    case 'single': return '单选题';
    case 'multiple': return '多选题';
    case 'boolean': return '判断题';
    default: return '未知题型';
  }
}

function getQuestionTypeVariant(type: QuestionType): BadgeVariant {
  switch (type) {
    case 'single': return 'primary';
    case 'multiple': return 'info';
    case 'boolean': return 'success';
    default: return 'primary';
  }
}

function pad(num: number): string {
  return num.toString().padStart(2, '0');
}

interface OptionItemProps {
  optionKey: string;
  content: string;
  selected: boolean;
  isMultiple: boolean;
  onClick: () => void;
}

function OptionItem({ optionKey, content, selected, isMultiple, onClick }: OptionItemProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 flex items-start gap-3 ${
        selected
          ? 'border-primary-500 bg-primary-50 shadow-sm'
          : 'border-gray-200 bg-white hover:border-primary-300 hover:bg-gray-50'
      }`}
    >
      <div
        className={`flex-shrink-0 w-6 h-6 flex items-center justify-center rounded-full border-2 transition-all mt-0.5 ${
          selected
            ? 'border-primary-500 bg-primary-500'
            : 'border-gray-300 bg-white'
        } ${!isMultiple ? 'rounded-full' : 'rounded-md'}`}
      >
        {selected && (
          isMultiple ? (
            <div className="w-3 h-3 bg-white rounded-sm" />
          ) : (
            <div className="w-2.5 h-2.5 bg-white rounded-full" />
          )
        )}
      </div>
      <div className="flex items-start gap-2 flex-1 min-w-0">
        <span className={`font-semibold flex-shrink-0 ${
          selected ? 'text-primary-700' : 'text-gray-600'
        }`}>
          {optionKey}.
        </span>
        <span className={`leading-relaxed ${
          selected ? 'text-gray-900' : 'text-gray-700'
        }`}>
          {content}
        </span>
      </div>
    </button>
  );
}

interface QuestionGridProps {
  questions: Question[];
  currentIndex: number;
  answers: Record<string, string | string[]>;
  markedQuestions: Set<string>;
  onSelect: (index: number) => void;
}

function QuestionGrid({
  questions, currentIndex, answers, markedQuestions, onSelect
}: QuestionGridProps) {
  const answeredCount = useMemo(() => {
    return Object.values(answers).filter((ans) => {
      if (Array.isArray(ans)) return ans.length > 0;
      return ans !== '' && ans !== undefined;
    }).length;
  }, [answers]);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-gray-800 flex items-center gap-2">
            <ListChecks className="w-4 h-4 text-primary-500" />
            答题卡
          </h3>
          <Badge variant="primary" size="sm">
            {answeredCount}/{questions.length}
          </Badge>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {questions.map((q, idx) => {
            const isAnswered = Array.isArray(answers[q.id])
              ? (answers[q.id] as string[]).length > 0
              : answers[q.id] !== '' && answers[q.id] !== undefined;
            const isCurrent = idx === currentIndex;
            const isMarked = markedQuestions.has(q.id);

            let bgClass = 'bg-gray-100 text-gray-600 hover:bg-gray-200';
            if (isAnswered) bgClass = 'bg-primary-100 text-primary-700 hover:bg-primary-200';
            if (isCurrent) bgClass = 'bg-primary-600 text-white font-bold shadow-md shadow-primary-500/30';

            return (
              <button
                key={q.id}
                onClick={() => onSelect(idx)}
                className={`relative aspect-square rounded-lg text-sm font-medium transition-all ${bgClass}`}
              >
                {idx + 1}
                {isMarked && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-amber-500 rounded-full border-2 border-white shadow-sm" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-4 border-t border-gray-100 space-y-2">
        <div className="flex items-center gap-2 text-xs text-gray-600">
          <span className="w-4 h-4 rounded bg-primary-600 flex-shrink-0" />
          <span>当前题目</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-600">
          <span className="w-4 h-4 rounded bg-primary-100 flex-shrink-0" />
          <span>已答题</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-600">
          <span className="w-4 h-4 rounded bg-gray-100 flex-shrink-0" />
          <span>未答题</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-600">
          <span className="relative w-4 h-4 rounded bg-gray-100 flex-shrink-0">
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-amber-500 rounded-full border border-white" />
          </span>
          <span>已标记</span>
        </div>
      </div>
    </div>
  );
}

export default function ExamPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();

  const user = useAuthStore((s) => s.user);
  const userId = user?.id || 'user-011';

  const course = useCourseStore((s) => s.getCourseById(courseId || ''));
  const startExam = useLearningStore((s) => s.startExam);
  const setAnswer = useLearningStore((s) => s.setAnswer);
  const submitExam = useLearningStore((s) => s.submitExam);
  const activeExam = useLearningStore((s) => s.activeExam);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [markedQuestions, setMarkedQuestions] = useState<Set<string>>(new Set());
  const [localAnswers, setLocalAnswers] = useState<Record<string, string | string[]>>({});
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [examStarted, setExamStarted] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const questions = course?.quiz.questions || [];
  const durationSeconds = (course?.quiz.durationMinutes || 30) * 60;

  const handleCountdownComplete = useCallback(() => {
    if (examStarted) {
      handleSubmit(true);
    }
  }, [examStarted]);

  const countdown = useCountdown(durationSeconds, handleCountdownComplete);
  const { hours, minutes, seconds, totalSeconds, start: startCountdown } = countdown;

  const initializeExam = useCallback(() => {
    if (initialized) return;
    if (!courseId || !course) return;

    const started = startExam(courseId);
    if (started) {
      setExamStarted(true);
      startCountdown();

      const initialAnswers: Record<string, string | string[]> = {};
      course.quiz.questions.forEach((q) => {
        initialAnswers[q.id] = q.type === 'multiple' ? [] : '';
      });
      setLocalAnswers(initialAnswers);
      setInitialized(true);
    }
  }, [initialized, courseId, course, startExam, startCountdown]);

  useEffect(() => {
    initializeExam();
  }, [initializeExam]);

  const currentQuestion = questions[currentIndex];

  const handleOptionClick = (optionKey: string) => {
    if (!currentQuestion) return;

    setLocalAnswers((prev) => {
      const next = { ...prev };
      if (currentQuestion.type === 'multiple') {
        const current = Array.isArray(prev[currentQuestion.id])
          ? [...(prev[currentQuestion.id] as string[])]
          : [];
        const idx = current.indexOf(optionKey);
        if (idx >= 0) {
          current.splice(idx, 1);
        } else {
          current.push(optionKey);
        }
        next[currentQuestion.id] = current;
      } else {
        next[currentQuestion.id] = optionKey;
      }
      setAnswer(currentQuestion.id, next[currentQuestion.id]);
      return next;
    });
  };

  const toggleMarked = () => {
    if (!currentQuestion) return;
    setMarkedQuestions((prev) => {
      const next = new Set(prev);
      if (next.has(currentQuestion.id)) {
        next.delete(currentQuestion.id);
      } else {
        next.add(currentQuestion.id);
      }
      return next;
    });
  };

  const handleSubmit = (autoSubmit = false) => {
    if (!courseId) return;

    Object.entries(localAnswers).forEach(([qid, ans]) => {
      setAnswer(qid, ans);
    });

    const result = submitExam(courseId);
    if (result) {
      navigate(`/learning/${courseId}/exam/result`, {
        state: {
          attempt: result.attempt,
          correctCount: result.correctCount,
          wrongAnswers: result.wrongAnswers,
          autoSubmit,
        },
      });
    }
  };

  const goToPrev = () => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  const goToNext = () => {
    if (currentIndex < questions.length - 1) setCurrentIndex(currentIndex + 1);
  };

  const isTimeUrgent = totalSeconds <= 600;
  const isTimeCritical = totalSeconds <= 300;

  const unansweredCount = useMemo(() => {
    return Object.values(localAnswers).filter((ans) => {
      if (Array.isArray(ans)) return ans.length === 0;
      return ans === '' || ans === undefined;
    }).length;
  }, [localAnswers]);

  if (!course) {
    return <Empty title="考试不存在" icon={<HelpCircle className="w-12 h-12 text-gray-300" />} />;
  }

  if (!examStarted || !activeExam) {
    return (
      <div className="min-h-[500px] flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-primary-100 flex items-center justify-center animate-pulse">
            <Clock className="w-10 h-10 text-primary-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">正在准备考试...</h2>
          <p className="text-sm text-gray-500">请稍候</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] -mx-6">
      <div
        className={`px-6 py-3 border-b sticky top-0 z-30 transition-colors ${
          isTimeCritical
            ? 'bg-red-50 border-red-200'
            : isTimeUrgent
              ? 'bg-amber-50 border-amber-200'
              : 'bg-primary-700 border-primary-800'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div
              className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
                isTimeCritical
                  ? 'bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/30'
                  : isTimeUrgent
                    ? 'bg-amber-500 text-white shadow-lg shadow-amber-500/30'
                    : 'bg-white/20 backdrop-blur-sm text-white'
              }`}
            >
              <Clock className={`w-5 h-5 ${isTimeCritical ? 'animate-pulse' : ''}`} />
              <span className="text-xl font-bold font-mono tracking-wider">
                {pad(hours)}:{pad(minutes)}:{pad(seconds)}
              </span>
            </div>
            <div className={`${isTimeUrgent || isTimeCritical ? 'text-gray-700' : 'text-primary-100'}`}>
              <span className="text-sm">
                {isTimeCritical
                  ? '⚠️ 时间紧迫，请抓紧答题！'
                  : isTimeUrgent
                    ? '⏰ 剩余时间不多了'
                    : '考试进行中，请认真作答'}
              </span>
            </div>
          </div>

          <div className={`flex items-center gap-3 ${isTimeUrgent || isTimeCritical ? 'text-gray-700' : 'text-white'}`}>
            <Badge
              variant={isTimeCritical ? 'danger' : isTimeUrgent ? 'warning' : 'success'}
              size="sm"
              dot
            >
              {course.title}
            </Badge>
            <div className="text-sm font-medium">
              共 {questions.length} 题 · 满分 {course.quiz.totalScore} 分
            </div>
            <Button
              size="sm"
              variant={isTimeCritical || isTimeUrgent ? 'danger' : 'warning'}
              leftIcon={<Send className="w-4 h-4" />}
              onClick={() => setShowSubmitModal(true)}
            >
              交卷
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="w-72 border-r border-gray-200 bg-gray-50 p-5 overflow-y-auto flex flex-col gap-4">
          <QuestionGrid
            questions={questions}
            currentIndex={currentIndex}
            answers={localAnswers}
            markedQuestions={markedQuestions}
            onSelect={setCurrentIndex}
          />

          <div className="space-y-2 text-xs text-gray-500 p-3 bg-white rounded-xl border border-gray-200">
            <div className="font-medium text-gray-700 mb-2 flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5" />
              答题须知
            </div>
            <p>• 单选题只有一个正确答案</p>
            <p>• 多选题需选择所有正确选项</p>
            <p>• 点击右上角标记可标记重点题</p>
            <p>• 时间结束将自动交卷</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-white">
          {currentQuestion && (
            <div className="p-8 max-w-4xl mx-auto">
              <div className="flex items-center justify-between mb-6 pb-6 border-b border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary-600 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-primary-500/30">
                    {currentIndex + 1}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={getQuestionTypeVariant(currentQuestion.type)} size="sm">
                        {getQuestionTypeLabel(currentQuestion.type)}
                      </Badge>
                      <Badge variant="info" size="sm">
                        {currentQuestion.score} 分
                      </Badge>
                      <span className="text-xs text-gray-400">
                        第 {currentIndex + 1} / {questions.length} 题
                      </span>
                    </div>
                    {currentQuestion.type === 'multiple' && (
                      <p className="text-xs text-amber-600 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        多选题需选择所有正确选项，少选或错选均不得分
                      </p>
                    )}
                  </div>
                </div>

                <Button
                  variant={markedQuestions.has(currentQuestion.id) ? 'warning' : 'ghost'}
                  size="sm"
                  leftIcon={<Flag className="w-4 h-4" />}
                  onClick={toggleMarked}
                >
                  {markedQuestions.has(currentQuestion.id) ? '取消标记' : '标记本题'}
                </Button>
              </div>

              <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-900 leading-relaxed">
                  {currentQuestion.content}
                </h2>
              </div>

              <div className="space-y-3">
                {currentQuestion.options.map((option) => {
                  const answer = localAnswers[currentQuestion.id];
                  const isSelected = Array.isArray(answer)
                    ? (answer as string[]).includes(option.key)
                    : answer === option.key;

                  return (
                    <OptionItem
                      key={option.key}
                      optionKey={option.key}
                      content={option.content}
                      selected={isSelected}
                      isMultiple={currentQuestion.type === 'multiple'}
                      onClick={() => handleOptionClick(option.key)}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-gray-200 bg-white px-6 py-4 sticky bottom-0 z-20">
        <div className="flex items-center justify-between max-w-6xl mx-auto">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="md"
              leftIcon={<ChevronLeft className="w-5 h-5" />}
              onClick={goToPrev}
              disabled={currentIndex === 0}
            >
              上一题
            </Button>
            <div className="text-sm text-gray-500">
              进度：{currentIndex + 1} / {questions.length}
            </div>
          </div>

          <div className="flex items-center gap-4">
            {unansweredCount > 0 && (
              <Badge variant="warning" size="sm" dot>
                还有 {unansweredCount} 题未作答
              </Badge>
            )}
            <Button
              variant="primary"
              size="md"
              rightIcon={<ChevronRight className="w-5 h-5" />}
              onClick={currentIndex === questions.length - 1 ? () => setShowSubmitModal(true) : goToNext}
            >
              {currentIndex === questions.length - 1 ? '完成并交卷' : '下一题'}
            </Button>
          </div>
        </div>
      </div>

      <Modal open={showSubmitModal} onClose={() => setShowSubmitModal(false)} size="md">
        <ModalHeader onClose={() => setShowSubmitModal(false)}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">确认交卷</h3>
              <p className="text-xs text-gray-500">请仔细检查后再提交</p>
            </div>
          </div>
        </ModalHeader>
        <ModalBody>
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">题目总数</span>
                <span className="font-semibold text-gray-800">{questions.length} 题</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">已作答</span>
                <span className="font-semibold text-green-600 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" />
                  {questions.length - unansweredCount} 题
                </span>
              </div>
              {unansweredCount > 0 && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">未作答</span>
                  <span className="font-semibold text-red-600 flex items-center gap-1">
                    <Circle className="w-4 h-4" />
                    {unansweredCount} 题
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">标记题目</span>
                <span className="font-semibold text-amber-600">
                  {markedQuestions.size} 题
                </span>
              </div>
            </div>

            {unansweredCount > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-red-800 mb-1">
                    您还有 {unansweredCount} 道题目未作答
                  </p>
                  <p className="text-xs text-red-600">
                    未作答的题目将不得分，确定要交卷吗？
                  </p>
                </div>
              </div>
            )}

            <p className="text-xs text-gray-500 text-center">
              提交后将无法修改答案，请确认您已完成所有题目。
            </p>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setShowSubmitModal(false)}>
            <X className="w-4 h-4 mr-1.5" />
            继续答题
          </Button>
          <Button variant="primary" onClick={() => handleSubmit(false)}>
            <Send className="w-4 h-4 mr-1.5" />
            确认交卷
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}
