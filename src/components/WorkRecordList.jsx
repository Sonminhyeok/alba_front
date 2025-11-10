import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllWorkRecords, deleteWorkRecord, getMonthlySummary } from '../api/workRecordApi';
import { format } from 'date-fns';
import '../styles/WorkRecordList.css';

const WorkRecordList = () => {
  const navigate = useNavigate();
  const [workRecords, setWorkRecords] = useState([]);
  const [monthlySummary, setMonthlySummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState({
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1
  });

  useEffect(() => {
    fetchWorkRecords();
    fetchMonthlySummary();
  }, [selectedMonth]);

  const fetchWorkRecords = async () => {
    try {
      setIsLoading(true);
      const data = await getAllWorkRecords();
      setWorkRecords(data);
    } catch (error) {
      console.error('근무 기록 조회 실패:', error);
      alert('근무 기록을 불러오는 데 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMonthlySummary = async () => {
    try {
      const summary = await getMonthlySummary(selectedMonth.year, selectedMonth.month);
      setMonthlySummary(summary);
    } catch (error) {
      console.error('월별 통계 조회 실패:', error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('정말 삭제하시겠습니까?')) return;

    try {
      await deleteWorkRecord(id);
      alert('삭제되었습니다.');
      fetchWorkRecords();
      fetchMonthlySummary();
    } catch (error) {
      console.error('삭제 실패:', error);
      alert('삭제 중 오류가 발생했습니다.');
    }
  };

  const handleMonthChange = (delta) => {
    setSelectedMonth(prev => {
      let newMonth = prev.month + delta;
      let newYear = prev.year;

      if (newMonth > 12) {
        newMonth = 1;
        newYear += 1;
      } else if (newMonth < 1) {
        newMonth = 12;
        newYear -= 1;
      }

      return { year: newYear, month: newMonth };
    });
  };

  if (isLoading) {
    return <div className="loading">로딩 중...</div>;
  }

  return (
    <div className="list-container">
      <div className="header">
        <h1>알바 근무 기록</h1>
        <div className="header-buttons">
          <button onClick={() => navigate('/date-range')} className="btn-date-range">
            📅 기간별 조회
          </button>
          <button onClick={() => navigate('/create')} className="btn-create">
            + 근무 기록 추가
          </button>
        </div>
      </div>

      {/* 월별 통계 */}
      {monthlySummary && (
        <div className="monthly-summary">
          <div className="month-selector">
            <button onClick={() => handleMonthChange(-1)}>&lt;</button>
            <h2>{selectedMonth.year}년 {selectedMonth.month}월</h2>
            <button onClick={() => handleMonthChange(1)}>&gt;</button>
          </div>
          
          <div className="summary-grid">
            <div className="summary-item">
              <span className="label">근무 일수</span>
              <span className="value">{monthlySummary.workDays}일</span>
            </div>
            <div className="summary-item">
              <span className="label">총 근무 시간</span>
              <span className="value">{monthlySummary.totalWorkHours.toFixed(1)}시간</span>
            </div>
            <div className="summary-item">
              <span className="label">평균 시급</span>
              <span className="value">{monthlySummary.averageHourlyWage.toLocaleString()}원</span>
            </div>
            <div className="summary-item highlight">
              <span className="label">총 급여</span>
              <span className="value total">{monthlySummary.totalWage.toLocaleString()}원</span>
            </div>
          </div>
        </div>
      )}

      {/* 근무 기록 목록 */}
      <div className="records-list">
        {workRecords.length === 0 ? (
          <div className="empty-state">
            <p>등록된 근무 기록이 없습니다.</p>
            <button onClick={() => navigate('/create')} className="btn-create">
              첫 근무 기록 추가하기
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

export default WorkRecordList;
