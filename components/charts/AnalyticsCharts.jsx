'use client';

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export function MonthlyTrendsChart({ data = [] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="totalGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#d4af37" stopOpacity={0.45} />
              <stop offset="95%" stopColor="#d4af37" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="strongGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0d9488" stopOpacity={0.45} />
              <stop offset="95%" stopColor="#0d9488" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2d5be" />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#334155' }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#334155' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fdfbf7',
              borderColor: '#e2d5be',
              borderRadius: '10px',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Area
            type="monotone"
            dataKey="total"
            name="Total Analyses"
            stroke="#b8922a"
            fill="url(#totalGrad)"
            strokeWidth={2.2}
          />
          <Area
            type="monotone"
            dataKey="strong"
            name="Strong Matches"
            stroke="#0d9488"
            fill="url(#strongGrad)"
            strokeWidth={2.2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryBarChart({ data = [] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2d5be" />
          <XAxis
            dataKey="category"
            tick={{ fontSize: 11, fill: '#334155' }}
            interval={0}
            angle={-15}
            textAnchor="end"
            height={52}
          />
          <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#334155' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fdfbf7',
              borderColor: '#e2d5be',
              borderRadius: '10px',
              fontSize: '12px',
            }}
          />
          <Bar dataKey="count" name="Analyses" fill="#0f172a" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RegionBarChart({ data = [] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 5, right: 20, left: 25, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2d5be" />
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#334155' }} />
          <YAxis dataKey="state" type="category" width={115} tick={{ fontSize: 11, fill: '#334155' }} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#fdfbf7',
              borderColor: '#e2d5be',
              borderRadius: '10px',
              fontSize: '12px',
            }}
          />
          <Bar dataKey="crafts" name="ODOP Crafts" fill="#c85a3a" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function OutcomePieChart({ data = [] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="46%"
            innerRadius={52}
            outerRadius={84}
            paddingAngle={4}
          >
            {data.map((entry, idx) => (
              <Cell key={idx} fill={entry.color || '#0d9488'} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: '#fdfbf7',
              borderColor: '#e2d5be',
              borderRadius: '10px',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
