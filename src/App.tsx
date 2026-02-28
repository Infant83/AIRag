import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import NewResearch from './pages/NewResearch';
import ReportViewer from './pages/ReportViewer';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="new" element={<NewResearch />} />
          <Route path="report/:id" element={<ReportViewer />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
