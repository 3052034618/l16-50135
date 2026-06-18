import { useState } from 'react';
import {
  Settings as SettingsIcon, Building2, Mail, ShieldCheck, Upload,
  Save, Bell, Award, BookOpen, AlertTriangle, ChevronRight,
  Pencil, X, Check, Eye, EyeOff,
} from 'lucide-react';
import PageContainer from '@/components/layout/PageContainer';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import Tabs, { TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import Table, { TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table';
import Modal, { ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { cn } from '@/lib/utils';
import type { UserRole } from '@/types';

interface BasicSettings {
  companyName: string;
  logoUrl: string;
  defaultValidityDays: number;
  defaultPassScore: number;
}

interface TemplateItem {
  id: string;
  type: string;
  icon: React.ReactNode;
  iconColor: string;
  iconBg: string;
  title: string;
  defaultTitle: string;
  defaultContent: string;
  placeholders: string[];
}

interface RolePermission {
  key: string;
  label: string;
  permissions: { key: string; label: string }[];
}

const TEMPLATES: TemplateItem[] = [
  {
    id: 'tpl-001',
    type: 'assignment',
    icon: <BookOpen className="w-5 h-5" />,
    iconColor: 'text-teal-600',
    iconBg: 'bg-teal-100',
    title: '课程分配通知',
    defaultTitle: '新课程已分配',
    defaultContent: '系统已为您分配《{{courseTitle}}》课程{{deadline}}，请前往学习中心开始学习。',
    placeholders: ['{{courseTitle}}', '{{deadline}}', '{{userName}}'],
  },
  {
    id: 'tpl-002',
    type: 'reminder',
    icon: <Bell className="w-5 h-5" />,
    iconColor: 'text-amber-600',
    iconBg: 'bg-amber-100',
    title: '催学提醒通知',
    defaultTitle: '学习进度提醒',
    defaultContent: '您的《{{courseTitle}}》课程进度为{{progress}}%，距离截止日期还有{{days}}天，请合理安排学习时间。',
    placeholders: ['{{courseTitle}}', '{{progress}}', '{{days}}', '{{deadline}}'],
  },
  {
    id: 'tpl-003',
    type: 'certificate',
    icon: <Award className="w-5 h-5" />,
    iconColor: 'text-violet-600',
    iconBg: 'bg-violet-100',
    title: '证书颁发通知',
    defaultTitle: '恭喜获得证书',
    defaultContent: '恭喜您完成《{{courseTitle}}》学习并通过考试，成绩{{score}}分，证书编号：{{certificateId}}，可前往证书中心查看下载。',
    placeholders: ['{{courseTitle}}', '{{score}}', '{{certificateId}}', '{{issueDate}}'],
  },
  {
    id: 'tpl-004',
    type: 'expiry',
    icon: <AlertTriangle className="w-5 h-5" />,
    iconColor: 'text-red-600',
    iconBg: 'bg-red-100',
    title: '证书到期预警',
    defaultTitle: '证书即将到期提醒',
    defaultContent: '您的《{{courseTitle}}》证书将于{{expiryDate}}到期，距离到期还有{{days}}天，请及时参加复训。',
    placeholders: ['{{courseTitle}}', '{{expiryDate}}', '{{days}}', '{{certificateId}}'],
  },
  {
    id: 'tpl-005',
    type: 'system',
    icon: <SettingsIcon className="w-5 h-5" />,
    iconColor: 'text-sky-600',
    iconBg: 'bg-sky-100',
    title: '系统通用通知',
    defaultTitle: '系统通知',
    defaultContent: '{{content}}',
    placeholders: ['{{content}}', '{{date}}'],
  },
];

const ROLE_PERMISSIONS: RolePermission[] = [
  {
    key: 'course',
    label: '课程管理',
    permissions: [
      { key: 'course.view', label: '查看课程' },
      { key: 'course.create', label: '创建课程' },
      { key: 'course.edit', label: '编辑课程' },
      { key: 'course.delete', label: '删除课程' },
      { key: 'course.assign', label: '分配课程' },
    ],
  },
  {
    key: 'learning',
    label: '学习管理',
    permissions: [
      { key: 'learning.view', label: '查看学习进度' },
      { key: 'learning.report', label: '导出学习报告' },
      { key: 'learning.manage', label: '管理学习记录' },
    ],
  },
  {
    key: 'certificate',
    label: '证书管理',
    permissions: [
      { key: 'cert.view', label: '查看证书' },
      { key: 'cert.issue', label: '颁发证书' },
      { key: 'cert.revoke', label: '吊销证书' },
      { key: 'cert.verify', label: '验证证书' },
    ],
  },
  {
    key: 'report',
    label: '统计报表',
    permissions: [
      { key: 'report.view', label: '查看报表' },
      { key: 'report.export', label: '导出报表' },
      { key: 'report.department', label: '部门报表' },
    ],
  },
  {
    key: 'employee',
    label: '员工管理',
    permissions: [
      { key: 'emp.view', label: '查看员工' },
      { key: 'emp.create', label: '添加员工' },
      { key: 'emp.edit', label: '编辑员工' },
      { key: 'emp.delete', label: '删除员工' },
      { key: 'emp.resetpwd', label: '重置密码' },
    ],
  },
  {
    key: 'reminder',
    label: '催学管理',
    permissions: [
      { key: 'rem.view', label: '查看逾期' },
      { key: 'rem.send', label: '发送催学' },
      { key: 'rem.batch', label: '批量催学' },
      { key: 'rem.history', label: '查看历史' },
    ],
  },
  {
    key: 'system',
    label: '系统设置',
    permissions: [
      { key: 'sys.view', label: '查看设置' },
      { key: 'sys.edit', label: '修改设置' },
      { key: 'sys.permission', label: '权限管理' },
    ],
  },
];

const ROLE_DEFAULT_PERMISSIONS: Record<UserRole, string[]> = {
  admin: ROLE_PERMISSIONS.flatMap((g) => g.permissions.map((p) => p.key)),
  manager: [
    'course.view', 'course.create', 'course.edit', 'course.assign',
    'learning.view', 'learning.report', 'learning.manage',
    'cert.view', 'cert.issue', 'cert.verify',
    'report.view', 'report.export', 'report.department',
    'emp.view',
    'rem.view', 'rem.send', 'rem.batch', 'rem.history',
    'sys.view',
  ],
  executive: [
    'course.view',
    'learning.view', 'learning.report',
    'cert.view',
    'report.view', 'report.export', 'report.department',
    'emp.view',
  ],
  employee: [
    'course.view',
    'learning.view',
    'cert.view', 'cert.verify',
  ],
};

const ROLES: { key: UserRole; label: string; color: string }[] = [
  { key: 'admin', label: '系统管理员', color: 'bg-red-500' },
  { key: 'manager', label: '培训经理', color: 'bg-primary-500' },
  { key: 'executive', label: '企业管理层', color: 'bg-amber-500' },
  { key: 'employee', label: '普通员工', color: 'bg-sky-500' },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('basic');
  const [basicSettings, setBasicSettings] = useState<BasicSettings>({
    companyName: '企业培训与认证管理平台',
    logoUrl: '',
    defaultValidityDays: 365,
    defaultPassScore: 60,
  });
  const [editingTemplate, setEditingTemplate] = useState<TemplateItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [rolePermissions, setRolePermissions] = useState<Record<UserRole, string[]>>({
    ...ROLE_DEFAULT_PERMISSIONS,
  });
  const [savedTip, setSavedTip] = useState(false);

  const handleSaveBasic = () => {
    setSavedTip(true);
    setTimeout(() => setSavedTip(false), 2000);
  };

  const handleOpenEditTemplate = (tpl: TemplateItem) => {
    setEditingTemplate(tpl);
    setEditTitle(tpl.defaultTitle);
    setEditContent(tpl.defaultContent);
  };

  const handleSaveTemplate = () => {
    setEditingTemplate(null);
    setSavedTip(true);
    setTimeout(() => setSavedTip(false), 2000);
  };

  const togglePermission = (role: UserRole, permKey: string) => {
    setRolePermissions((prev) => {
      const current = prev[role];
      const next = current.includes(permKey)
        ? current.filter((k) => k !== permKey)
        : [...current, permKey];
      return { ...prev, [role]: next };
    });
  };

  const toggleGroupAll = (role: UserRole, groupKey: string, checked: boolean) => {
    const group = ROLE_PERMISSIONS.find((g) => g.key === groupKey);
    if (!group) return;
    const permKeys = group.permissions.map((p) => p.key);
    setRolePermissions((prev) => {
      const current = prev[role];
      const filtered = current.filter((k) => !permKeys.includes(k));
      const next = checked ? [...filtered, ...permKeys] : filtered;
      return { ...prev, [role]: next };
    });
  };

  const isGroupAllChecked = (role: UserRole, groupKey: string): boolean => {
    const group = ROLE_PERMISSIONS.find((g) => g.key === groupKey);
    if (!group) return false;
    return group.permissions.every((p) => rolePermissions[role].includes(p.key));
  };

  const isGroupSomeChecked = (role: UserRole, groupKey: string): boolean => {
    const group = ROLE_PERMISSIONS.find((g) => g.key === groupKey);
    if (!group) return false;
    const count = group.permissions.filter((p) => rolePermissions[role].includes(p.key)).length;
    return count > 0 && count < group.permissions.length;
  };

  const handleSavePermissions = () => {
    setSavedTip(true);
    setTimeout(() => setSavedTip(false), 2000);
  };

  return (
    <PageContainer
      title="系统设置"
      description="配置平台基础信息、通知模板与角色权限"
      headerExtra={
        savedTip && (
          <Badge variant="success" className="ml-2 animate-fade-in">
            <span className="flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              已保存
            </span>
          </Badge>
        )
      }
    >
      <Tabs defaultValue="basic" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="basic">
            <div className="flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              基础设置
            </div>
          </TabsTrigger>
          <TabsTrigger value="template">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              通知模板
            </div>
          </TabsTrigger>
          <TabsTrigger value="permission">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              权限管理
            </div>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="basic">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <SettingsIcon className="w-5 h-5 text-primary-600" />
                基础配置信息
              </CardTitle>
            </CardHeader>
            <CardContent className="max-w-2xl space-y-6">
              <div>
                <Input
                  label="公司名称"
                  placeholder="请输入公司名称"
                  value={basicSettings.companyName}
                  onChange={(e) => setBasicSettings({ ...basicSettings, companyName: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">公司Logo</label>
                <div className="flex items-start gap-4">
                  <div className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 flex flex-col items-center justify-center text-gray-400 hover:border-primary-400 hover:bg-primary-50/40 transition-colors cursor-pointer group">
                    {basicSettings.logoUrl ? (
                      <img src={basicSettings.logoUrl} alt="logo" className="w-full h-full object-cover rounded-xl" />
                    ) : (
                      <>
                        <Upload className="w-7 h-7 mb-1 group-hover:text-primary-500" />
                        <span className="text-xs group-hover:text-primary-600">点击上传</span>
                      </>
                    )}
                  </div>
                  <div className="flex-1 pt-1">
                    <Button variant="ghost" size="sm" leftIcon={<Upload className="w-4 h-4" />} className="border border-gray-200 mb-2">
                      上传Logo
                    </Button>
                    <p className="text-xs text-gray-500">建议尺寸：200×200px，支持 PNG/JPG，大小不超过 2MB</p>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Input
                    type="number"
                    label="默认培训有效期（天）"
                    placeholder="请输入默认有效期"
                    value={basicSettings.defaultValidityDays}
                    onChange={(e) => setBasicSettings({ ...basicSettings, defaultValidityDays: parseInt(e.target.value) || 0 })}
                    helperText="新分配课程的默认有效期限"
                  />
                </div>
                <div>
                  <Input
                    type="number"
                    label="考试及格分默认值"
                    placeholder="请输入及格分数"
                    value={basicSettings.defaultPassScore}
                    onChange={(e) => setBasicSettings({ ...basicSettings, defaultPassScore: parseInt(e.target.value) || 0 })}
                    helperText="新建课程考试的默认及格分数线"
                  />
                </div>
              </div>
              <div className="pt-4 border-t border-gray-100">
                <Button variant="primary" leftIcon={<Save className="w-4 h-4" />} onClick={handleSaveBasic}>
                  保存设置
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="template">
          <div className="space-y-4">
            {TEMPLATES.map((tpl) => (
              <Card key={tpl.id} hoverable className="overflow-hidden">
                <CardContent className="flex items-start gap-4 p-5">
                  <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center shrink-0', tpl.iconBg, tpl.iconColor)}>
                    {tpl.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div>
                        <h4 className="font-semibold text-gray-900">{tpl.title}</h4>
                        <p className="text-sm text-gray-500 mt-0.5">模板类型：{tpl.type}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<Pencil className="w-4 h-4" />}
                        className="border border-gray-200 shrink-0"
                        onClick={() => handleOpenEditTemplate(tpl)}
                      >
                        编辑
                      </Button>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">通知标题</p>
                        <p className="text-sm font-medium text-gray-900">{tpl.defaultTitle}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">通知内容</p>
                        <p className="text-sm text-gray-700 leading-relaxed">{tpl.defaultContent}</p>
                      </div>
                      <div className="pt-2 flex flex-wrap gap-2">
                        <span className="text-xs text-gray-500 mr-1">占位符：</span>
                        {tpl.placeholders.map((p) => (
                          <code key={p} className="px-2 py-0.5 bg-white border border-gray-200 rounded-md text-xs text-violet-600 font-mono">
                            {p}
                          </code>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex justify-end pt-4">
            <Button variant="primary" leftIcon={<Save className="w-4 h-4" />} onClick={handleSaveBasic}>
              保存全部修改
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="permission">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4 flex-wrap">
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary-600" />
                角色权限矩阵
              </CardTitle>
              <Button variant="primary" size="sm" leftIcon={<Save className="w-4 h-4" />} onClick={handleSavePermissions}>
                保存权限配置
              </Button>
            </CardHeader>
            <CardContent className="px-0 pb-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 text-left text-xs uppercase text-gray-600 font-semibold tracking-wider border-b border-gray-200">
                      <th className="px-5 py-3 min-w-[180px]">权限模块 / 角色</th>
                      {ROLES.map((r) => (
                        <th key={r.key} className="px-4 py-3 min-w-[140px]">
                          <div className="flex items-center gap-2">
                            <span className={cn('w-2 h-2 rounded-full shrink-0', r.color)} />
                            <span>{r.label}</span>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {ROLE_PERMISSIONS.map((group, gIdx) => (
                      <>
                        <tr key={group.key} className={cn('bg-gray-50/60 border-b border-gray-100', gIdx > 0 && 'border-t-2 border-t-gray-200')}>
                          <td className="px-5 py-3">
                            <span className="font-semibold text-gray-800">{group.label}</span>
                          </td>
                          {ROLES.map((r) => (
                            <td key={r.key} className="px-4 py-3">
                              <label className="inline-flex items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  ref={(el) => {
                                    if (el) el.indeterminate = isGroupSomeChecked(r.key, group.key);
                                  }}
                                  checked={isGroupAllChecked(r.key, group.key)}
                                  onChange={(e) => toggleGroupAll(r.key, group.key, e.target.checked)}
                                  className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                                />
                                <span className="text-xs text-gray-500">全选</span>
                              </label>
                            </td>
                          ))}
                        </tr>
                        {group.permissions.map((perm) => (
                          <tr key={perm.key} className="border-b border-gray-100 hover:bg-primary-50/30 transition-colors">
                            <td className="px-5 py-3 pl-10">
                              <span className="text-gray-700 flex items-center gap-2">
                                <ChevronRight className="w-3 h-3 text-gray-400" />
                                {perm.label}
                              </span>
                            </td>
                            {ROLES.map((r) => (
                              <td key={r.key} className="px-4 py-3">
                                <input
                                  type="checkbox"
                                  checked={rolePermissions[r.key].includes(perm.key)}
                                  onChange={() => togglePermission(r.key, perm.key)}
                                  className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Modal open={!!editingTemplate} onClose={() => setEditingTemplate(null)} size="lg">
        <ModalHeader onClose={() => setEditingTemplate(null)}>
          <div className="flex items-center gap-3">
            <div className={cn('w-10 h-10 rounded-full flex items-center justify-center', editingTemplate?.iconBg, editingTemplate?.iconColor)}>
              {editingTemplate?.icon}
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">编辑通知模板</h3>
              <p className="text-sm text-gray-500">{editingTemplate?.title}</p>
            </div>
          </div>
        </ModalHeader>
        <ModalBody>
          <div className="space-y-4">
            <div>
              <Input
                label="通知标题模板"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">通知内容模板</label>
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                rows={6}
                className="w-full px-3 py-2.5 text-sm rounded-lg border border-gray-300 hover:border-primary-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-all resize-none"
                placeholder="请输入通知内容模板..."
              />
            </div>
            <div className="bg-violet-50 border border-violet-200 rounded-xl p-4">
              <p className="text-sm font-medium text-violet-800 mb-2 flex items-center gap-2">
                <Eye className="w-4 h-4" />
                可用占位符（点击复制）
              </p>
              <div className="flex flex-wrap gap-2">
                {editingTemplate?.placeholders.map((p) => (
                  <button
                    key={p}
                    onClick={() => navigator.clipboard?.writeText(p)}
                    className="px-3 py-1.5 bg-white border border-violet-300 rounded-lg text-xs font-mono text-violet-700 hover:bg-violet-100 transition-colors"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-xs font-medium text-gray-500 mb-2">效果预览</p>
              <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
                <p className="text-sm font-semibold text-gray-900 mb-1.5">{editTitle || '标题预览'}</p>
                <p className="text-sm text-gray-600 leading-relaxed">{editContent || '内容预览...'}</p>
              </div>
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setEditingTemplate(null)}>取消</Button>
          <Button variant="primary" onClick={handleSaveTemplate} leftIcon={<Save className="w-4 h-4" />}>
            保存模板
          </Button>
        </ModalFooter>
      </Modal>
    </PageContainer>
  );
}
