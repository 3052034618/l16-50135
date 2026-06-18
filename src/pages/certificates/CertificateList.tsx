import { useMemo, useState } from 'react';
import { Search, Award, Clock, AlertTriangle, FileCheck, Filter } from 'lucide-react';
import { useCertificateStore } from '@/stores/certificateStore';
import { useAuthStore } from '@/stores/authStore';
import type { Certificate } from '@/types';
import { cn } from '@/lib/utils';
import PageContainer from '@/components/layout/PageContainer';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Card, { CardContent } from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Empty from '@/components/Empty';
import CertificateCard from '@/components/common/CertificateCard';

type StatusFilter = 'all' | 'valid' | 'expiring' | 'expired';

const getDaysRemaining = (validUntil: string): number => {
  const now = new Date();
  const valid = new Date(validUntil);
  const diff = valid.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

const getCertificateStatus = (cert: Certificate): StatusFilter => {
  const days = getDaysRemaining(cert.validUntil);
  if (cert.isExpired || days <= 0) return 'expired';
  if (days <= 30) return 'expiring';
  return 'valid';
};

const templateOptions = [
  { value: 'all', label: '全部类型' },
  { value: 'standard-compliance', label: '合规培训' },
  { value: 'skill-standard', label: '职业技能' },
  { value: 'soft-skill', label: '软技能' },
  { value: 'onboarding', label: '入职培训' },
  { value: 'leadership', label: '管理能力' },
  { value: 'executive', label: '高管研修' },
  { value: 'legal-compliance', label: '法律合规' },
];

const statusOptions = [
  { value: 'all', label: '全部状态' },
  { value: 'valid', label: '有效' },
  { value: 'expiring', label: '即将过期' },
  { value: 'expired', label: '已过期' },
];

export default function CertificateList() {
  const user = useAuthStore((s) => s.user);
  const certificates = useCertificateStore((s) => s.certificates);
  const checkExpiry = useCertificateStore((s) => s.checkExpiry);

  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [templateFilter, setTemplateFilter] = useState('all');

  const myCertificates = useMemo(() => {
    if (!user) return [];
    if (user.role === 'admin' || user.role === 'manager' || user.role === 'executive') {
      return certificates;
    }
    return certificates.filter((c) => c.userId === user.id);
  }, [certificates, user]);

  const stats = useMemo(() => {
    const { expiring, expired } = checkExpiry(30);
    const total = myCertificates.length;
    const validCount = myCertificates.filter(
      (c) => getCertificateStatus(c) === 'valid'
    ).length;
    const expiringCount = myCertificates.filter(
      (c) => getCertificateStatus(c) === 'expiring'
    ).length;
    const expiredCount = myCertificates.filter(
      (c) => getCertificateStatus(c) === 'expired'
    ).length;
    return { total, validCount, expiringCount, expiredCount };
  }, [myCertificates, checkExpiry]);

  const filteredCertificates = useMemo(() => {
    return myCertificates.filter((cert) => {
      const matchesSearch =
        searchText === '' ||
        cert.courseTitle.toLowerCase().includes(searchText.toLowerCase()) ||
        cert.certificateNo.toLowerCase().includes(searchText.toLowerCase()) ||
        cert.userName.toLowerCase().includes(searchText.toLowerCase());

      const status = getCertificateStatus(cert);
      const matchesStatus = statusFilter === 'all' || status === statusFilter;

      const matchesTemplate =
        templateFilter === 'all' || cert.template === templateFilter;

      return matchesSearch && matchesStatus && matchesTemplate;
    });
  }, [myCertificates, searchText, statusFilter, templateFilter]);

  return (
    <PageContainer
      title="证书中心"
      description="管理和查看所有培训证书，追踪证书有效期"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="flex items-center justify-between py-5">
            <div>
              <p className="text-sm text-gray-500">总证书数</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stats.total}</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
              <Award className="w-6 h-6 text-primary-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between py-5">
            <div>
              <p className="text-sm text-gray-500">有效证书</p>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-2xl font-bold text-gray-900">{stats.validCount}</p>
                <Badge variant="success" size="sm" dot>
                  有效
                </Badge>
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
              <FileCheck className="w-6 h-6 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between py-5">
            <div>
              <p className="text-sm text-gray-500">即将过期</p>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-2xl font-bold text-gray-900">{stats.expiringCount}</p>
                <Badge variant="warning" size="sm" dot>
                  30天内
                </Badge>
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
              <Clock className="w-6 h-6 text-amber-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between py-5">
            <div>
              <p className="text-sm text-gray-500">已过期</p>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-2xl font-bold text-gray-900">{stats.expiredCount}</p>
                <Badge variant="danger" size="sm" dot>
                  过期
                </Badge>
              </div>
            </div>
            <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardContent className="py-4">
          <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center">
            <div className="flex-1 min-w-[200px]">
              <Input
                type="search"
                placeholder="搜索证书名称、编号或持有人..."
                leftIcon={<Search className="w-4 h-4" />}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              <div className="w-full sm:w-48">
                <Select
                  options={statusOptions}
                  value={statusFilter}
                  onChange={(v) => setStatusFilter(v as StatusFilter)}
                  placeholder="有效期状态"
                />
              </div>
              <div className="w-full sm:w-48">
                <Select
                  options={templateOptions}
                  value={templateFilter}
                  onChange={(v) => setTemplateFilter(v as string)}
                  placeholder="证书类型"
                />
              </div>
              <div className="sm:hidden flex items-center gap-2 text-sm text-gray-500">
                <Filter className="w-4 h-4" />
                <span>筛选条件</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {filteredCertificates.length === 0 ? (
        <Empty
          title="暂无证书"
          description={
            searchText || statusFilter !== 'all' || templateFilter !== 'all'
              ? '没有找到匹配的证书，请尝试调整筛选条件'
              : '完成培训课程并通过考核后，证书将自动颁发'
          }
          icon={<Award className="w-16 h-16 text-gray-300" />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 lg:gap-8">
          {filteredCertificates.map((cert) => (
            <div key={cert.id}>
              <CertificateCard certificate={cert} size="md" />
            </div>
          ))}
        </div>
      )}
    </PageContainer>
  );
}
