import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createWorkRecord } from '../api/workRecordApi';
import '../styles/WorkRecordForm.css';

const WorkRecordForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    workDate: new Date().toISOString().split('T')[0],
    startTime: '15:00',
    endTime: '20:00',
    hourlyWage: 10200,
    memo: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await createWorkRecord(formData);
      alert('근무 기록이 저장되었습니다!');
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || '저장 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const calculateWorkHours = () => {
    const [startHour, startMin] = formData.startTime.split(':').map(Number);
    const [endHour, endMin] = formData.endTime.split(':').map(Number);
    const minutes = (endHour * 60 + endMin) - (startHour * 60 + startMin);
    return (minutes / 60).toFixed(2); 
  };

  const calculateEstimatedWage = () => {
    const [startHour, startMin] = formData.startTime.split(':').map(Number);
    const [endHour, endMin] = formData.endTime.split(':').map(Number);
    const totalMinutes = (endHour * 60 + endMin) - (startHour * 60 + startMin);

    const wagePerMinute = formData.hourlyWage / 60;
    let totalWage = totalMinutes * wagePerMinute;

    // 💰 10원 단위 반올림 처리
    totalWage = Math.round(totalWage / 10) * 10;

    return totalWage.toLocaleString(); 
  };


  return (
    <div className="form-container">
      <h1>근무 기록 작성</h1>
      
      {error && <div className="error-message">{error}</div>}
      
      <form onSubmit={handleSubmit} className="work-record-form">
        <div className="form-group">
          <label>근무 날짜</label>
          <input
            type="date"
            name="workDate"
            value={formData.workDate}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>시작 시간</label>
            <input
              type="time"
              name="startTime"
              value={formData.startTime}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>종료 시간</label>
            <input
              type="time"
              name="endTime"
              value={formData.endTime}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>시급 (원)</label>
          <input
            type="number"
            name="hourlyWage"
            value={formData.hourlyWage}
            onChange={handleChange}
            min="1"
            required
          />
        </div>

        <div className="info-box">
          <div className="info-item">
            <span>근무 시간:</span>
            <strong>{calculateWorkHours()}시간</strong>
          </div>
          <div className="info-item">
            <span>예상 급여:</span>
            <strong>{calculateEstimatedWage()}원</strong>
          </div>
        </div>

        <div className="form-group">
          <label>메모 (선택)</label>
          <textarea
            name="memo"
            value={formData.memo}
            onChange={handleChange}
            rows="4"
            maxLength="500"
            placeholder="특이사항이나 메모를 입력하세요"
          />
        </div>

        <div className="button-group">
          <button 
            type="button" 
            onClick={() => navigate('/')}
            className="btn-cancel"
          >
            취소
          </button>
          <button 
            type="submit" 
            disabled={isLoading}
            className="btn-submit"
          >
            {isLoading ? '저장 중...' : '저장'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default WorkRecordForm;
