import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Info,
  BookOpen,
  FileQuestion,
  Users,
  Upload,
  Plus,
  Trash2,
  GripVertical,
  Save,
  Check,
  PlusCircle,
  MinusCircle,
  Calendar,
  Shield,
} from 'lucide-react';
import type { Course, Chapter, Material, Question, Option, Quiz, CourseType, CourseRequirement, MaterialType, QuestionType, UserRole } from '@/types';
import { useCourseStore } from '@/stores/courseStore';
import { departments } from '@/mocks/departments';
import PageContainer from '@/components/layout/PageContainer';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Stepper, { Step } from '@/components/ui/Stepper';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';

const typeOptions = [
  { value: 'compliance', label: '合规培训' },
  { value: 'skill', label: '技能培训' },
  { value: 'onboarding', label: '入职培训' },
  { value: 'management', label: '管理培训' },
];

const categoryOptions = [
  { value: '安全合规', label: '安全合规' },
  { value: '法律合规', label: '法律合规' },
  { value: '廉洁合规', label: '廉洁合规' },
  { value: '技术技能', label: '技术技能' },
  { value: '办公技能', label: '办公技能' },
  { value: '软技能', label: '软技能' },
  { value: '管理技能', label: '管理技能' },
  { value: '入职培训', label: '入职培训' },
  { value: '领导力', label: '领导力' },
  { value: '高管培训', label: '高管培训' },
];

const materialTypeOptions = [
  { value: 'video', label: '视频课件' },
  { value: 'document', label: '文档资料' },
  { value: 'pdf', label: 'PDF文件' },
  { value: 'ppt', label: 'PPT课件' },
];

const questionTypeOptions = [
  { value: 'single', label: '单选题' },
  { value: 'multiple', label: '多选题' },
  { value: 'boolean', label: '判断题' },
];

const roleOptions: { value: UserRole; label: string }[] = [
  { value: 'admin', label: '系统管理员' },
  { value: 'manager', label: '培训经理' },
  { value: 'employee', label: '普通员工' },
  { value: 'executive', label: '企业管理层' },
];

