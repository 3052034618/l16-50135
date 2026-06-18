import { useParams, useNavigate } from 'react-router-dom';
import {
  Download,
  Share2,
  Printer,
  ArrowLeft,
  Copy,
  CheckCircle2,
  QrCode,
  Award,
  FileCheck,
  Clock,
  Building2,
  User,
  Hash,
  Calendar,
  Target,
} from 'lucide-react';
import { useCertificateStore } from '@/stores/certificateStore';
import { cn } from '@/lib/utils';
import PageContainer from '@/components/layout/PageContainer';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Table, { TableBody, TableCell, TableRow } from '@/components/ui/Table';
import Empty from '@/components/Empty';

const getCertificateTitle = (template: string): string => {
  const map: Record<string, string> = {
    'standard-compliance': '合规培训证书',
    'skill-standard': '职业技能证书',
    'soft-skill': '软技能认证证书',
    'onboarding': '新员工入职培训证书',
    'leadership': '管理能力认证证书',
    'executive': '高管研修证书',
    'legal-compliance': '法律合规证书',
    'standard': '培训结业证书',
  };
  return map[template] || '培训结业证书';
};

const getTemplateLabel = (template: string): string => {
  const map: Record<string, string> = {
    'standard-compliance': '合规培训类',
    'skill-standard': '职业技能类',
    'soft-skill': '软技能类',
    'onboarding': '入职培训类',
    'leadership': '管理能力类',
    'executive': '高管研修类',
    'legal-compliance': '法律合规类',
    'standard': '标准类',
  };
  return map[template] || '标准类';
};

