import React, { useState, useEffect, useMemo, useCallback } from 'react';
import OfficeScene from './components/OfficeScene';
import BookingModal from './components/BookingModal';
import HeatmapLegend from './components/HeatmapLegend';
import { getWorkspaces, createBooking, getHeatmapData, getStatsSummary } from './api';
import { heatmapColors } from './utils/heatmap';

function App() {
  const [workspaces, setWorkspaces] = useState([]);
  const [selectedWorkspace, setSelectedWorkspace] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notification, setNotification] = useState(null);
  const [viewMode, setViewMode] = useState('normal');
  const [heatmapData, setHeatmapData] = useState(null);
  const [statsSummary, setStatsSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadWorkspaces();
  }, []);

  useEffect(() => {
    if (viewMode === 'heatmap') {
      loadHeatmapData();
    } else {
      setHeatmapData(null);
      setStatsSummary(null);
    }
  }, [viewMode]);

  const loadWorkspaces = async () => {
    try {
      const data = await getWorkspaces();
      setWorkspaces(data);
    } catch (error) {
      console.error('Failed to load workspaces:', error);
      showNotification('error', '加载工位数据失败');
    }
  };

  const loadHeatmapData = async () => {
    setIsLoading(true);
    try {
      const [heatmap, summary] = await Promise.all([
        getHeatmapData(7),
        getStatsSummary(7)
      ]);
      setHeatmapData(heatmap);
      setStatsSummary(summary);
    } catch (error) {
      console.error('Failed to load heatmap data:', error);
      showNotification('error', '加载热力图数据失败');
    } finally {
      setIsLoading(false);
    }
  };

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3000);
  };

  const heatmapDataMap = useMemo(() => {
    if (!heatmapData?.data) return {};
    return heatmapData.data.reduce((acc, item) => {
      acc[item.workspaceId] = item;
      return acc;
    }, {});
  }, [heatmapData]);

  const handleWorkspaceClick = useCallback((workspace, heatmapInfo) => {
    setSelectedWorkspace({ ...workspace, heatmapInfo });
    setIsModalOpen(true);
  }, []);

  const handleBook = async (bookingData) => {
    try {
      await createBooking(bookingData);
      setIsModalOpen(false);
      setSelectedWorkspace(null);
      showNotification('success', '预约成功！费用账单已生成。');
      loadWorkspaces();
      if (viewMode === 'heatmap') {
        loadHeatmapData();
      }
    } catch (error) {
      showNotification('error', error.response?.data?.error || '预约失败，请重试。');
    }
  };

  const handleViewModeChange = (mode) => {
    setViewMode(mode);
  };

  const availableCount = workspaces.filter(w => w.status === 'available').length;
  const occupiedCount = workspaces.filter(w => w.status === 'occupied').length;

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div style={styles.headerContent}>
          <h1 style={styles.title}>🏢 工位预约系统</h1>
          
          <div style={styles.modeToggle}>
            <button
              style={{
                ...styles.modeButton,
                ...(viewMode === 'normal' ? styles.modeButtonActive : {}),
              }}
              onClick={() => handleViewModeChange('normal')}
            >
              📍 正常视图
            </button>
            <button
              style={{
                ...styles.modeButton,
                ...(viewMode === 'heatmap' ? styles.modeButtonHeatmapActive : {}),
              }}
              onClick={() => handleViewModeChange('heatmap')}
            >
              🔥 热力图
            </button>
          </div>

          <div style={styles.stats}>
            <div style={styles.statItem}>
              <span style={styles.statLabel}>可预约</span>
              <span style={{ ...styles.statValue, color: '#22c55e' }}>{availableCount}</span>
            </div>
            <div style={styles.statItem}>
              <span style={styles.statLabel}>已占用</span>
              <span style={{ ...styles.statValue, color: '#ef4444' }}>{occupiedCount}</span>
            </div>
            <div style={styles.statItem}>
              <span style={styles.statLabel}>总计</span>
              <span style={styles.statValue}>{workspaces.length}</span>
            </div>
          </div>
        </div>
      </header>

      {viewMode === 'heatmap' && statsSummary && (
        <div style={styles.heatmapStats}>
          <div style={styles.heatmapStatItem}>
            <span style={styles.heatmapStatLabel}>统计周期</span>
            <span style={styles.heatmapStatValue}>{statsSummary.period}</span>
          </div>
          <div style={styles.heatmapStatItem}>
            <span style={styles.heatmapStatLabel}>总预约时长</span>
            <span style={styles.heatmapStatValue}>{statsSummary.totalHours} 小时</span>
          </div>
          <div style={styles.heatmapStatItem}>
            <span style={styles.heatmapStatLabel}>平均利用率</span>
            <span style={{ ...styles.heatmapStatValue, color: '#f59e0b' }}>{statsSummary.avgUtilization}%</span>
          </div>
        </div>
      )}

      <div style={styles.legend}>
        {viewMode === 'normal' ? (
          <>
            <div style={styles.legendItem}>
              <div style={{ ...styles.legendColor, backgroundColor: '#22c55e' }}></div>
              <span>空闲可预约</span>
            </div>
            <div style={styles.legendItem}>
              <div style={{ ...styles.legendColor, backgroundColor: '#ef4444' }}></div>
              <span>已占用</span>
            </div>
            <div style={styles.legendItem}>
              <div style={{ ...styles.legendColor, backgroundColor: '#3b82f6' }}></div>
              <span>会议室</span>
            </div>
            <div style={styles.legendItem}>
              <div style={{ ...styles.legendColor, backgroundColor: '#f59e0b' }}></div>
              <span>维护中</span>
            </div>
          </>
        ) : (
          <HeatmapLegend colors={heatmapColors} />
        )}
      </div>

      <main style={styles.main}>
        {isLoading && (
          <div style={styles.loadingOverlay}>
            <div style={styles.loadingSpinner}></div>
            <span style={styles.loadingText}>加载热力图数据中...</span>
          </div>
        )}
        <OfficeScene
          workspaces={workspaces}
          onWorkspaceClick={handleWorkspaceClick}
          heatmapMode={viewMode === 'heatmap'}
          heatmapDataMap={heatmapDataMap}
        />
      </main>

      <div style={styles.controls}>
        <p style={styles.controlsText}>
          💡 提示：鼠标拖拽旋转视角，滚轮缩放，点击工位进行预约
        </p>
      </div>

      {isModalOpen && (
        <BookingModal
          workspace={selectedWorkspace}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedWorkspace(null);
          }}
          onBook={handleBook}
        />
      )}

      {notification && (
        <div style={{
          ...styles.notification,
          backgroundColor: notification.type === 'success' ? '#10b981' : '#ef4444',
        }}>
          {notification.message}
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    width: '100%',
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#f3f4f6',
  },
  header: {
    backgroundColor: 'white',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
    zIndex: 100,
  },
  headerContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '16px 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '16px',
  },
  title: {
    margin: 0,
    fontSize: '24px',
    fontWeight: '700',
    color: '#1f2937',
  },
  modeToggle: {
    display: 'flex',
    gap: '8px',
    backgroundColor: '#f3f4f6',
    padding: '4px',
    borderRadius: '8px',
  },
  modeButton: {
    padding: '8px 16px',
    border: 'none',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    backgroundColor: 'transparent',
    color: '#6b7280',
    transition: 'all 0.2s',
  },
  modeButtonActive: {
    backgroundColor: 'white',
    color: '#2563eb',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
  },
  modeButtonHeatmapActive: {
    backgroundColor: '#fef3c7',
    color: '#d97706',
    boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1)',
  },
  stats: {
    display: 'flex',
    gap: '24px',
  },
  statItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  statLabel: {
    fontSize: '12px',
    color: '#6b7280',
    marginBottom: '4px',
  },
  statValue: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#1f2937',
  },
  heatmapStats: {
    display: 'flex',
    justifyContent: 'center',
    gap: '48px',
    padding: '12px 24px',
    backgroundColor: '#fef3c7',
    borderBottom: '1px solid #fcd34d',
  },
  heatmapStatItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  heatmapStatLabel: {
    fontSize: '12px',
    color: '#92400e',
    marginBottom: '4px',
  },
  heatmapStatValue: {
    fontSize: '20px',
    fontWeight: '700',
    color: '#78350f',
  },
  legend: {
    display: 'flex',
    justifyContent: 'center',
    gap: '24px',
    padding: '12px',
    backgroundColor: 'white',
    borderBottom: '1px solid #e5e7eb',
    flexWrap: 'wrap',
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    color: '#4b5563',
  },
  legendColor: {
    width: '16px',
    height: '16px',
    borderRadius: '4px',
  },
  main: {
    flex: 1,
    position: 'relative',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    zIndex: 50,
  },
  loadingSpinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #e5e7eb',
    borderTopColor: '#f59e0b',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  loadingText: {
    marginTop: '16px',
    fontSize: '14px',
    color: '#6b7280',
  },
  controls: {
    position: 'absolute',
    bottom: '20px',
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: '12px 24px',
    borderRadius: '8px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  },
  controlsText: {
    margin: 0,
    fontSize: '14px',
    color: '#4b5563',
  },
  notification: {
    position: 'fixed',
    top: '100px',
    left: '50%',
    transform: 'translateX(-50%)',
    padding: '16px 32px',
    color: 'white',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '500',
    zIndex: 2000,
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
  },
};

export default App;
