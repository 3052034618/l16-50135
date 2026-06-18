import {
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import Card, { CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

interface BarChartProps {
  data: Record<string, any>[];
  xKey: string;
  barKeys: { key: string; name: string }[];
  title: string;
  className?: string;
}

const GRADIENT_COLORS = [
  { start: '#0F3460', end: '#426FAD' },
  { start: '#1E55A0', end: '#6B8EBD' },
  { start: '#2980B9', end: '#9AB2D1' },
];

function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white rounded-xl shadow-xl border border-gray-100 px-4 py-3">
        <p className="text-sm font-semibold text-gray-800 mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={index} className="flex items-center gap-2 mt-1">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-sm text-gray-600">{entry.name}:</span>
            <span className="text-sm font-semibold text-gray-800">
              {typeof entry.value === 'number' ? `${entry.value}%` : entry.value}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
}

export default function BarChart({
  data,
  xKey,
  barKeys,
  title,
  className,
}: BarChartProps) {
  return (
    <Card className={cn('h-full', className)}>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <RechartsBarChart
              data={data}
              margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
              barSize={32}
            >
              <defs>
                {barKeys.map((_, index) => (
                  <linearGradient
                    key={`gradient-${index}`}
                    id={`barGradient${index}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor={GRADIENT_COLORS[index % GRADIENT_COLORS.length].start}
                    />
                    <stop
                      offset="100%"
                      stopColor={GRADIENT_COLORS[index % GRADIENT_COLORS.length].end}
                    />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
              <XAxis
                dataKey={xKey}
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6B7280', fontSize: 12 }}
                dy={10}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#6B7280', fontSize: 12 }}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: '#F3F4F6' }} />
              <Legend
                iconType="circle"
                wrapperStyle={{ paddingTop: '16px', fontSize: '12px' }}
              />
              {barKeys.map((bar, index) => (
                <Bar
                  key={bar.key}
                  dataKey={bar.key}
                  name={bar.name}
                  radius={[6, 6, 0, 0]}
                  fill={`url(#barGradient${index})`}
                >
                  {data.map((_, i) => (
                    <Cell key={`cell-${i}`} />
                  ))}
                </Bar>
              ))}
            </RechartsBarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
