import React from 'react';

const NoteList = ({ notes, onDeleteNote, onEditNote, onPin, onArchive }) => {
  if (notes.length === 0) {
    return <p className="no-notes">No notes yet. Add your first note!</p>;
  }

  return (
    <div className="notes-grid">
      {notes.map((note) => (
        <div key={note.id} className={`note-card ${note.pinned ? 'pinned' : ''} ${note.archived ? 'archived' : ''}`}>
          <div className="note-badges">
            {note.pinned && <span className="badge pin-badge">📌 Pinned</span>}
            {note.archived && <span className="badge archive-badge">📦 Archived</span>}
          </div>
          <h3 className="note-title">{note.title}</h3>
          <p className="note-content">{note.content}</p>
          <div className="note-actions">
            <button 
              onClick={() => onEditNote(note)} 
              className="edit-btn"
            >
              Edit
            </button>
            <button 
              onClick={() => onDeleteNote(note.id)} 
              className="delete-btn"
            >
              Delete
            </button>
            {onPin && (
              <button 
                onClick={() => onPin(note.id)} 
                className="pin-btn"
                title={note.pinned ? "Unpin" : "Pin"}
              >
                {note.pinned ? "📌" : "📍"}
              </button>
            )}
            {onArchive && (
              <button 
                onClick={() => onArchive(note.id)} 
                className="archive-btn"
                title={note.archived ? "Unarchive" : "Archive"}
              >
                {note.archived ? "📦" : "🗳️"}
              </button>
            )}
          </div>
          <small className="note-date">
            {new Date(note.updatedAt || note.createdAt).toLocaleDateString()}
          </small>
        </div>
      ))}
    </div>
  );
};

export default NoteList;

