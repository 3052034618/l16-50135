import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ChevronRight, ChevronDown, CheckCircle2, Circle, Video, FileText, File,
  Presentation, Play, Maximize2, Gauge, Download, ChevronLeft, SkipBack,
  SkipForward, ArrowLeft, BookOpen, Clock, Award, AlertTriangle, FileCheck
} from 'lucide-react';
import { useCourseStore } from '@/stores/courseStore';
import { useLearningStore } from '@/stores/learningStore';
import { useAuthStore } from '@/stores/authStore';
import Card, { CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Progress from '@/components/ui/Progress';
import Empty from '@/components/Empty';
import type { Chapter, Material } from '@/types';

function getDaysRemaining(deadline?: string): number {
  if (!deadline) return -1;
  const now = new Date();
  const deadlineDate = new Date(deadline);
  const diff = deadlineDate.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} 分钟`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours} 小时 ${mins} 分钟` : `${hours} 小时`;
}

function getMaterialIcon(type: string) {
  switch (type) {
    case 'video': return <Video className="w-4 h-4" />;
    case 'pdf': return <File className="w-4 h-4" />;
    case 'ppt': return <Presentation className="w-4 h-4" />;
    default: return <FileText className="w-4 h-4" />;
  }
}

function getMaterialTypeLabel(type: string): string {
  switch (type) {
    case 'video': return '视频';
    case 'pdf': return 'PDF';
    case 'ppt': return 'PPT';
    default: return '文档';
  }
}

interface ChapterItemProps {
  chapter: Chapter;
  expanded: boolean;
  onToggle: () => void;
  completedMaterials: string[];
  currentMaterialId: string | null;
  onSelectMaterial: (materialId: string) => void;
}

