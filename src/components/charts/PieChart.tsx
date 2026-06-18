import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

interface PieChartProps {
  data: Record<string, any>[];
  nameKey: string;
  dataKey: string;
  title: string;
  className?: string;
}

const COLORS = ['#0F3460', '#2ECC71', '#F39C12', '#E74C3C', '#3498DB', '#9B59B6'];

function CustomTooltip({ active, payload }: any) {
  if (active && payload && payload.length) {
    const item = payload[0];
    return (
      <div className="bg-white rounded-xl shadow-xl border border-gray-100 px-4 py-3">
        <p className="text-sm font-semibold text-gray-800 mb-1">{item.name}</p>
        <p className="text-sm text-gray-600">
          <span className="font-semibold text-gray-800">{item.value}</span> 人
          <span className="text-gray-400 ml-2">({item.percent}%)</span>
        </p>
      </div>
    );
  }
  return null;
}

function CustomLegend({ payload }: any) {
  if (!payload || payload.length === 0) return null;
  const total = payload.reduce((sum: number, item: any) => sum + item.value, 0);
  const passed = payload.find((p: any) => p.dataKey === 'pass' || p.name === '通过');
  const passRate = passed ? Math.round((passed.value / total) * 100) : 0;

  return (
    <div className="mt-2">
      <div className="grid grid-cols-2 gap-3">
        {payload.map((entry: any, index: number) => {
          const itemPercent = total > 0 ? Math.round((entry.value / total) * 100) : 0;
          return (
            <div key={`legend-${index}`} className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: entry.color }}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-600 truncate">{entry.value}</span>
                  <span className="text-xs font-semibold text-gray-800">{itemPercent}%</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {passRate > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-100 text-center">
          <p className="text-xs text-gray-500 mb-1">整体通过率</p>
          <p className="text-2xl font-bold text-primary-600">{passRate}%</p>
        </div>
      )}
    </div>
  );
}

export default function PieChart({
  data,
  nameKey,
  dataKey,
  title,
  className,
}: PieChartProps) {
  const total = data.reduce((sum, item) => sum + (item[dataKey] || 0), 0);

  return (
    <Card className={cn('h-full', className)}>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="h-56 relative">
          <ResponsiveContainer width="100%" height="100%">
            <RechartsPieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={4}
                dataKey={dataKey}
                nameKey={nameKey}
                stroke="#fff"
                strokeWidth={2}
              >
                {data.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend content={<CustomLegend />} />
            </RechartsPieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="text-center">
              <p className="text-xs text-gray-500">总人数</p>
              <p className="text-2xl font-bold text-gray-800">{total}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
