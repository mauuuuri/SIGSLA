import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const mockData = [
  { mes: 'Ene', disponibilidad: 99.8 },
  { mes: 'Feb', disponibilidad: 99.2 },
  { mes: 'Mar', disponibilidad: 99.5 },
  { mes: 'Abr', disponibilidad: 98.9 },
  { mes: 'May', disponibilidad: 99.1 },
  { mes: 'Jun', disponibilidad: 99.6 }
]

export default function AvailabilityChart() {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Disponibilidad Mensual</h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={mockData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mes" />
            <YAxis domain={[98, 100]} />
            <Tooltip 
              formatter={(value) => [`${value}%`, 'Disponibilidad']}
              labelStyle={{ color: '#374151' }}
            />
            <Line 
              type="monotone" 
              dataKey="disponibilidad" 
              stroke="#3B82F6" 
              strokeWidth={2}
              dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}