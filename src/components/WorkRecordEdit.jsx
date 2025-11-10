import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getWorkRecord, updateWorkRecord } from '../api/workRecordApi';
import '../styles/WorkRecordForm.css';

const WorkRecordEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    workDate: '',
    startTime: '',
    endTime: '',
    hourlyWage: '',
    memo: ''
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchWorkRecord();
  }, [id]);

  const fetchWorkRecord = async () => {
    try {
      const data = await getWorkRecord(id);
      setFormData({
        workDate: data.workDate,
        startTime: data.startTime,
        endTime: data.endTime,
        hourlyWage: data.hourlyWage,
        memo: data.memo || ''
      });
    } catch (error) {
      console.error('근무 기록 조회 실패:', error);
      alert('근무 기록을 불러오는 데 실패했습니다.');
      navigate('/');
    } finally {
      setIsLoading(false);
    }
  };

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
      await updateWorkRecord(id, formData);
      alert('근무 기록이 수정되었습니다!');
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || '수정 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  const calculateWorkHours = () => {
    if (!formData.startTime || !formData.endTime) return 0;
    const [startHour, startMin] = formData.startTime.split(':').map(Number);
    const [endHour, endMin] = formData.endTime.split(':').map(Number);
    const minutes = (endHour * 60 + endMin) - (startHour * 60 + startMin);
    return (minutes / 60).toFixed(1);
  };

  const calculateEstimatedWage = () => {
    const hours = calculateWorkHours();
    return Math.floor(hours * formData.hourlyWage).toLocaleString();
  };

  if (isLoading) {
    return <div className="loading">로딩 중...</div>;
  }

  return (
    <div className="form-container">
      <h1>근무 기록 수정</h1>
      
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
            {isLoading ? '저장 중...' : '수정'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default WorkRecordEdit;
