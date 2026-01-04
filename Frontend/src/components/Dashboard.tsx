import React from 'react';

type Props = { transactions: any[] };

function Totals({ transactions }: Props) {
  const total = transactions.reduce((s, t) => s + (Number(t.amount) || 0), 0);
  const count = transactions.length;
  return (
    <div style={{ marginBottom: 12 }}>
      <strong>Total:</strong> {total.toFixed(2)} • <strong>Count:</strong> {count}
    </div>
  );
}

function MiniBarChart({ transactions }: Props) {
  const data = transactions.slice(0, 10).map(t => Number(t.amount) || 0).reverse();
  const max = Math.max(...data, 1);
  return (
    <svg width="100%" height={60} viewBox={`0 0 ${data.length * 10} 60`} preserveAspectRatio="none">
      {data.map((v, i) => (
        <rect key={i} x={i * 10} y={60 - (v / max) * 50} width={8} height={(v / max) * 50} fill="#4f46e5" />
      ))}
    </svg>
  );
}

export default function Dashboard({ transactions }: Props) {
  return (
    <div style={{ marginTop: 18 }}>
      <h3>Summary</h3>
      <Totals transactions={transactions} />
      <MiniBarChart transactions={transactions} />
    </div>
  );
}
