import { openDB } from 'idb';

const DB_NAME = 'secure-notes-db';
const STORE_NAME = 'notes';

export const initDB = async () => {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, {
          keyPath: 'id',
          autoIncrement: true,
        });
        store.createIndex('createdAt', 'createdAt');
      }
    },
  });
};

export const getAllNotes = async () => {
  const db = await initDB();
  return db.getAll(STORE_NAME);
};

export const addNote = async (note) => {
  const db = await initDB();
  const noteWithTimestamp = {
    ...note,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  return db.add(STORE_NAME, noteWithTimestamp);
};

export const updateNote = async (note) => {
  const db = await initDB();
  const noteWithTimestamp = {
    ...note,
    updatedAt: new Date().toISOString(),
  };
  return db.put(STORE_NAME, noteWithTimestamp);
};

export const deleteNote = async (id) => {
  const db = await initDB();
  return db.delete(STORE_NAME, id);
};

export const getNoteById = async (id) => {
  const db = await initDB();
  return db.get(STORE_NAME, id);
};

// Aliases for compatibility with App.js
export const addNoteToDB = async (note) => addNote(note);
export const deleteNoteFromDB = async (id) => deleteNote(id);

