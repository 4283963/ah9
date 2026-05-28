import React, { useState } from 'react';

const BookingModal = ({ workspace, onClose, onBook }) => {
  const [userName, setUserName] = useState('');
  const [hours, setHours] = useState(1);

  if (!workspace) return null;

  const totalPrice = hours * workspace.pricePerHour;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!userName.trim()) {
      alert('请输入您的姓名');
      return;
    }

    const now = new Date();
    const endTime = new Date(now.getTime() + hours * 60 * 60 * 1000);

    onBook({
      workspaceId: workspace.id,
      userId: 'user-' + Date.now(),
      userName: userName.trim(),
      startTime: now.toISOString(),
      endTime: endTime.toISOString(),
    });
  };

  const getStatusText = () => {
    switch (workspace.status) {
      case 'occupied':
        return '已占用';
      case 'maintenance':
        return '维护中';
      default:
        return '可预约';
    }
  };

  const getStatusColor = () => {
    switch (workspace.status) {
      case 'occupied':
        return 'text-red-500';
      case 'maintenance':
        return 'text-yellow-500';
      default:
        return 'text-green-500';
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <h2 style={styles.title}>{workspace.name}</h2>
          <button style={styles.closeButton} onClick={onClose}>
            ×
          </button>
        </div>

        <div style={styles.content}>
          <div style={styles.infoRow}>
            <span style={styles.label}>类型：</span>
            <span>{workspace.type === 'desk' ? '工位' : '会议室'}</span>
          </div>
          <div style={styles.infoRow}>
            <span style={styles.label}>状态：</span>
            <span className={getStatusColor()}>{getStatusText()}</span>
          </div>
          <div style={styles.infoRow}>
            <span style={styles.label}>价格：</span>
            <span>¥{workspace.pricePerHour} / 小时</span>
          </div>
          {workspace.capacity && (
            <div style={styles.infoRow}>
              <span style={styles.label}>容纳人数：</span>
              <span>{workspace.capacity} 人</span>
            </div>
          )}

          {workspace.status === 'available' && (
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>您的姓名</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  style={styles.input}
                  placeholder="请输入姓名"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.formLabel}>预约时长（小时）</label>
                <input
                  type="number"
                  min="1"
                  max="24"
                  value={hours}
                  onChange={(e) => setHours(parseInt(e.target.value) || 1)}
                  style={styles.input}
                />
              </div>

              <div style={styles.priceRow}>
                <span>总计：</span>
                <span style={styles.totalPrice}>¥{totalPrice}</span>
              </div>

              <button type="submit" style={styles.bookButton}>
                确认预约
              </button>
            </form>
          )}

          {workspace.status !== 'available' && (
            <div style={styles.unavailable}>
              该空间当前不可预约
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: 'white',
    borderRadius: '12px',
    width: '90%',
    maxWidth: '400px',
    maxHeight: '80vh',
    overflow: 'auto',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px 24px',
    borderBottom: '1px solid #e5e7eb',
  },
  title: {
    margin: 0,
    fontSize: '20px',
    fontWeight: '600',
    color: '#1f2937',
  },
  closeButton: {
    background: 'none',
    border: 'none',
    fontSize: '28px',
    cursor: 'pointer',
    color: '#6b7280',
    padding: 0,
    width: '32px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: '24px',
  },
  infoRow: {
    display: 'flex',
    alignItems: 'center',
    marginBottom: '16px',
    fontSize: '16px',
  },
  label: {
    fontWeight: '500',
    color: '#4b5563',
    minWidth: '80px',
  },
  form: {
    marginTop: '24px',
    paddingTop: '24px',
    borderTop: '1px solid #e5e7eb',
  },
  formGroup: {
    marginBottom: '16px',
  },
  formLabel: {
    display: 'block',
    marginBottom: '8px',
    fontWeight: '500',
    color: '#374151',
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    fontSize: '16px',
    boxSizing: 'border-box',
  },
  priceRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '20px',
    padding: '12px',
    backgroundColor: '#f3f4f6',
    borderRadius: '6px',
  },
  totalPrice: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#10b981',
  },
  bookButton: {
    width: '100%',
    padding: '12px',
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  unavailable: {
    marginTop: '24px',
    padding: '16px',
    backgroundColor: '#fef3c7',
    color: '#92400e',
    borderRadius: '6px',
    textAlign: 'center',
  },
};

export default BookingModal;