const generateTempId = () => `temp-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

const defaultMaterial = (order: number): Material => ({
  id: generateTempId(),
  title: '',
  type: 'video',
  url: '',
  duration: 10,
  order,
});

const defaultChapter = (order: number): Chapter => ({
  id: generateTempId(),
  title: '',
  order,
  materials: [defaultMaterial(1)],
});

const defaultOption = (key: string): Option => ({
  key,
  content: '',
});

const defaultQuestion = (order: number): Question => ({
  id: generateTempId(),
  type: 'single',
  content: '',
  options: [defaultOption('A'), defaultOption('B'), defaultOption('C'), defaultOption('D')],
  correctAnswer: 'A',
  score: 10,
  order,
});

interface CourseCreateProps {
  editMode?: boolean;
  initialData?: Course;
}

export default function CourseCreate({ editMode = false, initialData }: CourseCreateProps) {
  const navigate = useNavigate();
  const createCourse = useCourseStore((s) => s.createCourse);
  const updateCourse = useCourseStore((s) => s.updateCourse);

  const [currentStep, setCurrentStep] = useState(0);

  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [type, setType] = useState<CourseType>(initialData?.type || 'skill');
  const [category, setCategory] = useState(initialData?.category || '技术技能');
  const [requirement, setRequirement] = useState<CourseRequirement>(initialData?.requirement || 'optional');
  const [isCompliance, setIsCompliance] = useState(initialData?.isCompliance || false);
  const [validityPeriodMonths, setValidityPeriodMonths] = useState<number | ''>(initialData?.validityPeriodMonths || '');
  const [estimatedDuration, setEstimatedDuration] = useState<number>(initialData?.estimatedDuration || 60);

  const [chapters, setChapters] = useState<Chapter[]>(
    initialData?.chapters?.length ? initialData.chapters : [defaultChapter(1)]
  );

  const initialQuestions = initialData?.quiz?.questions?.length
    ? initialData.quiz.questions
    : [defaultQuestion(1)];
  const [questions, setQuestions] = useState<Question[]>(initialQuestions);
  const [durationMinutes, setDurationMinutes] = useState(initialData?.quiz?.durationMinutes || 30);
  const [passScore, setPassScore] = useState(initialData?.quiz?.passScore || 70);

  const [departmentIds, setDepartmentIds] = useState<string[]>(initialData?.departmentIds || []);
  const [roleIds, setRoleIds] = useState<UserRole[]>(initialData?.roleIds || []);
  const [deadline, setDeadline] = useState(initialData?.deadline || '');

  const canNext = () => {
    if (currentStep === 0) return !!(title && category && type);
    if (currentStep === 1) return chapters.every((ch) => ch.title && ch.materials.length > 0);
    if (currentStep === 2) {
      return (
        questions.every((q) =>
          q.content &&
          q.options.filter((o) => o.content).length >= 2 &&
          (Array.isArray(q.correctAnswer)
            ? q.correctAnswer.length > 0
            : !!q.correctAnswer)
        )
      );
    }
    if (currentStep === 3) return departmentIds.length > 0;
    return true;
  };

  const nextStep = () => {
    if (currentStep < 3) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  const addChapter = () => {
    setChapters([...chapters, defaultChapter(chapters.length + 1)]);
  };

  const removeChapter = (idx: number) => {
    if (chapters.length <= 1) return;
    setChapters(chapters.filter((_, i) => i !== idx));
  };

  const updateChapter = (idx: number, field: keyof Chapter, value: any) => {
    setChapters(
      chapters.map((ch, i) => (i === idx ? { ...ch, [field]: value } : ch))
    );
  };

  const addMaterial = (chapterIdx: number) => {
    setChapters(
      chapters.map((ch, i) =>
        i === chapterIdx
          ? {
              ...ch,
              materials: [
                ...ch.materials,
                defaultMaterial(ch.materials.length + 1),
              ],
            }
          : ch
      )
    );
  };

  const removeMaterial = (chapterIdx: number, matIdx: number) => {
    setChapters(
      chapters.map((ch, i) =>
        i === chapterIdx
          ? {
              ...ch,
              materials: ch.materials.filter((_, j) => j !== matIdx),
            }
          : ch
      )
    );
  };

  const updateMaterial = (
    chapterIdx: number,
    matIdx: number,
    field: keyof Material,
    value: any
  ) => {
    setChapters(
      chapters.map((ch, i) =>
        i === chapterIdx
          ? {
              ...ch,
              materials: ch.materials.map((m, j) =>
                j === matIdx ? { ...m, [field]: value } : m
              ),
            }
          : ch
      )
    );
  };

  const addQuestion = () => {
    setQuestions([...questions, defaultQuestion(questions.length + 1)]);
  };

  const removeQuestion = (idx: number) => {
    if (questions.length <= 1) return;
    setQuestions(questions.filter((_, i) => i !== idx));
  };

  const updateQuestion = (idx: number, field: keyof Question, value: any) => {
    setQuestions(
      questions.map((q, i) => (i === idx ? { ...q, [field]: value } : q))
    );
  };

  const addOption = (qIdx: number) => {
    setQuestions(
      questions.map((q, i) => {
        if (i !== qIdx) return q;
        const nextKey = String.fromCharCode(65 + q.options.length);
        return {
          ...q,
          options: [...q.options, defaultOption(nextKey)],
        };
      })
    );
  };

  const removeOption = (qIdx: number, optIdx: number) => {
    setQuestions(
      questions.map((q, i) => {
        if (i !== qIdx) return q;
        if (q.options.length <= 2) return q;
        return {
          ...q,
          options: q.options.filter((_, j) => j !== optIdx),
        };
      })
    );
  };

  const updateOption = (qIdx: number, optIdx: number, content: string) => {
    setQuestions(
      questions.map((q, i) => {
        if (i !== qIdx) return q;
        return {
          ...q,
          options: q.options.map((o, j) => (j === optIdx ? { ...o, content } : o)),
        };
      })
    );
  };

  const toggleCorrectAnswer = (qIdx: number, optionKey: string) => {
    setQuestions(
      questions.map((q, i) => {
        if (i !== qIdx) return q;
        if (q.type === 'multiple') {
          const arr = Array.isArray(q.correctAnswer) ? [...q.correctAnswer] : [];
          const idx = arr.indexOf(optionKey);
          if (idx >= 0) arr.splice(idx, 1);
          else arr.push(optionKey);
          return { ...q, correctAnswer: arr };
        }
        return { ...q, correctAnswer: optionKey };
      })
    );
  };

  const handleSubmit = () => {
    const totalScore = questions.reduce((sum, q) => sum + (q.score || 0), 0);

    const quiz: Quiz = {
      id: generateTempId(),
      courseId: '',
      questions,
      durationMinutes,
      totalScore,
      passScore,
      allowRetake: true,
      maxRetakes: 3,
    };

    const courseData = {
      title,
      description,
      type,
      category,
      requirement,
      status: 'published' as const,
      isCompliance,
      validityPeriodMonths: isCompliance && validityPeriodMonths ? Number(validityPeriodMonths) : undefined,
      estimatedDuration,
      creatorId: 'user-001',
      departmentIds,
      roleIds: roleIds.length ? roleIds : undefined,
      deadline: deadline || undefined,
      chapters,
      quiz,
      passScore,
      publishedAt: new Date().toISOString(),
    };

    if (editMode && initialData) {
      const updated = updateCourse(initialData.id, courseData);
      if (updated) {
        alert('课程更新成功！');
        navigate('/courses');
      }
    } else {
      const created = createCourse(courseData);
      if (created) {
        alert('课程创建成功！');
        navigate('/courses');
      }
    }
  };

  const renderStep1 = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Info className="w-5 h-5 text-primary-500" />
          基本信息
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input
            label="课程名称 *"
            placeholder="请输入课程名称"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <Select
            options={categoryOptions}
            value={category}
            onChange={(v) => setCategory(v as string)}
            placeholder="选择课程分类"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">课程类型 *</label>
            <Select
              options={typeOptions}
              value={type}
              onChange={(v) => setType(v as CourseType)}
              placeholder="选择课程类型"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">必修/选修 *</label>
            <div className="flex items-center gap-4 h-10 px-3 border border-gray-200 rounded-lg bg-white">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="requirement"
                  checked={requirement === 'required'}
                  onChange={() => setRequirement('required')}
                  className="w-4 h-4 text-primary-600"
                />
                <span className="text-sm">必修课程</span>
                <Badge variant="primary" size="sm">必修</Badge>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="requirement"
                  checked={requirement === 'optional'}
                  onChange={() => setRequirement('optional')}
                  className="w-4 h-4 text-primary-600"
                />
                <span className="text-sm">选修课程</span>
                <Badge variant="default" size="sm">选修</Badge>
              </label>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">课程封面</label>
          <button
            type="button"
            className="w-full md:w-64 h-40 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center gap-2 text-gray-500 hover:border-primary-400 hover:text-primary-600 transition-colors bg-gray-50 hover:bg-primary-50/30"
          >
            <Upload className="w-8 h-8" />
            <span className="text-sm font-medium">点击上传封面图片</span>
            <span className="text-xs text-gray-400">推荐尺寸 1200x675px，支持 JPG/PNG</span>
          </button>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">课程简介 *</label>
          <textarea
            placeholder="请输入课程详细介绍..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg bg-white transition-all duration-200 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-200 hover:border-primary-400 resize-none"
          />
        </div>

        <div className="p-4 border border-gray-200 rounded-xl bg-gray-50/50">
          <div className="flex items-start gap-3 mb-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isCompliance}
                onChange={(e) => setIsCompliance(e.target.checked)}
                className="w-4 h-4 text-primary-600 rounded"
              />
              <Shield className="w-5 h-5 text-amber-500" />
              <span className="text-sm font-medium text-gray-700">合规培训</span>
            </label>
            <Badge variant="warning" size="sm" dot>合规标识</Badge>
          </div>
          {isCompliance && (
            <div className="ml-7">
              <Input
                label="有效期（月）"
                type="number"
                placeholder="请输入证书有效期"
                value={validityPeriodMonths}
                onChange={(e) =>
                  setValidityPeriodMonths(
                    e.target.value === '' ? '' : Number(e.target.value)
                  )
                }
                helperText="员工通过培训后，证书在此期限内有效"
                className="max-w-xs"
              />
            </div>
          )}
        </div>

        <div>
          <Input
            label="预计时长（分钟）"
            type="number"
            placeholder="请输入预计学习时长"
            value={estimatedDuration}
            onChange={(e) => setEstimatedDuration(Number(e.target.value))}
            className="max-w-xs"
          />
        </div>
      </CardContent>
    </Card>
  );

  const renderStep2 = () => (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary-500" />
          课件管理
        </CardTitle>
        <Button
          variant="secondary"
          size="sm"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={addChapter}
        >
          添加章节
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {chapters.map((chapter, cIdx) => (
          <div
            key={chapter.id}
            className="border border-gray-200 rounded-xl overflow-hidden bg-white"
          >
            <div className="flex items-center gap-3 p-4 bg-gray-50 border-b border-gray-200">
              <GripVertical className="w-5 h-5 text-gray-400 cursor-grab" />
              <span className="w-7 h-7 flex items-center justify-center rounded-full bg-primary-100 text-primary-700 text-sm font-semibold shrink-0">
                {cIdx + 1}
              </span>
              <input
                type="text"
                placeholder="输入章节标题..."
                value={chapter.title}
                onChange={(e) => updateChapter(cIdx, 'title', e.target.value)}
                className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-200"
              />
              {chapters.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeChapter(cIdx)}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
            </div>

            <div className="p-4 space-y-3">
              {chapter.materials.map((material, mIdx) => (
                <div
                  key={material.id}
                  className="flex items-center gap-3 p-3 border border-gray-100 rounded-lg bg-gray-50/50"
                >
                  <GripVertical className="w-4 h-4 text-gray-300 cursor-grab" />
                  <span className="w-6 h-6 flex items-center justify-center rounded bg-white text-gray-500 text-xs font-medium border border-gray-200 shrink-0">
                    {mIdx + 1}
                  </span>
                  <input
                    type="text"
                    placeholder="课件名称"
                    value={material.title}
                    onChange={(e) =>
                      updateMaterial(cIdx, mIdx, 'title', e.target.value)
                    }
                    className="flex-1 px-2.5 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-200"
                  />
                  <div className="w-36">
                    <Select
                      options={materialTypeOptions}
                      value={material.type}
                      onChange={(v) =>
                        updateMaterial(cIdx, mIdx, 'type', v as MaterialType)
                      }
                      placeholder="类型"
                    />
                  </div>
                  <div className="w-28">
                    <Input
                      type="number"
                      placeholder="时长"
                      value={material.duration || ''}
                      onChange={(e) =>
                        updateMaterial(
                          cIdx,
                          mIdx,
                          'duration',
                          e.target.value === '' ? undefined : Number(e.target.value)
                        )
                      }
                      className="h-10 !px-2.5"
                    />
                  </div>
                  {chapter.materials.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMaterial(cIdx, mIdx)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                    >
                      <MinusCircle className="w-5 h-5" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => addMaterial(cIdx)}
                className="w-full py-2.5 flex items-center justify-center gap-1.5 text-sm text-primary-600 border border-dashed border-primary-300 rounded-lg hover:bg-primary-50 transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                添加课件
              </button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );

  const renderStep3 = () => (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-3">
          <CardTitle className="flex items-center gap-2">
            <FileQuestion className="w-5 h-5 text-primary-500" />
            测验配置
          </CardTitle>
          <div className="flex items-center gap-3 flex-wrap">
            <Input
              label="考试时长（分钟）"
              type="number"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="w-36"
            />
            <Input
              label="及格分数"
              type="number"
              value={passScore}
              onChange={(e) => setPassScore(Number(e.target.value))}
              className="w-36"
            />
            <div className="self-end">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={addQuestion}
              >
                添加题目
              </Button>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {questions.map((question, qIdx) => (
          <div
            key={question.id}
            className="border border-gray-200 rounded-xl p-5 bg-white"
          >
            <div className="flex items-start gap-3 mb-4">
              <GripVertical className="w-5 h-5 text-gray-400 mt-2 cursor-grab shrink-0" />
              <div className="flex-1 space-y-4">
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="w-8 h-8 flex items-center justify-center rounded-full bg-primary-100 text-primary-700 text-sm font-semibold">
                    {qIdx + 1}
                  </span>
                  <div className="w-36">
                    <Select
                      options={questionTypeOptions}
                      value={question.type}
                      onChange={(v) => {
                        const newType = v as QuestionType;
                        const newAnswer = newType === 'multiple' ? [] : 'A';
                        updateQuestion(qIdx, 'type', newType);
                        updateQuestion(qIdx, 'correctAnswer', newAnswer);
                      }}
                    />
                  </div>
                  <div className="w-28">
                    <Input
                      type="number"
                      label="分值"
                      value={question.score}
                      onChange={(e) =>
                        updateQuestion(qIdx, 'score', Number(e.target.value))
                      }
                    />
                  </div>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQuestion(qIdx)}
                      className="self-end mb-0.5 p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  )}
                </div>

                <textarea
                  placeholder="请输入题干内容..."
                  value={question.content}
                  onChange={(e) => updateQuestion(qIdx, 'content', e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-200 resize-none"
                />

                <div className="space-y-2">
                  {question.options.map((option, oIdx) => {
                    const isCorrect = Array.isArray(question.correctAnswer)
                      ? question.correctAnswer.includes(option.key)
                      : question.correctAnswer === option.key;
                    return (
                      <div
                        key={option.key}
                        className={`flex items-center gap-3 ${
                          isCorrect ? 'bg-green-50' : ''
                        } rounded-lg p-2 -mx-2`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleCorrectAnswer(qIdx, option.key)}
                          className={`w-7 h-7 flex items-center justify-center rounded-full border-2 text-xs font-bold transition-all ${
                            isCorrect
                              ? 'bg-green-500 border-green-500 text-white'
                              : 'border-gray-300 text-gray-500 hover:border-primary-400'
                          }`}
                        >
                          {isCorrect && <Check className="w-4 h-4" />}
                          {!isCorrect && option.key}
                        </button>
                        <input
                          type="text"
                          placeholder={`选项 ${option.key}`}
                          value={option.content}
                          onChange={(e) => updateOption(qIdx, oIdx, e.target.value)}
                          className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:border-primary-500 focus:ring-primary-200"
                        />
                        {question.options.length > 2 && (
                          <button
                            type="button"
                            onClick={() => removeOption(qIdx, oIdx)}
                            className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                          >
                            <MinusCircle className="w-5 h-5" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => addOption(qIdx)}
                    className="mt-2 text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1 hover:underline"
                  >
                    <PlusCircle className="w-4 h-4" />
                    添加选项
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
        <div className="flex items-center justify-end gap-2 pt-2 text-sm text-gray-500 text-right">
          <span>
            题目数量: <strong className="text-gray-900">{questions.length}</strong> 题
          </span>
          <span className="text-gray-300">|</span>
          <span>
            总分: <strong className="text-gray-900">{questions.reduce((s, q) => s + (q.score || 0), 0)}</strong> 分
          </span>
        </div>
      </CardContent>
    </Card>
  );

  const renderStep4 = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="w-5 h-5 text-primary-500" />
          分配设置
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            适用部门 <span className="text-red-500">*</span>
            <span className="ml-2 text-xs text-gray-400 font-normal">（多选）</span>
          </label>
          <Select
            options={departments.map((d) => ({ value: d.id, label: d.name }))}
            value={departmentIds}
            onChange={(v) => setDepartmentIds(v as string[])}
            placeholder="请选择适用部门"
            searchable
            multiple
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            适用角色
            <span className="ml-2 text-xs text-gray-400 font-normal">（多选，不选则所有角色可见）</span>
          </label>
          <Select
            options={roleOptions}
            value={roleIds}
            onChange={(v) => setRoleIds(v as UserRole[])}
            placeholder="选择角色（可选）"
            searchable
            multiple
          />
        </div>

        <div>
          <Input
            label="学习截止日期"
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            leftIcon={<Calendar className="w-4 h-4" />}
            className="max-w-xs"
          />
        </div>

        <div className="p-5 bg-primary-50 border border-primary-100 rounded-xl space-y-3">
          <h4 className="font-medium text-primary-900 flex items-center gap-2">
          <Info className="w-4 h-4" />
          信息预览
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <div className="flex gap-2">
            <span className="text-gray-500 shrink-0">课程名称：</span>
            <span className="text-gray-900 font-medium">{title || '(未填写)'}</span>
          </div>
          <div className="flex gap-2">
            <span className="text-gray-500 shrink-0">课程类型：</span>
            <span className="text-gray-900 font-medium">
              {typeOptions.find((o) => o.value === type)?.label}
            </span>
          </div>
          <div className="flex gap-2">
            <span className="text-gray-500 shrink-0">章节数量：</span>
            <span className="text-gray-900 font-medium">{chapters.length} 章</span>
          </div>
          <div className="flex gap-2">
            <span className="text-gray-500 shrink-0">测验题目：</span>
            <span className="text-gray-900 font-medium">{questions.length} 题</span>
          </div>
          <div className="flex gap-2">
            <span className="text-gray-500 shrink-0">预计时长：</span>
            <span className="text-gray-900 font-medium">{estimatedDuration} 分钟</span>
          </div>
          <div className="flex gap-2">
            <span className="text-gray-500">分配部门：</span>
            <span className="text-gray-900 font-medium">
              {departmentIds.length > 0
                ? departments
                    .filter((d) => departmentIds.includes(d.id))
                    .map((d) => d.name)
                    .join('、')
                : '(未选择)'}
            </span>
          </div>
        </div>
        </div>

        <div className="pt-2">
          <Button
            size="lg"
            leftIcon={<Save className="w-5 h-5" />}
            onClick={handleSubmit}
            className="w-full md:w-auto"
          >
            {editMode ? '保存修改' : '确认发布课程'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const steps = [
    { title: '基本信息', icon: <Info className="w-4 h-4" /> },
    { title: '课件管理', icon: <BookOpen className="w-4 h-4" /> },
    { title: '测验配置', icon: <FileQuestion className="w-4 h-4" /> },
    { title: '分配设置', icon: <Users className="w-4 h-4" /> },
  ];

  return (
    <PageContainer
      title={editMode ? '编辑课程' : '创建课程'}
      description={editMode ? '修改课程信息和配置' : '创建一门新的培训课程'}
      backTo="/courses"
    >
      <Card className="mb-6">
        <CardContent className="py-6">
          <Stepper currentStep={currentStep}>
            {steps.map((step, idx) => (
              <Step
                key={idx}
                index={idx}
                title={step.title}
                icon={step.icon}
                description={`第${idx + 1}步`}
              />
            ))}
          </Stepper>
        </CardContent>
      </Card>

      <div className="space-y-6">
        {currentStep === 0 && renderStep1()}
        {currentStep === 1 && renderStep2()}
        {currentStep === 2 && renderStep3()}
        {currentStep === 3 && renderStep4()}
      </div>

      <div className="flex items-center justify-between pt-4">
        <Button
          variant="secondary"
          size="lg"
          leftIcon={<ChevronLeft className="w-5 h-5" />}
          onClick={prevStep}
          disabled={currentStep === 0}
        >
          上一步
        </Button>
        {currentStep < 3 && (
          <Button
            variant="primary"
            size="lg"
            rightIcon={<ChevronRight className="w-5 h-5" />}
            onClick={nextStep}
            disabled={!canNext()}
          >
            下一步
          </Button>
        )}
      </div>
    </PageContainer>
  );
}
