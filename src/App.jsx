import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import WorkRecordList from './components/WorkRecordList';
import WorkRecordForm from './components/WorkRecordForm';
import WorkRecordEdit from './components/WorkRecordEdit';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<WorkRecordList />} />
          <Route path="/create" element={<WorkRecordForm />} />
          <Route path="/edit/:id" element={<WorkRecordEdit />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