const getDaysRemaining = (validUntil: string): number => {
  const now = new Date();
  const valid = new Date(validUntil);
  const diff = valid.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

interface InfoRowProps {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
}

function InfoRow({ icon, label, value }: InfoRowProps) {
  return (
    <TableRow>
      <TableCell className="w-48">
        <div className="flex items-center gap-2 text-gray-500">
          {icon}
          <span>{label}</span>
        </div>
      </TableCell>
      <TableCell className="font-medium text-gray-900">{value}</TableCell>
    </TableRow>
  );
}

export default function CertificateDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const getCertificateById = useCertificateStore((s) => s.getCertificateById);
  const verifyCertificate = useCertificateStore((s) => s.verifyCertificate);

  const certificate = id ? getCertificateById(id) : undefined;

  if (!certificate) {
    return (
      <PageContainer
        title="证书详情"
        backTo="/certificates"
      >
        <Empty
          title="证书不存在"
          description="该证书可能已被删除或链接无效，请返回证书列表查看其他证书"
        />
      </PageContainer>
    );
  }

  const title = getCertificateTitle(certificate.template);
  const daysRemaining = getDaysRemaining(certificate.validUntil);
  const verifyUrl = certificate.qrCode || `https://verify.company.com/cert?no=${certificate.certificateNo}`;

  const getStatusBadge = () => {
    if (certificate.isExpired || daysRemaining <= 0) {
      return <Badge variant="danger" dot>已过期</Badge>;
    }
    if (daysRemaining <= 30) {
      return <Badge variant="warning" dot>即将过期（{daysRemaining}天）</Badge>;
    }
    return <Badge variant="success" dot>有效期内</Badge>;
  };

  const handleDownload = () => {
    console.log('Download PDF:', certificate.certificateNo);
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/certificates/${certificate.id}`;
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareUrl);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .certificate-print-area,
          .certificate-print-area * {
            visibility: visible;
          }
          .certificate-print-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            margin: 0;
            padding: 0;
          }
          @page {
            size: A4 landscape;
            margin: 10mm;
          }
        }
      `}</style>

      <PageContainer
        title="证书详情"
        description={`证书编号：${certificate.certificateNo}`}
        backTo="/certificates"
        headerExtra={
          <div className="flex items-center gap-3">
            {getStatusBadge()}
          </div>
        }
      >
        <div className="space-y-6">
          <div className="certificate-print-area">
            <div className="bg-gray-100 rounded-2xl p-6 sm:p-8 lg:p-12">
              <div
                className="relative mx-auto aspect-[1.414/1] max-w-5xl w-full"
              >
                <div
                  className="absolute inset-0 rounded-3xl p-2"
                  style={{
                    background: 'linear-gradient(135deg, #D4AF37 0%, #F4D03F 25%, #D4AF37 50%, #B8860B 75%, #D4AF37 100%)',
                    boxShadow: '0 20px 60px rgba(212, 175, 55, 0.35), 0 0 0 1px rgba(212, 175, 55, 0.4) inset',
                  }}
                >
                  <div
                    className="relative w-full h-full rounded-2xl overflow-hidden"
                    style={{
                      background: 'linear-gradient(180deg, #FFFEF7 0%, #FFF9E6 50%, #FFFDF2 100%)',
                    }}
                  >
                    <div
                      className="absolute top-0 left-0 right-0 h-2"
                      style={{ background: 'linear-gradient(90deg, transparent, #D4AF37, transparent)' }}
                    />
                    <div
                      className="absolute bottom-0 left-0 right-0 h-2"
                      style={{ background: 'linear-gradient(90deg, transparent, #D4AF37, transparent)' }}
                    />
                    <div
                      className="absolute left-0 top-0 bottom-0 w-2"
                      style={{ background: 'linear-gradient(180deg, transparent, #D4AF37, transparent)' }}
                    />
                    <div
                      className="absolute right-0 top-0 bottom-0 w-2"
                      style={{ background: 'linear-gradient(180deg, transparent, #D4AF37, transparent)' }}
                    />

                    <div
                      className="absolute inset-8 rounded-xl pointer-events-none"
                      style={{ border: '2px solid rgba(212, 175, 55, 0.5)' }}
                    />
                    <div
                      className="absolute inset-12 rounded-lg pointer-events-none"
                      style={{ border: '1px solid rgba(212, 175, 55, 0.3)' }}
                    />

                    <div className="relative w-full h-full px-16 py-14 flex flex-col">
                      <div className="flex items-start justify-between mb-6">
                        <div className="flex items-center gap-4">
                          <div
                            className="w-16 h-16 rounded-full flex items-center justify-center shadow-lg"
                            style={{ background: 'linear-gradient(135deg, #D4AF37, #B8860B)' }}
                          >
                            <Award className="w-8 h-8 text-white" />
                          </div>
                          <div>
                            <p className="text-lg font-bold text-gray-800">企业认证中心</p>
                            <p className="text-sm text-gray-500">Enterprise Certification Center</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-500 mb-1">证书编号</p>
                          <p className="font-mono text-sm font-semibold text-gray-800 bg-amber-50 px-3 py-1 rounded-lg border border-amber-200">
                            {certificate.certificateNo}
                          </p>
                        </div>
                      </div>

                      <div className="flex-1 flex flex-col items-center justify-center text-center">
                        <h1
                          className="text-4xl lg:text-5xl font-bold tracking-[0.3em] mb-6"
                          style={{
                            color: '#8B6914',
                            textShadow: '2px 2px 4px rgba(212, 175, 55, 0.3)',
                            fontFamily: '"KaiTi", "STKaiti", "SimSun", serif',
                          }}
                        >
                          {title}
                        </h1>

                        <div
                          className="w-48 h-0.5 mb-8"
                          style={{ background: 'linear-gradient(90deg, transparent, #D4AF37, #B8860B, #D4AF37, transparent)' }}
                        />

                        <div className="space-y-3 mb-10">
                          <p className="text-lg text-gray-500">兹 证 明</p>
                          <p
                            className="text-3xl font-bold text-gray-900 mb-2"
                            style={{ fontFamily: '"KaiTi", "STKaiti", serif' }}
                          >
                            {certificate.userName}
                          </p>
                          <p className="text-base text-gray-500">（{certificate.userDepartment}）</p>
                        </div>

                        <div className="max-w-2xl space-y-3 text-lg text-gray-700 leading-relaxed">
                          <p>
                            已完成
                            <span className="font-bold text-gray-900 mx-2 text-xl">
                              《{certificate.courseTitle}》
                            </span>
                            全部课程学习
                          </p>
                          <p>
                            并通过考核，成绩为
                            <span className="font-bold text-amber-700 mx-2 text-2xl">
                              {certificate.score}
                            </span>
                            分
                          </p>
                        </div>
                      </div>

                      <div className="flex items-end justify-between mt-6 pt-6 border-t border-amber-200">
                        <div className="flex items-start gap-6">
                          <div>
                            <div className="w-24 h-24 rounded border-2 border-dashed border-gray-300 bg-white flex items-center justify-center">
                              <div className="text-center">
                                <QrCode className="w-10 h-10 text-gray-400 mx-auto mb-1" />
                                <p className="text-[10px] text-gray-400">扫码验证</p>
                              </div>
                            </div>
                            <p className="text-xs text-gray-400 mt-2 max-w-[96px] text-center truncate">
                              {verifyUrl}
                            </p>
                          </div>

                          <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-2 text-gray-500">
                              <Hash className="w-4 h-4" />
                              <span>证书编号：</span>
                              <span className="font-mono text-gray-800">{certificate.certificateNo}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-500">
                              <Calendar className="w-4 h-4" />
                              <span>颁发日期：</span>
                              <span className="text-gray-800">{certificate.issueDate}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-500">
                              <Clock className="w-4 h-4" />
                              <span>有效期至：</span>
                              <span className="text-gray-800">{certificate.validUntil}</span>
                            </div>
                          </div>
                        </div>

                        <div className="relative">
                          <div
                            className="w-32 h-32 rounded-full flex items-center justify-center"
                            style={{
                              opacity: 0.75,
                              border: '4px solid #C41E3A',
                              background: 'radial-gradient(circle, rgba(196, 30, 58, 0.1) 0%, rgba(196, 30, 58, 0.02) 100%)',
                              transform: 'rotate(-6deg)',
                              boxShadow: '0 4px 12px rgba(196, 30, 58, 0.15)',
                            }}
                          >
                            <div
                              className="w-28 h-28 rounded-full flex items-center justify-center text-center"
                              style={{ border: '1px solid rgba(196, 30, 58, 0.5)' }}
                            >
                              <div>
                                <p
                                  className="text-lg font-bold tracking-wider mb-1"
                                  style={{ color: '#C41E3A' }}
                                >
                                  认证专用
                                </p>
                                <div
                                  className="w-16 h-px mx-auto mb-1"
                                  style={{ background: 'rgba(196, 30, 58, 0.4)' }}
                                />
                                <p
                                  className="text-sm"
                                  style={{ color: '#C41E3A' }}
                                >
                                  企业印章
                                </p>
                                <p
                                  className="text-xs mt-1"
                                  style={{ color: '#C41E3A' }}
                                >
                                  {certificate.issueDate}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 print:hidden">
            <Button
              variant="primary"
              size="lg"
              leftIcon={<Download className="w-5 h-5" />}
              onClick={handleDownload}
            >
              下载 PDF
            </Button>
            <Button
              variant="secondary"
              size="lg"
              leftIcon={<Share2 className="w-5 h-5" />}
              onClick={handleShare}
            >
              分享链接
            </Button>
            <Button
              variant="success"
              size="lg"
              leftIcon={<Printer className="w-5 h-5" />}
              onClick={handlePrint}
            >
              打印证书
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 print:hidden">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileCheck className="w-5 h-5 text-primary-600" />
                    证书信息
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableBody>
                      <InfoRow
                        icon={<Hash className="w-4 h-4" />}
                        label="证书编号"
                        value={
                          <div className="flex items-center gap-2">
                            <span className="font-mono">{certificate.certificateNo}</span>
                            <Button
                              variant="ghost"
                              size="sm"
                              leftIcon={<Copy className="w-3.5 h-3.5" />}
                              onClick={() => navigator.clipboard?.writeText(certificate.certificateNo)}
                            >
                              复制
                            </Button>
                          </div>
                        }
                      />
                      <InfoRow
                        icon={<Award className="w-4 h-4" />}
                        label="证书类型"
                        value={
                          <Badge variant="primary">{getTemplateLabel(certificate.template)}</Badge>
                        }
                      />
                      <InfoRow
                        icon={<Target className="w-4 h-4" />}
                        label="对应课程"
                        value={certificate.courseTitle}
                      />
                      <InfoRow
                        icon={<User className="w-4 h-4" />}
                        label="持有人"
                        value={
                          <span>
                            {certificate.userName}
                            <span className="text-gray-400 ml-2">ID: {certificate.userId}</span>
                          </span>
                        }
                      />
                      <InfoRow
                        icon={<Building2 className="w-4 h-4" />}
                        label="所属部门"
                        value={certificate.userDepartment}
                      />
                      <InfoRow
                        icon={<Calendar className="w-4 h-4" />}
                        label="颁发日期"
                        value={certificate.issueDate}
                      />
                      <InfoRow
                        icon={<Clock className="w-4 h-4" />}
                        label="有效期至"
                        value={
                          <div className="flex items-center gap-2">
                            <span>{certificate.validUntil}</span>
                            {getStatusBadge()}
                          </div>
                        }
                      />
                      <InfoRow
                        icon={<CheckCircle2 className="w-4 h-4" />}
                        label="考核成绩"
                        value={
                          <span>
                            <span className="text-amber-700 font-bold text-xl">{certificate.score}</span>
                            <span className="text-gray-400 ml-1">分</span>
                          </span>
                        }
                      />
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <QrCode className="w-5 h-5 text-primary-600" />
                    证书验证
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col items-center">
                    <div className="w-40 h-40 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 flex items-center justify-center mb-4">
                      <div className="text-center">
                        <QrCode className="w-16 h-16 text-gray-300 mx-auto mb-2" />
                        <p className="text-xs text-gray-400">二维码占位</p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 text-center">
                      扫描二维码或访问以下链接验证证书真伪
                    </p>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                    <p className="text-xs text-gray-500 mb-1">验证链接</p>
                    <div className="flex items-center gap-2">
                      <p className="text-xs text-primary-600 font-mono truncate flex-1 break-all">
                        {verifyUrl}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<Copy className="w-3.5 h-3.5" />}
                        onClick={() => navigator.clipboard?.writeText(verifyUrl)}
                      />
                    </div>
                  </div>

                  <div className="rounded-lg bg-green-50 border border-green-200 p-3">
                    <div className="flex items-start gap-2">
                      <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-green-800">证书真实有效</p>
                        <p className="text-xs text-green-600 mt-0.5">
                          本证书由企业认证中心颁发，所有信息已通过系统校验
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </PageContainer>
    </>
  );
}
