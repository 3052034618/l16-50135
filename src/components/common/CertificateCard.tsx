import { useNavigate } from 'react-router-dom';
import { Eye, Download } from 'lucide-react';
import type { Certificate } from '@/types';
import { cn } from '@/lib/utils';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

interface CertificateCardProps {
  certificate: Certificate;
  size?: 'sm' | 'md' | 'lg';
  showActions?: boolean;
  className?: string;
}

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

const getDaysRemaining = (validUntil: string): number => {
  const now = new Date();
  const valid = new Date(validUntil);
  const diff = valid.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

export default function CertificateCard({
  certificate,
  size = 'md',
  showActions = true,
  className,
}: CertificateCardProps) {
  const navigate = useNavigate();
  const title = getCertificateTitle(certificate.template);
  const daysRemaining = getDaysRemaining(certificate.validUntil);

  const getStatusBadge = () => {
    if (certificate.isExpired || daysRemaining <= 0) {
      return <Badge variant="danger" size="sm">已过期</Badge>;
    }
    if (daysRemaining <= 30) {
      return <Badge variant="warning" size="sm">即将过期 ({daysRemaining}天)</Badge>;
    }
    return <Badge variant="success" size="sm">有效</Badge>;
  };

  const sizeClasses = {
    sm: 'aspect-[2/1]',
    md: 'aspect-[1.6/1]',
    lg: 'aspect-[1.414/1]',
  };

  const titleSizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-3xl',
  };

  const nameSizes = {
    sm: 'text-sm',
    md: 'text-lg',
    lg: 'text-2xl',
  };

  const metaSizes = {
    sm: 'text-[10px]',
    md: 'text-xs',
    lg: 'text-sm',
  };

  const handleViewDetail = () => {
    navigate(`/certificates/${certificate.id}`);
  };

  const handleDownload = () => {
    console.log('Download certificate:', certificate.certificateNo);
  };

  return (
    <div
      className={cn(
        'group relative transition-all duration-500',
        sizeClasses[size],
        className
      )}
    >
      <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10 blur-2xl"
        style={{
          background: 'radial-gradient(circle at center, rgba(212, 175, 55, 0.35) 0%, transparent 70%)',
        }}
      />
      <div
        className={cn(
          'relative w-full h-full rounded-2xl p-1 transition-all duration-500',
          'group-hover:-translate-y-2 group-hover:shadow-2xl'
        )}
        style={{
          background: 'linear-gradient(135deg, #D4AF37 0%, #F4D03F 25%, #D4AF37 50%, #B8860B 75%, #D4AF37 100%)',
          boxShadow: '0 4px 20px rgba(212, 175, 55, 0.2), 0 0 0 1px rgba(212, 175, 55, 0.3) inset',
        }}
      >
        <div
          className={cn(
            'relative w-full h-full rounded-xl overflow-hidden',
            'flex flex-col'
          )}
          style={{
            background: 'linear-gradient(180deg, #FFFEF7 0%, #FFF9E6 50%, #FFFDF2 100%)',
          }}
        >
          <div
            className="absolute top-0 left-0 right-0 h-1"
            style={{ background: 'linear-gradient(90deg, transparent, #D4AF37, transparent)' }}
          />
          <div
            className="absolute bottom-0 left-0 right-0 h-1"
            style={{ background: 'linear-gradient(90deg, transparent, #D4AF37, transparent)' }}
          />

          <div
            className="absolute inset-4 rounded-lg pointer-events-none"
            style={{
              border: '1px solid rgba(212, 175, 55, 0.4)',
            }}
          />

          <div className="flex-1 flex flex-col px-6 py-4 sm:px-8 sm:py-5 lg:px-12 lg:py-8 relative">
            <div className="flex items-start justify-between mb-2 sm:mb-3">
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center"
                  style={{
                    background: 'linear-gradient(135deg, #D4AF37, #B8860B)',
                  }}
                >
                  <span className="text-white font-bold text-xs sm:text-sm lg:text-base">荣</span>
                </div>
                <div className="hidden sm:block">
                  <p className={cn('font-semibold text-gray-800', metaSizes[size])}>企业认证中心</p>
                  <p className={cn('text-gray-500', metaSizes[size])}>Enterprise Certification</p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                {getStatusBadge()}
                <p className={cn('text-gray-500 font-mono', metaSizes[size])}>
                  No. {certificate.certificateNo}
                </p>
              </div>
            </div>

            <div className="text-center flex-1 flex flex-col justify-center py-2">
              <h2
                className={cn(
                  'font-bold tracking-wider mb-2 sm:mb-4',
                  titleSizes[size]
                )}
                style={{
                  color: '#8B6914',
                  textShadow: '1px 1px 2px rgba(212, 175, 55, 0.3)',
                }}
              >
                {title}
              </h2>

              <div
                className="w-16 sm:w-24 lg:w-32 h-px mx-auto mb-2 sm:mb-4"
                style={{
                  background: 'linear-gradient(90deg, transparent, #D4AF37, transparent)',
                }}
              />

              <p className={cn('text-gray-500 mb-1 sm:mb-2', metaSizes[size])}>兹证明</p>
              <p
                className={cn(
                  'font-bold text-gray-900 mb-1 sm:mb-2',
                  nameSizes[size]
                )}
                style={{ fontFamily: '"KaiTi", "STKaiti", serif' }}
              >
                {certificate.userName}
              </p>
              <p className={cn('text-gray-500 mb-1', metaSizes[size])}>
                （{certificate.userDepartment}）
              </p>

              <p className={cn('text-gray-600 mt-2 sm:mt-3 leading-relaxed', metaSizes[size])}>
                已完成
                <span className="font-semibold text-gray-900 mx-1 sm:mx-2">《{certificate.courseTitle}》</span>
                全部课程学习
              </p>
              <p className={cn('text-gray-600 mt-1', metaSizes[size])}>
                并通过考核，成绩：<span className="font-semibold text-amber-700">{certificate.score}分</span>
              </p>
            </div>

            <div className={cn(
              'flex items-end justify-between mt-auto pt-2 sm:pt-3',
              'border-t border-amber-100'
            )}>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-1">
                  <div className={cn(
                    'w-10 h-10 sm:w-12 sm:h-12 lg:w-16 lg:h-16 rounded border-2 border-dashed border-gray-300',
                    'flex items-center justify-center bg-white/50'
                  )}>
                    <div className="text-center">
                      <div className="text-[8px] sm:text-[10px] text-gray-400">验证</div>
                      <div className="text-[6px] sm:text-[8px] text-gray-300">二维码</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className={cn(
                'text-right',
                'space-y-0.5 sm:space-y-1'
              )}>
                <p className={cn('text-gray-500', metaSizes[size])}>
                  颁发日期：{certificate.issueDate}
                </p>
                <p className={cn('text-gray-500', metaSizes[size])}>
                  有效期至：{certificate.validUntil}
                </p>
              </div>

              <div className="relative">
                <div
                  className={cn(
                    'rounded-full flex items-center justify-center',
                    size === 'sm' ? 'w-12 h-12 sm:w-14 sm:h-14' : size === 'md' ? 'w-16 h-16 sm:w-20 sm:h-20' : 'w-24 h-24'
                  )}
                  style={{
                    opacity: 0.7,
                    border: '3px solid #C41E3A',
                    background: 'radial-gradient(circle, rgba(196, 30, 58, 0.08) 0%, rgba(196, 30, 58, 0.02) 100%)',
                    transform: 'rotate(-8deg)',
                  }}
                >
                  <div
                    className={cn(
                      'rounded-full flex items-center justify-center text-center',
                      size === 'sm' ? 'w-10 h-10 sm:w-12 sm:h-12' : size === 'md' ? 'w-14 h-14 sm:w-16 sm:h-16' : 'w-20 h-20'
                    )}
                    style={{
                      border: '1px solid rgba(196, 30, 58, 0.4)',
                    }}
                  >
                    <div>
                      <p
                        className={cn(
                          'font-bold',
                          size === 'sm' ? 'text-[8px] sm:text-[10px]' : size === 'md' ? 'text-[10px] sm:text-xs' : 'text-sm',
                        )}
                        style={{ color: '#C41E3A' }}
                      >
                        认证专用
                      </p>
                      <p
                        className={cn(
                          size === 'sm' ? 'text-[6px] sm:text-[8px]' : size === 'md' ? 'text-[8px] sm:text-[10px]' : 'text-xs'
                        )}
                        style={{ color: '#C41E3A' }}
                      >
                        企业印章
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showActions && (
        <div className="mt-4 flex items-center justify-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Eye className="w-4 h-4" />}
            onClick={handleViewDetail}
          >
            查看详情
          </Button>
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Download className="w-4 h-4" />}
            onClick={handleDownload}
          >
            下载
          </Button>
        </div>
      )}
    </div>
  );
}
