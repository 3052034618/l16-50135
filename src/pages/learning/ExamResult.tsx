import { useState, useEffect } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import {
  Trophy, XCircle, RotateCcw, BookOpen, Award, Clock,
  CheckCircle2, X, ChevronDown, ChevronRight, AlertCircle, FileText,
  ArrowRight
} from 'lucide-react';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Progress from '@/components/ui/Progress';
import Empty from '@/components/Empty';
import { useCertificateStore } from '@/stores/certificateStore';
import { useLearningStore } from '@/stores/learningStore';
import { useCourseStore } from '@/stores/courseStore';
import { useAuthStore } from '@/stores/authStore';
import type { ExamAttempt, Question } from '@/types';

interface ExamResultState {
  attempt: ExamAttempt;
  correctCount: number;
  wrongAnswers: {
    question: Question;
    userAnswer: string | string[];
    correctAnswer: string | string[];
  }[];
  autoSubmit?: boolean;
}

interface ScoreRingProps {
  score: number;
  totalScore: number;
  isPassed: boolean;
}

function ScoreRing({ score, totalScore, isPassed }: ScoreRingProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const percentage = Math.round((score / totalScore) * 100);
  const size = 220;
  const strokeWidth = 16;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnimatedScore(percentage);
    }, 300);
    return () => clearTimeout(timer);
  }, [percentage]);

  const colorClass = isPassed ? '#10b981' : '#ef4444';
  const bgClass = isPassed ? '#d1fae5' : '#fee2e2';

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={bgClass}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={colorClass}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-1500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div
          className="text-5xl font-bold transition-colors"
          style={{ color: colorClass }}
        >
          {score}
        </div>
        <div className="text-sm text-gray-500 mt-1">
          / {totalScore} 分
        </div>
        <div className="text-lg font-semibold text-gray-700 mt-2">
          {percentage}%
        </div>
      </div>
    </div>
  );
}

interface WrongAnswerItemProps {
  index: number;
  wrong: ExamResultState['wrongAnswers'][number];
}