function ChapterItem({
  chapter, expanded, onToggle, completedMaterials,
  currentMaterialId, onSelectMaterial
}: ChapterItemProps) {
  const totalMaterials = chapter.materials.length;
  const completedCount = chapter.materials.filter(
    m => completedMaterials.includes(m.id)
  ).length;
  const chapterCompleted = totalMaterials > 0 && completedCount === totalMaterials;

  return (
    <div className="border-b border-gray-100 last:border-b-0">
      <button
        onClick={onToggle}
        className="w-full px-4 py-3 flex items-center gap-2 hover:bg-gray-50 transition-colors text-left"
      >
        <div className={`flex items-center justify-center w-5 h-5 rounded-full transition-colors ${
          chapterCompleted ? 'text-green-500' : 'text-gray-400'
        }`}>
          {chapterCompleted ? (
            <CheckCircle2 className="w-5 h-5" />
          ) : expanded ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className={`text-sm font-medium truncate ${
            chapterCompleted ? 'text-green-600' : 'text-gray-800'
          }`}>
            {chapter.title}
          </div>
          <div className="text-xs text-gray-400 mt-0.5">
            {completedCount}/{totalMaterials} 已完成
          </div>
        </div>
        <div className="text-xs text-gray-500 font-medium">
          {Math.round((completedCount / totalMaterials) * 100)}%
        </div>
      </button>

      {expanded && (
        <div className="pb-2">
          {chapter.materials.map((material) => {
            const isCompleted = completedMaterials.includes(material.id);
            const isCurrent = material.id === currentMaterialId;

            return (
              <button
                key={material.id}
                onClick={() => onSelectMaterial(material.id)}
                className={`w-full pl-12 pr-4 py-2.5 flex items-center gap-3 text-left transition-all ${
                  isCurrent
                    ? 'bg-primary-50 border-l-2 border-primary-500'
                    : 'border-l-2 border-transparent hover:bg-gray-50'
                }`}
              >
                <div className={`flex items-center justify-center w-4 h-4 ${
                  isCompleted ? 'text-green-500' : isCurrent ? 'text-primary-500' : 'text-gray-300'
                }`}>
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : isCurrent ? (
                    <Circle className="w-4 h-4 fill-current" />
                  ) : (
                    <Circle className="w-3 h-3" />
                  )}
                </div>
                <div className={`flex-shrink-0 ${
                  isCompleted ? 'text-green-500' : isCurrent ? 'text-primary-600' : 'text-gray-400'
                }`}>
                  {getMaterialIcon(material.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`text-sm truncate ${
                    isCompleted ? 'text-green-700 line-through' :
                    isCurrent ? 'text-primary-700 font-medium' : 'text-gray-700'
                  }`}>
                    {material.title}
                  </div>
                  {material.duration && (
                    <div className="text-xs text-gray-400 mt-0.5">
                      {material.duration} 分钟
                    </div>
                  )}
                </div>
                <Badge
                  variant={isCompleted ? 'success' : isCurrent ? 'primary' : 'default'}
                  size="sm"
                >
                  {getMaterialTypeLabel(material.type)}
                </Badge>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface VideoPlayerProps {
  material: Material;
}

function VideoPlayer({ material }: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(35);
  const [playbackRate, setPlaybackRate] = useState(1);

  const playbackRates = [0.5, 0.75, 1, 1.25, 1.5, 2];

  return (
    <div className="relative bg-gray-900 rounded-2xl overflow-hidden aspect-video">
      <div className="absolute inset-0 bg-gradient-to-br from-primary-900/40 via-gray-900 to-primary-800/30" />

      <div className="absolute inset-0 flex items-center justify-center">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className={`relative z-10 w-24 h-24 rounded-full bg-primary-500 hover:bg-primary-400 flex items-center justify-center transition-all shadow-2xl shadow-primary-500/40 hover:scale-110 ${
            isPlaying ? 'opacity-90' : ''
          }`}
        >
          {isPlaying ? (
            <div className="flex gap-1.5 ml-1">
              <div className="w-3 h-10 bg-white rounded" />
              <div className="w-3 h-10 bg-white rounded" />
            </div>
          ) : (
            <Play className="w-10 h-10 text-white ml-1.5 fill-current" />
          )}
        </button>
      </div>

      <div className="absolute top-4 left-4 z-10">
        <Badge variant="danger" size="sm" dot>
          {material.title}
        </Badge>
      </div>

      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-5 z-10">
        <div className="mb-3">
          <div className="h-1.5 bg-white/20 rounded-full overflow-hidden cursor-pointer">
            <div
              className="h-full bg-primary-500 rounded-full transition-all relative"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-white rounded-full shadow-md" />
            </div>
          </div>
          <div className="flex justify-between mt-1.5 text-xs text-white/80">
            <span>05:15</span>
            <span>15:00</span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4 text-white">
            <button className="hover:text-primary-300 transition-colors">
              <SkipBack className="w-5 h-5" />
            </button>
            <button className="hover:text-primary-300 transition-colors">
              {isPlaying ? (
                <div className="flex gap-0.5">
                  <div className="w-1.5 h-5 bg-current rounded" />
                  <div className="w-1.5 h-5 bg-current rounded" />
                </div>
              ) : (
                <Play className="w-5 h-5 fill-current" />
              )}
            </button>
            <button className="hover:text-primary-300 transition-colors">
              <SkipForward className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 ml-2">
              <Gauge className="w-4 h-4" />
              <select
                value={playbackRate}
                onChange={(e) => setPlaybackRate(Number(e.target.value))}
                className="bg-transparent text-white text-sm border-none outline-none cursor-pointer"
              >
                {playbackRates.map((rate) => (
                  <option key={rate} value={rate} className="bg-gray-800">
                    {rate}x
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button className="text-white hover:text-primary-300 transition-colors">
            <Maximize2 className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

interface DocumentReaderProps {
  material: Material;
}

function DocumentReader({ material }: DocumentReaderProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = 12;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
      <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 bg-gray-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center text-primary-600">
            {getMaterialIcon(material.type)}
          </div>
          <div>
            <div className="text-sm font-semibold text-gray-800">{material.title}</div>
            <div className="text-xs text-gray-500">
              {getMaterialTypeLabel(material.type)} · 共 {totalPages} 页
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" leftIcon={<Download className="w-4 h-4" />}>
            下载
          </Button>
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-2 py-1">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="p-1 text-gray-500 hover:text-primary-600 disabled:opacity-30 rounded transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-medium text-gray-700 min-w-[50px] text-center">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="p-1 text-gray-500 hover:text-primary-600 disabled:opacity-30 rounded transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="p-8 min-h-[400px] bg-gradient-to-b from-gray-50/50 to-white">
        <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-gray-100 p-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-2 text-center">
            {material.title}
          </h2>
          <div className="w-24 h-1 bg-primary-500 mx-auto mb-8 rounded-full" />

          <div className="space-y-4 text-gray-700 leading-relaxed">
            <p className="text-lg">
              欢迎学习本章节内容。本课件旨在帮助您全面掌握相关知识点，
              建议您仔细阅读每一页的内容，确保理解所有关键概念。
            </p>

            <div className="bg-primary-50 border-l-4 border-primary-500 p-5 rounded-r-lg my-6">
              <div className="font-semibold text-primary-800 mb-2 flex items-center gap-2">
                <FileCheck className="w-5 h-5" />
                学习目标
              </div>
              <ul className="space-y-1.5 text-primary-700 text-sm">
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 bg-primary-500 rounded-full flex-shrink-0" />
                  <span>理解核心概念和基本原理</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 bg-primary-500 rounded-full flex-shrink-0" />
                  <span>掌握实际操作方法和流程</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 bg-primary-500 rounded-full flex-shrink-0" />
                  <span>能够独立完成相关任务</span>
                </li>
              </ul>
            </div>

            <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-3">
              第 {currentPage} 章：核心内容概述
            </h3>

            <p>
              在本章节中，我们将深入探讨本主题的核心内容。通过系统的学习，
              您将能够了解背后的逻辑和原理，并将其应用到实际工作场景中。
              知识的积累是一个循序渐进的过程，请保持耐心和专注。
            </p>

            <p className="mt-4">
              成功的学习需要理论与实践相结合。在阅读完本课件后，
              建议您完成课后的练习题，以巩固所学知识。
              如有任何疑问，请随时向您的导师或同事请教。
            </p>

            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                <div className="text-sm font-medium text-gray-500 mb-1">关键术语</div>
                <div className="text-2xl font-bold text-primary-600">24+</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                <div className="text-sm font-medium text-gray-500 mb-1">实践案例</div>
                <div className="text-2xl font-bold text-green-600">12</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CourseLearning() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();

  const user = useAuthStore((s) => s.user);
  const userId = user?.id || 'user-011';

  const course = useCourseStore((s) => s.getCourseById(courseId || ''));
  const getProgress = useLearningStore((s) => s.getProgress);
  const completeMaterial = useLearningStore((s) => s.completeMaterial);

  const progress = course ? getProgress(userId, course.id) : undefined;

  const [expandedChapters, setExpandedChapters] = useState<Set<string>>(new Set());
  const [currentMaterialId, setCurrentMaterialId] = useState<string | null>(null);

  const allMaterials = useMemo(() => {
    if (!course) return [] as { chapter: Chapter; material: Material }[];
    const result: { chapter: Chapter; material: Material }[] = [];
    course.chapters.forEach((ch) => {
      ch.materials.forEach((m) => {
        result.push({ chapter: ch, material: m });
      });
    });
    return result;
  }, [course]);

  useEffect(() => {
    if (!course || currentMaterialId) return;
    if (progress && progress.completedMaterials.length > 0) {
      const lastCompleted = progress.completedMaterials[progress.completedMaterials.length - 1];
      const idx = allMaterials.findIndex((m) => m.material.id === lastCompleted);
      const nextIdx = Math.min(idx + 1, allMaterials.length - 1);
      if (allMaterials[nextIdx]) {
        setCurrentMaterialId(allMaterials[nextIdx].material.id);
        setExpandedChapters((prev) => new Set([...prev, allMaterials[nextIdx].chapter.id]));
      }
    } else if (allMaterials.length > 0) {
      setCurrentMaterialId(allMaterials[0].material.id);
      setExpandedChapters(new Set([allMaterials[0].chapter.id]));
    }
  }, [course, progress, allMaterials, currentMaterialId]);

  const currentIndex = currentMaterialId
    ? allMaterials.findIndex((m) => m.material.id === currentMaterialId)
    : -1;
  const currentMaterial = currentIndex >= 0 ? allMaterials[currentIndex].material : null;
  const currentChapter = currentIndex >= 0 ? allMaterials[currentIndex].chapter : null;

  const totalMaterials = allMaterials.length;
  const completedCount = progress?.completedMaterials.filter((mid) =>
    allMaterials.some((m) => m.material.id === mid)
  ).length || 0;

  const handleCompleteMaterial = () => {
    if (!progress || !currentChapter || !currentMaterial) return;
    completeMaterial(progress.id, currentChapter.id, currentMaterial.id);
  };

  const goToPrev = () => {
    if (currentIndex > 0) {
      const prev = allMaterials[currentIndex - 1];
      setCurrentMaterialId(prev.material.id);
      setExpandedChapters((s) => new Set([...s, prev.chapter.id]));
    }
  };

  const goToNext = () => {
    if (currentIndex < allMaterials.length - 1) {
      const next = allMaterials[currentIndex + 1];
      setCurrentMaterialId(next.material.id);
      setExpandedChapters((s) => new Set([...s, next.chapter.id]));
    }
  };

  const toggleChapter = (chId: string) => {
    setExpandedChapters((prev) => {
      const next = new Set(prev);
      if (next.has(chId)) next.delete(chId);
      else next.add(chId);
      return next;
    });
  };

  const daysRemaining = course?.deadline ? getDaysRemaining(course.deadline) : -1;
  const allMaterialsCompleted = totalMaterials > 0 && completedCount === totalMaterials;

  if (!course || !progress) {
    return <Empty title="课程不存在或您没有学习权限" icon={<BookOpen className="w-12 h-12 text-gray-300" />} />;
  }

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] -mx-6">
      <div className="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-200">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/learning')}>
            <ArrowLeft className="w-4 h-4" />
            <span className="ml-1">返回学习中心</span>
          </Button>
          <div className="h-6 w-px bg-gray-200" />
          <div>
            <h1 className="text-lg font-semibold text-gray-900">{course.title}</h1>
            {currentChapter && currentMaterial && (
              <div className="text-xs text-gray-500 flex items-center gap-1.5 mt-0.5">
                <span>{currentChapter.title}</span>
                <ChevronRight className="w-3 h-3" />
                <span className="text-primary-600 font-medium">{currentMaterial.title}</span>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs text-gray-500">整体进度</div>
            <div className="text-sm font-semibold text-gray-800">
              {completedCount}/{totalMaterials} 课件 · {progress.progressPercent}%
            </div>
          </div>
          <div className="w-32">
            <Progress value={progress.progressPercent} size="sm" showLabel={false} />
          </div>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="w-80 border-r border-gray-200 bg-white flex flex-col">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800 mb-1 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary-500" />
              章节目录
            </h2>
            <p className="text-xs text-gray-500">
              共 {course.chapters.length} 章节 · {totalMaterials} 个课件
            </p>
          </div>
          <div className="flex-1 overflow-y-auto">
            {course.chapters.map((chapter) => (
              <ChapterItem
                key={chapter.id}
                chapter={chapter}
                expanded={expandedChapters.has(chapter.id)}
                onToggle={() => toggleChapter(chapter.id)}
                completedMaterials={progress.completedMaterials}
                currentMaterialId={currentMaterialId}
                onSelectMaterial={(id) => setCurrentMaterialId(id)}
              />
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto bg-gray-50">
          <div className="p-6 max-w-5xl mx-auto">
            {currentMaterial && (
              <>
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {currentMaterial.title}
                    </h2>
                    <div className="flex items-center gap-3 mt-2">
                      <Badge variant="primary" size="sm">
                        {getMaterialTypeLabel(currentMaterial.type)}
                      </Badge>
                      {currentMaterial.duration && (
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          约 {currentMaterial.duration} 分钟
                        </span>
                      )}
                      <span className="text-xs text-gray-400">
                        第 {currentIndex + 1} / {totalMaterials} 个课件
                      </span>
                    </div>
                  </div>
                </div>

                {currentMaterial.type === 'video' ? (
                  <VideoPlayer material={currentMaterial} />
                ) : (
                  <DocumentReader material={currentMaterial} />
                )}

                <div className="mt-6 flex items-center justify-between bg-white rounded-xl border border-gray-200 p-4">
                  <Button
                    variant="ghost"
                    leftIcon={<ChevronLeft className="w-4 h-4" />}
                    onClick={goToPrev}
                    disabled={currentIndex <= 0}
                  >
                    上一节
                  </Button>

                  <Button
                    variant={progress.completedMaterials.includes(currentMaterial.id) ? 'success' : 'primary'}
                    leftIcon={progress.completedMaterials.includes(currentMaterial.id) ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    onClick={handleCompleteMaterial}
                    disabled={progress.completedMaterials.includes(currentMaterial.id)}
                  >
                    {progress.completedMaterials.includes(currentMaterial.id)
                      ? '已完成'
                      : '标记完成当前课件'}
                  </Button>

                  <Button
                    variant="ghost"
                    rightIcon={<ChevronRight className="w-4 h-4" />}
                    onClick={goToNext}
                    disabled={currentIndex >= allMaterials.length - 1}
                  >
                    下一节
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="w-80 border-l border-gray-200 bg-white flex flex-col overflow-y-auto">
          <div className="p-5 space-y-5">
            <Card className="bg-gradient-to-br from-primary-50 to-primary-100/50 border-primary-200">
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Award className="w-4 h-4 text-primary-600" />
                  课程信息
                </h3>
                <div className="space-y-3 text-sm">
                  <div>
                    <div className="text-xs text-gray-500 mb-1">总进度</div>
                    <Progress value={progress.progressPercent} size="sm" showLabel={false} />
                    <div className="text-xs font-medium text-gray-700 mt-1 text-right">
                      {progress.progressPercent}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">章节进度</div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-800">
                        {progress.completedChapters.length}/{course.chapters.length}
                      </span>
                      <span className="text-xs text-gray-500">
                        {Math.round((progress.completedChapters.length / course.chapters.length) * 100)}%
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 mb-1">已学习时长</div>
                    <div className="text-sm font-semibold text-primary-700">
                      {formatMinutes(progress.totalStudyMinutes)}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {daysRemaining >= 0 && (
              <Card className={daysRemaining <= 7 ? 'border-red-200 bg-red-50' : 'border-amber-200 bg-amber-50'}>
                <CardContent className="p-4">
                  <div className={`flex items-center gap-2 font-semibold ${
                    daysRemaining <= 7 ? 'text-red-700' : 'text-amber-700'
                  }`}>
                    <AlertTriangle className="w-4 h-4" />
                    {daysRemaining <= 7 ? '学习截止临近！' : '学习截止提醒'}
                  </div>
                  <div className={`text-2xl font-bold mt-2 ${
                    daysRemaining <= 7 ? 'text-red-600' : 'text-amber-600'
                  }`}>
                    剩余 {daysRemaining} 天
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    截止日期: {new Date(course.deadline!).toLocaleDateString('zh-CN')}
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <FileCheck className="w-4 h-4 text-primary-600" />
                  结业考试
                </h3>
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex justify-between">
                    <span className="text-gray-500">题目数量</span>
                    <span className="font-medium text-gray-800">{course.quiz.questions.length} 题</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">考试时长</span>
                    <span className="font-medium text-gray-800">{course.quiz.durationMinutes} 分钟</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">及格分数</span>
                    <span className="font-medium text-green-600">{course.quiz.passScore} 分</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">补考机会</span>
                    <span className="font-medium text-gray-800">
                      {course.quiz.allowRetake ? `最多 ${course.quiz.maxRetakes} 次` : '仅 1 次'}
                    </span>
                  </div>
                </div>

                {!allMaterialsCompleted ? (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-3">
                    <div className="text-xs text-amber-700 flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <span>
                        请先完成所有课件学习后再参加考试
                        （还剩 {totalMaterials - completedCount} 个课件）
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-3">
                    <div className="text-xs text-green-700 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      所有课件已完成，可以参加考试
                    </div>
                  </div>
                )}

                <Button
                  fullWidth
                  variant={allMaterialsCompleted ? 'primary' : 'secondary'}
                  disabled={!allMaterialsCompleted}
                  onClick={() => navigate(`/learning/${course.id}/exam`)}
                >
                  进入考试
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
