import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import WorkRecordList from './components/WorkRecordList';
import WorkRecordForm from './components/WorkRecordForm';
import WorkRecordEdit from './components/WorkRecordEdit';
import WorkRecordDateRange from './components/WorkRecordDateRange';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<WorkRecordList />} />
          <Route path="/create" element={<WorkRecordForm />} />
          <Route path="/edit/:id" element={<WorkRecordEdit />} />
          <Route path="/date-range" element={<WorkRecordDateRange />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
