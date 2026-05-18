import { Routes, Route } from 'react-router-dom';
import Client1 from './Client1';
import Client2 from './Client2';

export default function AppRoutes({  }) {
  return (
    <Routes>
      <Route path="*" element={<Client1 />} />
      <Route path="/client1" element={<Client1 />} />
      <Route path="/client2" element={<Client2 />} />
    </Routes>
  );
}
