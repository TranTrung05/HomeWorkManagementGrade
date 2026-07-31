/**
 * DonutChart - vẽ vòng tròn phân loại bằng SVG thuần (không cần thư viện ngoài).
 * segments: [{ label, value, color }], value là SỐ LƯỢNG (không phải %) - component tự tính %.
 */
export default function DonutChart({ segments, centerLabel = 'Tổng', size = 180, strokeWidth = 22 }) {
  const total = segments.reduce((sum, s) => sum + s.value, 0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const gapDegrees = 3; // khoảng hở nhỏ giữa các đoạn cho dễ phân biệt

  let cumulativeOffset = 0;

  return (
    <div className="donut-chart-wrapper" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
          {/* Nền vòng tròn xám khi không có dữ liệu */}
          {total === 0 && (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="#E5E7EB"
              strokeWidth={strokeWidth}
            />
          )}
          {segments.map((seg) => {
            if (total === 0 || seg.value === 0) return null;
            const fraction = seg.value / total;
            const gapLength = (gapDegrees / 360) * circumference;
            const dashLength = Math.max(fraction * circumference - gapLength, 0);
            const dashArray = `${dashLength} ${circumference - dashLength}`;
            const dashOffset = -cumulativeOffset;
            cumulativeOffset += fraction * circumference;

            return (
              <circle
                key={seg.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={strokeWidth}
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
              />
            );
          })}
        </g>
      </svg>
      <div className="donut-chart-center">
        <p className="donut-chart-center-label">{centerLabel}</p>
        <p className="donut-chart-center-value">{total}</p>
      </div>
    </div>
  );
}