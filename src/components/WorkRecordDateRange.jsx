import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getWorkRecordsByDateRange, deleteWorkRecord } from '../api/workRecordApi';
import { format } from 'date-fns';
import '../styles/WorkRecordList.css';
import '../styles/WorkRecordDateRange.css';

const WorkRecordDateRange = () => {
  const navigate = useNavigate();
  const [workRecords, setWorkRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  });
  const [summary, setSummary] = useState(null);

  const handleDateChange = (e) => {
    const { name, value } = e.target;
    setDateRange(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSearch = async () => {
    if (!dateRange.startDate || !dateRange.endDate) {
      alert('시작일과 종료일을 모두 선택해주세요.');
      return;
    }

    if (dateRange.startDate > dateRange.endDate) {
      alert('시작일은 종료일보다 이전이어야 합니다.');
      return;
    }

    try {
      setIsLoading(true);
      const data = await getWorkRecordsByDateRange(dateRange.startDate, dateRange.endDate);
      setWorkRecords(data);
      calculateSummary(data);
    } catch (error) {
      console.error('기간 조회 실패:', error);
      alert('근무 기록을 불러오는 데 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const calculateSummary = (records) => {
    if (records.length === 0) {
      setSummary(null);
      return;
    }

    const workDays = records.length;
    const totalWorkHours = records.reduce((sum, record) => sum + record.workHours, 0);
    const totalWage = records.reduce((sum, record) => sum + record.totalWage, 0);
    const averageHourlyWage = Math.floor(
      records.reduce((sum, record) => sum + record.hourlyWage, 0) / records.length
    );

    setSummary({
      workDays,
      totalWorkHours,
      totalWage,
      averageHourlyWage
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('정말 삭제하시겠습니까?')) return;

    try {
      await deleteWorkRecord(id);
      alert('삭제되었습니다.');
      handleSearch(); // 재조회
    } catch (error) {
      console.error('삭제 실패:', error);
      alert('삭제 중 오류가 발생했습니다.');
    }
  };

  const setQuickRange = (type) => {
    const today = new Date();
    let startDate, endDate;

    switch (type) {
      case 'thisWeek':
        const dayOfWeek = today.getDay();
        const monday = new Date(today);
        monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
        startDate = monday.toISOString().split('T')[0];
        endDate = today.toISOString().split('T')[0];
        break;
      case 'lastWeek':
        const lastWeekEnd = new Date(today);
        lastWeekEnd.setDate(today.getDate() - today.getDay());
        const lastWeekStart = new Date(lastWeekEnd);
        lastWeekStart.setDate(lastWeekEnd.getDate() - 6);
        startDate = lastWeekStart.toISOString().split('T')[0];
        endDate = lastWeekEnd.toISOString().split('T')[0];
        break;
      case 'thisMonth':
        startDate = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
        endDate = today.toISOString().split('T')[0];
        break;
      case 'lastMonth':
        const lastMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);
        startDate = lastMonthStart.toISOString().split('T')[0];
        endDate = lastMonthEnd.toISOString().split('T')[0];
        break;
      default:
        return;
    }

    setDateRange({ startDate, endDate });
  };

  return (
    <div className="list-container">
      <div className="header">
        <h1>기간별 근무 기록</h1>
        <button onClick={() => navigate('/')} className="btn-back">
          ← 월별로 보기
        </button>
      </div>

      {/* 날짜 범위 선택 */}
      <div className="date-range-selector">
        <div className="date-inputs">
          <div className="date-input-group">
            <label>시작일</label>
            <input
              type="date"
              name="startDate"
              value={dateRange.startDate}
              onChange={handleDateChange}
            />
          </div>
          <span className="date-separator">~</span>
          <div className="date-input-group">
            <label>종료일</label>
            <input
              type="date"
              name="endDate"
              value={dateRange.endDate}
              onChange={handleDateChange}
            />
          </div>
          <button onClick={handleSearch} className="btn-search" disabled={isLoading}>
            {isLoading ? '조회 중...' : '조회'}
          </button>
        </div>

        {/* 빠른 선택 버튼 */}
        <div className="quick-range-buttons">
          <button onClick={() => setQuickRange('thisWeek')} className="btn-quick">
            이번 주
          </button>
          <button onClick={() => setQuickRange('lastWeek')} className="btn-quick">
            지난 주
          </button>
          <button onClick={() => setQuickRange('thisMonth')} className="btn-quick">
            이번 달
          </button>
          <button onClick={() => setQuickRange('lastMonth')} className="btn-quick">
            지난 달
          </button>
        </div>
      </div>

      {/* 기간 통계 */}
      {summary && (
        <div className="monthly-summary">
          <h2>조회 기간 통계</h2>
          <div className="summary-grid">
            <div className="summary-item">
              <span className="label">근무 일수</span>
              <span className="value">{summary.workDays}일</span>
            </div>
            <div className="summary-item">
              <span className="label">총 근무 시간</span>
              <span className="value">{summary.totalWorkHours.toFixed(1)}시간</span>
            </div>
            <div className="summary-item">
              <span className="label">평균 시급</span>
              <span className="value">{summary.averageHourlyWage.toLocaleString()}원</span>
            </div>
            <div className="summary-item highlight">
              <span className="label">총 급여</span>
              <span className="value total">{summary.totalWage.toLocaleString()}원</span>
            </div>
          </div>
        </div>
      )}

      {/* 근무 기록 목록 */}
      <div className="records-list">
        {!summary && workRecords.length === 0 ? (
          <div className="empty-state">
            <p>날짜를 선택하고 조회 버튼을 눌러주세요.</p>
          </div>
        ) : workRecords.length === 0 ? (
          <div className="empty-state">
            <p>해당 기간에 등록된 근무 기록이 없습니다.</p>
            <button onClick={() => navigate('/create')} className="btn-create">
              근무 기록 추가하기
            </button>
          </div>
        ) : (
          workRecords.map((record) => (
            <div key={record.id} className="record-card">
              <div className="record-header">
                <h3>{format(new Date(record.workDate), 'yyyy년 MM월 dd일')}</h3>
                <div className="record-actions">
                  <button 
                    onClick={() => navigate(`/edit/${record.id}`)}
                    className="btn-edit"
                  >
                    수정
                  </button>
                  <button 
                    onClick={() => handleDelete(record.id)}
                    className="btn-delete"
                  >
                    삭제
                  </button>
                </div>
              </div>
              
              <div className="record-body">
                <div className="record-info">
                  <span className="info-label">근무 시간</span>
                  <span className="info-value">
                    {record.startTime} ~ {record.endTime} ({record.workHours}시간)
                  </span>
                </div>
                <div className="record-info">
                  <span className="info-label">시급</span>
                  <span className="info-value">{record.hourlyWage.toLocaleString()}원</span>
                </div>
                <div className="record-info highlight">
                  <span className="info-label">총 급여</span>
                  <span className="info-value total">{record.totalWage.toLocaleString()}원</span>
                </div>
                {record.memo && (
                  <div className="record-memo">
                    <span className="memo-label">메모:</span>
                    <p>{record.memo}</p>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default WorkRecordDateRange;
