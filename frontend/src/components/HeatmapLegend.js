import React from 'react';

const HeatmapLegend = React.memo(({ colors }) => {
  return (
    <div style={styles.container}>
      <div style={styles.gradientBar}>
        {colors.map((item, index) => (
          <div
            key={index}
            style={{
              ...styles.gradientSegment,
              backgroundColor: item.color,
              flex: 1,
            }}
            title={item.label}
          />
        ))}
      </div>
      <div style={styles.labels}>
        {colors.map((item, index) => (
          <span key={index} style={styles.label}>
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
});

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    minWidth: '400px',
  },
  gradientBar: {
    display: 'flex',
    height: '16px',
    borderRadius: '4px',
    overflow: 'hidden',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
  },
  gradientSegment: {
    transition: 'transform 0.2s',
  },
  labels: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '11px',
    color: '#6b7280',
    padding: '0 2px',
  },
  label: {
    whiteSpace: 'nowrap',
  },
};

HeatmapLegend.displayName = 'HeatmapLegend';

export default HeatmapLegend;
