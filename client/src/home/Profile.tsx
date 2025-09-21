import { Link, useNavigate } from 'react-router-dom';
import { useState, useRef } from 'react';
import { Dialog } from 'primereact/dialog';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { motion } from 'framer-motion';
import './Profile.css'; // native css file
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { useQuery } from '@tanstack/react-query';
import { fetchWhiteboards } from '../fetchData';

function Profile() {
  const [join, setJoin] = useState(false);
  const [boardId, setBoardId] = useState('');
  const [createdBoardId, setCreatedBoardId] = useState<string | null>(null);
  const [showCreatedDialog, setShowCreatedDialog] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);

  const { user } = useSelector((state: RootState) => state.auth)
  const navigate = useNavigate();
  const ws = useRef<WebSocket | null>(null);

  const { data, error, isLoading } = useQuery({
    queryKey: ['whiteboards', user?.username],
    queryFn: () => fetchWhiteboards(user?.username || ''),
    enabled: !!user?.username,
  });

  const [username, setUsername] = useState(user?.username);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // create room
  const handleCreate = () => {
    ws.current = new WebSocket('ws://localhost:4000');
    const socket = ws.current;
    ws.current.onopen = () => {
      if (ws.current && ws.current.readyState === WebSocket.OPEN) {
        ws.current.send(JSON.stringify({ type: 'create-room' }));
      }
    };
    ws.current.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'createRoom' && data.roomId) {
          setCreatedBoardId(data.roomId);
          setShowCreatedDialog(true);
        }
      } catch { }
      return () => socket.close();
    };
  };

  const handleJoinCreated = () => {
    if (createdBoardId) {
      setShowCreatedDialog(false);
      navigate(`/whiteboard/${createdBoardId}`);
    }
  };

  const handleJoin = () => {
    if (boardId.trim()) {
      navigate(`/whiteboard/${boardId}`);
    }
  };

  const handlePasswordChange = () => {
    // call backend to update password
    console.log("Changing password:", { oldPassword, newPassword });
    setShowPasswordDialog(false);
  };

  return (
    <div className="profile-container">
      {/* Navbar */}
      <div className="navbar">
        <Button icon="pi pi-user" className="p-button-rounded p-button-secondary sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)} />
        <div>
          <h2 className='font-bold uppercase'>{user?.username}</h2>
        </div>
        <div className='flex gap-5'>
          <Button label="Create Whiteboard" className="p-button-success" onClick={handleCreate} />
          <Button label="Join Whiteboard" className="p-button-warning" onClick={() => setJoin(true)} />
        </div>

      </div>

      <div className='content'>
        {/* Sidebar (profile info) */}
        <motion.div
          transition={{ duration: 0.3 }}
          className={`sidebar ${sidebarOpen ? 'active' : ''}`}
        >
          <span className='cursor-pointer absolute top-5 right-5' onClick={() => setSidebarOpen(false)}>X</span>
          <div className='mt-10'>
            <h2>Profile</h2>
            <div className="profile-info">
              <label>Username</label>
              <InputText value={username} onChange={(e) => setUsername(e.target.value)} className="w-full" />
              <div className='flex flex-col gap-5 py-5 mt-5'>
                <Button label="Change Password" className="p-button-warning mt-3" onClick={() => setShowPasswordDialog(true)} />
                <Button label="Update Profile" className="p-button-success mt-3" />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Main content (Previous whiteboards) */}
        <div className="main-content">
          <h2>Your Previous Whiteboards</h2>
          <div className="boards-grid">
            {isLoading && <p>Loading...</p>}
            {error && <p>Error loading whiteboards</p>}
            {data?.map((board: any) => (
              <div key={board} className="board-card">
                <h4>{board.name || `Whiteboard ${board}`}</h4>
                <Button label="Open" onClick={() => navigate(`/whiteboard/${board}`)} />
              </div>
            ))}
          </div>
        </div>

      </div>
      {/* Join dialog */}
      <Dialog header="Join Whiteboard" visible={join} onHide={() => setJoin(false)} style={{ width: '30vw' }}>
        <div className="flex flex-col gap-3">
          <label htmlFor="boardId">Enter Whiteboard ID</label>
          <InputText id="boardId" value={boardId} onChange={(e) => setBoardId(e.target.value)} placeholder="e.g. abc123" className="w-full" />
          <Button label="Join" icon="pi pi-sign-in" onClick={handleJoin} />
        </div>
      </Dialog>

      {/* Created board dialog */}
      <Dialog header="Whiteboard Created" visible={showCreatedDialog} onHide={() => setShowCreatedDialog(false)} style={{ width: '30vw' }}>
        <div className="flex flex-col gap-3">
          <label>Your Whiteboard ID:</label>
          <InputText value={createdBoardId || ''} readOnly className="w-full" />
          <Button label="Join" icon="pi pi-sign-in" onClick={handleJoinCreated} />
        </div>
      </Dialog>

      {/* Change Password dialog */}
      <Dialog header="Change Password" visible={showPasswordDialog} onHide={() => setShowPasswordDialog(false)} style={{ width: '30vw' }}>
        <div className="flex flex-col gap-3">
          <label>Old Password</label>
          <InputText type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} className="w-full" />
          <label>New Password</label>
          <InputText type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full" />
          <Button label="Change" icon="pi pi-check" onClick={handlePasswordChange} />
        </div>
      </Dialog>
    </div>
  );
}

export default Profile;