function WrongAnswerItem({ index, wrong }: WrongAnswerItemProps) {
  const [expanded, setExpanded] = useState(false);
  const { question, userAnswer, correctAnswer } = wrong;

  const formatAnswer = (ans: string | string[]): string => {
    if (Array.isArray(ans)) {
      return ans.length > 0 ? ans.sort().join('、') : '（未作答）';
    }
    return ans || '（未作答）';
  };

  const userAnswerStr = formatAnswer(userAnswer);
  const correctAnswerStr = formatAnswer(correctAnswer);

  const getQuestionTypeLabel = (type: string) => {
    switch (type) {
      case 'single': return '单选题';
      case 'multiple': return '多选题';
      case 'boolean': return '判断题';
      default: return '未知题型';
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden transition-all hover:border-gray-300">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 flex items-start gap-4 text-left hover:bg-gray-50 transition-colors"
      >
        <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center text-red-600 font-bold">
          {index + 1}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <Badge variant="danger" size="sm">
              {getQuestionTypeLabel(question.type)}
            </Badge>
            <Badge variant="default" size="sm">
              {question.score} 分
            </Badge>
          </div>
          <p className="text-sm font-medium text-gray-800 line-clamp-2">
            {question.content}
          </p>
          <div className="flex items-center gap-4 mt-2">
            <div className="flex items-center gap-1.5 text-xs">
              <XCircle className="w-3.5 h-3.5 text-red-500" />
              <span className="text-red-600 font-medium">
                你的答案: {userAnswerStr}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
              <span className="text-green-600 font-medium">
                正确答案: {correctAnswerStr}
              </span>
            </div>
          </div>
        </div>
        <div className="flex-shrink-0 text-gray-400 mt-1">
          {expanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 pt-0 border-t border-gray-100 bg-gray-50/50">
          <div className="ml-14 pt-4 space-y-4">
            <div>
              <div className="text-xs font-semibold text-gray-500 mb-2 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" />
                选项详情
              </div>
              <div className="space-y-2">
                {question.options.map((opt) => {
                  const isCorrect = Array.isArray(correctAnswer)
                    ? correctAnswer.includes(opt.key)
                    : correctAnswer === opt.key;
                  const isUserSelected = Array.isArray(userAnswer)
                    ? userAnswer.includes(opt.key)
                    : userAnswer === opt.key;

                  let bgClass = 'bg-white border-gray-200';
                  if (isCorrect) bgClass = 'bg-green-50 border-green-300';
                  if (isUserSelected && !isCorrect) bgClass = 'bg-red-50 border-red-300';

                  return (
                    <div
                      key={opt.key}
                      className={`p-3 rounded-lg border-2 ${bgClass} flex items-start gap-3`}
                    >
                      <div className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                        isCorrect
                          ? 'bg-green-500 border-green-500'
                          : isUserSelected
                            ? 'bg-red-500 border-red-500'
                            : 'bg-gray-100 border-gray-300'
                      }`}>
                        {(isCorrect || (isUserSelected && !isCorrect)) && (
                          isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 text-white" />
                          ) : (
                            <X className="w-4 h-4 text-white" />
                          )
                        )}
                      </div>
                      <div className="flex items-start gap-2 flex-1">
                        <span className={`font-semibold flex-shrink-0 ${
                          isCorrect ? 'text-green-700' : isUserSelected ? 'text-red-700' : 'text-gray-600'
                        }`}>
                          {opt.key}.
                        </span>
                        <span className={`${
                          isCorrect ? 'text-green-800' : isUserSelected ? 'text-red-800' : 'text-gray-700'
                        }`}>
                          {opt.content}
                        </span>
                        {isCorrect && (
                          <Badge variant="success" size="sm" className="ml-auto flex-shrink-0">
                            正确答案
                          </Badge>
                        )}
                        {isUserSelected && !isCorrect && (
                          <Badge variant="danger" size="sm" className="ml-auto flex-shrink-0">
                            你的选择
                          </Badge>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {question.explanation && (
              <div className="bg-primary-50 border border-primary-200 rounded-xl p-4">
                <div className="text-xs font-semibold text-primary-700 mb-2 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
                  题目解析
                </div>
                <p className="text-sm text-primary-800 leading-relaxed">
                  {question.explanation}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ExamResult() {
  const location = useLocation();
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();

  const state = location.state as ExamResultState | null;
  const { attempt, correctCount, wrongAnswers, autoSubmit } = state || {} as ExamResultState;

  const user = useAuthStore((s) => s.user);
  const userId = user?.id || 'user-011';

  const course = useCourseStore((s) => s.getCourseById(courseId || ''));
  const getExamAttempts = useLearningStore((s) => s.getExamAttempts);
  const canRetakeExam = useLearningStore((s) => s.canRetakeExam);
  const startExam = useLearningStore((s) => s.startExam);
  const issueCertificate = useCertificateStore((s) => s.issueCertificate);

  const [certificateIssued, setCertificateIssued] = useState(false);
  const [showRetakeConfirm, setShowRetakeConfirm] = useState(false);

  const allAttempts = courseId ? getExamAttempts(userId, courseId) : [];
  const attemptNumber = attempt?.attemptNumber || allAttempts.length;
  const canRetake = courseId ? canRetakeExam(userId, courseId) : false;

  useEffect(() => {
    if (attempt?.isPassed && course && !certificateIssued) {
      const cert = issueCertificate(userId, course.id, attempt.score);
      if (cert) {
        setCertificateIssued(true);
      }
    }
  }, [attempt, course, userId, issueCertificate, certificateIssued]);

  if (!attempt || !course) {
    return <Empty title="考试结果不存在" icon={<AlertCircle className="w-12 h-12 text-gray-300" />} />;
  }

  const totalQuestions = correctCount + wrongAnswers.length;
  const passScore = course.quiz.passScore;
  const scorePercentage = Math.round((attempt.score / attempt.totalScore) * 100);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins === 0) return `${secs} 秒`;
    return `${mins} 分 ${secs} 秒`;
  };

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleRetake = () => {
    if (!courseId) return;
    const started = startExam(courseId);
    if (started) {
      navigate(`/learning/${courseId}/exam`);
    }
    setShowRetakeConfirm(false);
  };

  return (
    <div className="space-y-6">
      <Card className={`overflow-hidden ${attempt.isPassed ? 'border-green-200' : 'border-red-200'}`}>
        <div className={`px-8 py-10 ${
          attempt.isPassed
            ? 'bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50'
            : 'bg-gradient-to-br from-red-50 via-rose-50 to-orange-50'
        }`}>
          <div className="flex flex-col lg:flex-row items-center gap-8">
            <div className="flex-shrink-0">
              <ScoreRing
                score={attempt.score}
                totalScore={attempt.totalScore}
                isPassed={attempt.isPassed}
              />
            </div>

            <div className="flex-1 text-center lg:text-left">
              <div className="mb-4">
                {attempt.isPassed ? (
                  <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-green-500 text-white shadow-lg shadow-green-500/30">
                    <Trophy className="w-6 h-6" />
                    <span className="text-xl font-bold">恭喜通过！</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-500 text-white shadow-lg shadow-red-500/30">
                    <XCircle className="w-6 h-6" />
                    <span className="text-xl font-bold">未能通过</span>
                  </div>
                )}
              </div>

              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                {course.title} - 结业考试
              </h2>
              <p className={`text-sm ${attempt.isPassed ? 'text-green-700' : 'text-red-700'} mb-4`}>
                {attempt.isPassed
                  ? '🎉 太棒了！您已顺利通过本次考试，即将为您颁发证书。'
                  : `💪 别灰心，及格分数线为 ${passScore} 分，请再接再厉！`}
              </p>

              {autoSubmit && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-100 text-amber-700 text-sm mb-4">
                  <AlertCircle className="w-4 h-4" />
                  本次考试因时间结束自动提交
                </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-6 max-w-2xl">
                <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                  <div className="text-xs text-gray-500 mb-1">总分 / 得分</div>
                  <div className="text-xl font-bold">
                    <span className={attempt.isPassed ? 'text-green-600' : 'text-red-600'}>
                      {attempt.score}
                    </span>
                    <span className="text-gray-400 text-base font-normal"> / {attempt.totalScore}</span>
                  </div>
                </div>
                <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                  <div className="text-xs text-gray-500 mb-1">答对 / 总题数</div>
                  <div className="text-xl font-bold">
                    <span className="text-green-600">{correctCount}</span>
                    <span className="text-gray-400 text-base font-normal"> / {totalQuestions}</span>
                  </div>
                </div>
                <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                  <div className="text-xs text-gray-500 mb-1">正确率</div>
                  <div className="text-xl font-bold text-primary-600">
                    {scorePercentage}%
                  </div>
                </div>
                <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                  <div className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    用时
                  </div>
                  <div className="text-xl font-bold text-gray-800">
                    {formatDuration(attempt.durationSeconds)}
                  </div>
                </div>
                <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                  <div className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                    <Trophy className="w-3.5 h-3.5" />
                    考试次数
                  </div>
                  <div className="text-xl font-bold text-gray-800">
                    第 {attemptNumber} 次
                  </div>
                </div>
                <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
                  <div className="text-xs text-gray-500 mb-1">提交时间</div>
                  <div className="text-base font-semibold text-gray-700">
                    {formatDate(attempt.submittedAt)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {attempt.isPassed && (
              <Button
                variant="success"
                size="lg"
                leftIcon={<Award className="w-5 h-5" />}
                onClick={() => navigate('/certificates')}
              >
                查看证书
              </Button>
            )}
            {canRetake && (
              <Button
                variant="warning"
                size="lg"
                leftIcon={<RotateCcw className="w-5 h-5" />}
                onClick={() => setShowRetakeConfirm(true)}
              >
                重新考试
              </Button>
            )}
            <Button
              variant="secondary"
              size="lg"
              leftIcon={<BookOpen className="w-5 h-5" />}
              onClick={() => navigate(`/learning/${course.id}`)}
            >
              继续学习
            </Button>
            <Button
              variant="ghost"
              size="lg"
              onClick={() => navigate('/learning')}
            >
              返回学习中心
            </Button>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader className="border-b border-gray-100">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                <XCircle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <div className="text-lg font-semibold text-gray-900">错题回顾</div>
                <div className="text-xs text-gray-500 mt-0.5">
                  共 {wrongAnswers.length} 道错题，仔细分析，下次一定能做对！
                </div>
              </div>
            </CardTitle>
            <Badge variant="danger" size="md">
              {wrongAnswers.length} 题
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {wrongAnswers.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
                <Trophy className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">完美！全对通过</h3>
              <p className="text-sm text-gray-500">
                太棒了！您答对了所有题目，没有错题需要回顾。
              </p>
            </div>
          ) : (
            <>
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2 text-xs text-gray-500">
                  <span>错题掌握进度</span>
                  <span>点击展开查看详情</span>
                </div>
                <Progress value={0} variant="danger" size="sm" showLabel={false} />
              </div>
              <div className="space-y-3">
                {wrongAnswers.map((wrong, idx) => (
                  <WrongAnswerItem key={wrong.question.id} index={idx} wrong={wrong} />
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {showRetakeConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setShowRetakeConfirm(false)}
          />
          <div className="relative z-10 w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center">
                  <RotateCcw className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">确认重新考试？</h3>
                  <p className="text-xs text-gray-500">当前成绩不会被覆盖</p>
                </div>
              </div>
              <button
                onClick={() => setShowRetakeConfirm(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="px-6 py-5">
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
                <div className="text-sm text-amber-800 leading-relaxed">
                  您即将开始第 <span className="font-bold">{attemptNumber + 1}</span> 次考试。
                  本次考试将重新计时，题目顺序可能随机变化。
                  请确保您已做好充分准备！
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-xs text-gray-500">题目数量</div>
                  <div className="font-semibold text-gray-800">{totalQuestions} 题</div>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <div className="text-xs text-gray-500">考试时长</div>
                  <div className="font-semibold text-gray-800">{course.quiz.durationMinutes} 分钟</div>
                </div>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-end gap-3 bg-gray-50">
              <Button variant="ghost" onClick={() => setShowRetakeConfirm(false)}>
                取消
              </Button>
              <Button variant="primary" onClick={handleRetake} rightIcon={<ArrowRight className="w-4 h-4" />}>
                开始考试
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
