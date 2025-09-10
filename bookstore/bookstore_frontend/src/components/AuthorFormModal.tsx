import React, { useState, useEffect } from "react";
import axios from "axios";
import { AuthorDTO } from "../dtos/AuthorDTO";

const API_BASE = `${import.meta.env.VITE_API_BASE_URL}/api/authors`;

const AuthorFormModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  author: AuthorDTO | null;
  onSaved: () => void;
}> = ({ isOpen, onClose, author, onSaved }) => {
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");

  useEffect(() => {
    if (author) {
      setName(author.name);
      setBio(author.bio || "");
    } else {
      setName("");
      setBio("");
    }
  }, [author, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    const payload = { name, bio };
    if (author) {
      await axios.put(`${API_BASE}/${author.id}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
    } else {
      await axios.post(API_BASE, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
    }
    onSaved();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded shadow-md w-96">
        <h2 className="text-2xl mb-4 font-bold">{author ? "Edit Author" : "Add Author"}</h2>
        <input type="text" placeholder="Name" value={name} onChange={e => setName(e.target.value)} className="w-full mb-3 p-2 border rounded" required />
        <textarea placeholder="Bio" value={bio} onChange={e => setBio(e.target.value)} className="w-full mb-3 p-2 border rounded" />
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="bg-gray-400 text-white px-4 py-2 rounded">Cancel</button>
          <button type="submit" className="bg-purple-600 text-white px-4 py-2 rounded">{author ? "Save" : "Add"}</button>
        </div>
      </form>
    </div>
  );
};

export default AuthorFormModal;
