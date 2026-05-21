"use client";
import { useState, useEffect } from 'react';

export default function AdminDashboard() {
  const [licenses, setLicenses] = useState([]);
  const [password, setPassword] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [newKeyData, setNewKeyData] = useState({ hwid: '', note: '', durationDays: '30' });

  const fetchLicenses = async () => {
    const res = await fetch('/api/admin/list', {
      headers: { 'Authorization': password }
    });
    if (res.ok) {
      const data = await res.json();
      setLicenses(data);
      setIsLoggedIn(true);
    } else {
      alert('Login Failed');
    }
  };

  const generateKey = async () => {
    const res = await fetch('/api/admin/generate', {
      method: 'POST',
      headers: { 'Authorization': password, 'Content-Type': 'application/json' },
      body: JSON.stringify(newKeyData)
    });
    if (res.ok) {
      fetchLicenses();
      setNewKeyData({ hwid: '', note: '', durationDays: '30' });
    }
  };

  const updateStatus = async (id, status) => {
    await fetch('/api/admin/update-status', {
      method: 'POST',
      headers: { 'Authorization': password, 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status })
    });
    fetchLicenses();
  };

  if (!isLoggedIn) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-4">
        <div className="w-full max-w-md p-8 bg-zinc-900 rounded-2xl border border-zinc-800">
          <h1 className="text-2xl font-bold mb-6 text-center">Spectra Admin Login</h1>
          <input 
            type="password" 
            placeholder="Admin Password" 
            className="w-full p-3 bg-black border border-zinc-800 rounded-lg mb-4"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button 
            onClick={fetchLicenses}
            className="w-full p-3 bg-violet-600 hover:bg-violet-700 rounded-lg font-bold"
          >
            Access Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-zinc-300 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">Master License Manager</h1>
          <button onClick={() => setIsLoggedIn(false)} className="text-sm text-zinc-500 hover:text-white">Logout</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <input placeholder="Note (Customer Name)" className="p-3 bg-zinc-900 border border-zinc-800 rounded-lg" value={newKeyData.note} onChange={e => setNewKeyData({...newKeyData, note: e.target.value})}/>
          <input placeholder="Machine ID (Optional)" className="p-3 bg-zinc-900 border border-zinc-800 rounded-lg" value={newKeyData.hwid} onChange={e => setNewKeyData({...newKeyData, hwid: e.target.value})}/>
          <input type="number" placeholder="Days" className="p-3 bg-zinc-900 border border-zinc-800 rounded-lg" value={newKeyData.durationDays} onChange={e => setNewKeyData({...newKeyData, durationDays: e.target.value})}/>
          <button onClick={generateKey} className="p-3 bg-violet-600 text-white rounded-lg font-bold">Generate Key</button>
        </div>

        <div className="bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-zinc-800 text-zinc-400 text-sm uppercase">
              <tr>
                <th className="p-4">License Key</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Machine ID</th>
                <th className="p-4">Status</th>
                <th className="p-4">Expires</th>
                <th className="p-4">Last Active</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {licenses.map((lic) => (
                <tr key={lic._id} className="border-t border-zinc-800 hover:bg-zinc-800/50">
                  <td className="p-4 font-mono text-violet-400 text-xs">{lic.key}</td>
                  <td className="p-4">{lic.note || '-'}</td>
                  <td className="p-4 text-xs">{lic.hwid || 'Unbound'}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                      lic.status === 'active' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
                    }`}>
                      {lic.status}
                    </span>
                  </td>
                  <td className="p-4 text-xs">{new Date(lic.expiresAt).toLocaleDateString()}</td>
                  <td className="p-4 text-xs">{lic.lastCheckIn ? new Date(lic.lastCheckIn).toLocaleString() : 'Never'}</td>
                  <td className="p-4 flex gap-2">
                    {lic.status === 'active' ? (
                      <button onClick={() => updateStatus(lic._id, 'banned')} className="text-xs text-red-500 hover:underline">Ban</button>
                    ) : (
                      <button onClick={() => updateStatus(lic._id, 'active')} className="text-xs text-green-500 hover:underline">Unban</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
