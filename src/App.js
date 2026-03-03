import React, { useState, useEffect } from 'react';
import NoteForm from './components/NoteForm';
import NoteList from './components/NoteList';
import SearchBar from './components/SearchBar';
import { getAllNotes, addNote, updateNote, deleteNote } from './utils/db';
import { encryptData, decryptData, isEncrypted } from './utils/encryption';
import './App.css';

function App() {
  const [notes, setNotes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingNote, setEditingNote] = useState(null);
  const [password, setPassword] = useState('');
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Check if password exists in localStorage
    const storedPassword = localStorage.getItem('notesPassword');
    if (!storedPassword) {
      setIsFirstTime(true);
    } else {
      setPassword(storedPassword);
    }
    
    // Check dark mode preference
    const storedDarkMode = localStorage.getItem('darkMode');
    if (storedDarkMode === 'true') {
      setDarkMode(true);
      document.body.classList.add('dark-mode');
    }
  }, []);

  useEffect(() => {
    if (isUnlocked && password) {
      loadNotes();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isUnlocked, password]);

  const loadNotes = async () => {
    const storedNotes = await getAllNotes();
    // Decrypt notes if encrypted
    const decryptedNotes = storedNotes.map(note => {
      try {
        // Check if title/content is encrypted (contains ':' separator from salt)
        if (note.title && isEncrypted(note.title)) {
          return {
            ...note,
            title: decryptData(note.title, password),
            content: decryptData(note.content, password)
          };
        }
        return note;
      } catch (error) {
        console.error('Error decrypting note:', error);
        return note;
      }
    });
    setNotes(decryptedNotes);
  };

  const handleAddNote = async (noteData) => {
    const newNote = {
      ...noteData,
    };

    // Encrypt before saving using user password
    newNote.title = encryptData(noteData.title, password);
    newNote.content = encryptData(noteData.content, password);

    await addNote(newNote);
    loadNotes();
  };

  const handleUpdateNote = async (noteData) => {
    const updatedNote = {
      ...noteData,
    };

    // Encrypt before updating using user password
    updatedNote.title = encryptData(noteData.title, password);
    updatedNote.content = encryptData(noteData.content, password);

    await updateNote(updatedNote);
    setEditingNote(null);
    loadNotes();
  };

  const handleDeleteNote = async (id) => {
    await deleteNote(id);
    loadNotes();
  };

  const handleEditNote = (note) => {
    setEditingNote(note);
  };

  const handleTogglePin = async (id) => {
    const note = notes.find(n => n.id === id);
    const updatedNote = {
      ...note,
      pinned: !note.pinned,
    };
    // Encrypt before updating
    updatedNote.title = encryptData(note.title, password);
    updatedNote.content = encryptData(note.content, password);
    await updateNote(updatedNote);
    loadNotes();
  };

  const handleToggleArchive = async (id) => {
    const note = notes.find(n => n.id === id);
    const updatedNote = {
      ...note,
      archived: !note.archived,
    };
    // Encrypt before updating
    updatedNote.title = encryptData(note.title, password);
    updatedNote.content = encryptData(note.content, password);
    await updateNote(updatedNote);
    loadNotes();
  };

  const filteredNotes = notes
    .filter(note =>
      note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.content.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      // Pinned notes first
      if (a.pinned !== b.pinned) return b.pinned ? 1 : -1;
      // Then by updated date
      return new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt);
    });

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (isFirstTime) {
      // First time: save password to localStorage
      if (password.length < 4) {
        setError('Password must be at least 4 characters');
        return;
      }
      localStorage.setItem('notesPassword', password);
      setIsFirstTime(false);
      setIsUnlocked(true);
      setError('');
    } else {
      // Verify password
      const storedPassword = localStorage.getItem('notesPassword');
      if (storedPassword === password) {
        setIsUnlocked(true);
        setError('');
      } else {
        setError('Incorrect password');
      }
    }
  };

  const handleLock = () => {
    setIsUnlocked(false);
    setNotes([]);
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', !darkMode);
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(notes, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `secure-notes-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImport = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const importedNotes = JSON.parse(e.target.result);
        if (!Array.isArray(importedNotes)) {
          setError('Invalid file format');
          return;
        }
        
        // Re-encrypt imported notes with current password
        for (const note of importedNotes) {
          const encryptedNote = {
            ...note,
            title: encryptData(note.title, password),
            content: encryptData(note.content, password),
          };
          await addNote(encryptedNote);
        }
        loadNotes();
        setError('');
        alert('Notes imported successfully!');
      } catch (err) {
        setError('Failed to import notes. Invalid file format.');
      }
    };
    reader.readAsText(file);
    event.target.value = ''; // Reset file input
  };

  // Show password modal if not unlocked
  if (!isUnlocked) {
    return (
      <div className="app password-screen">
        <div className="password-modal">
          <div className="lock-icon">🔐</div>
          <h2>{isFirstTime ? 'Set Up Your Password' : 'Unlock Your Notes'}</h2>
          <p className="password-hint">
            {isFirstTime 
              ? 'Create a password to encrypt your notes. Don\'t forget it!' 
              : 'Enter your password to access your notes.'}
          </p>
          <form onSubmit={handlePasswordSubmit}>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="password-input"
              autoFocus
            />
            {error && <p className="error-message">{error}</p>}
            <button type="submit" className="unlock-btn">
              {isFirstTime ? 'Create Password' : 'Unlock'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🔐 Secure Notes</h1>
        <div className="header-actions">
          <button 
            onClick={toggleDarkMode} 
            className="theme-toggle"
            title={darkMode ? "Light Mode" : "Dark Mode"}
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
          <button onClick={handleExport} className="export-btn" title="Export Notes">
            📤
          </button>
          <label className="import-btn" title="Import Notes">
            📥
            <input 
              type="file" 
              accept=".json" 
              onChange={handleImport} 
              style={{ display: 'none' }}
            />
          </label>
          <button onClick={handleLock} className="lock-btn" title="Lock App">
            🔒
          </button>
        </div>
      </header>

      <main className="app-main">
        <SearchBar searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
        
        {editingNote ? (
          <NoteForm
            onAddNote={handleUpdateNote}
            initialData={editingNote}
            isEditing={true}
            onCancel={() => setEditingNote(null)}
          />
        ) : (
          <NoteForm onAddNote={handleAddNote} />
        )}

        <NoteList
          notes={filteredNotes}
          onDeleteNote={handleDeleteNote}
          onEditNote={handleEditNote}
          onPin={handleTogglePin}
          onArchive={handleToggleArchive}
        />
      </main>
    </div>
  );
}

export default App;

