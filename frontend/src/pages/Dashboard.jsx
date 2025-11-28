// frontend/src/pages/Dashboard.jsx
import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { debounce } from 'lodash'; // You might need to install lodash or write a simple debounce

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  
  // Data State
  const [notes, setNotes] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  
  // Query Params State
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('createdAt:desc');

  // Edit Mode State
  const [editingId, setEditingId] = useState(null);

  const { register, handleSubmit, reset, setValue } = useForm();

  // Load User
  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      navigate('/login');
      return;
    }
    setUser(JSON.parse(userData));
  }, [navigate]);

  // Fetch Notes
  const fetchNotes = useCallback(async () => {
    try {
      const res = await API.get('/notes', {
        params: {
          page,
          limit: 6, // 6 items per page looks good on grid
          q: search,
          sort
        }
      });
      setNotes(res.data.notes || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (error) {
      console.error(error);
      if (error.response?.status === 401) navigate('/login');
    }
  }, [page, search, sort, navigate]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  // Handle Create or Update
  const onSubmit = async (data) => {
    try {
      if (editingId) {
        // Update
        await API.put(`/notes/${editingId}`, data);
        toast.success("Note updated!");
        setEditingId(null);
      } else {
        // Create
        await API.post('/notes', data);
        toast.success("Note added!");
      }
      reset();
      // If adding new, go to page 1 to see it
      if (!editingId) setPage(1); 
      fetchNotes();
    } catch (err) {
      toast.error(editingId ? "Failed to update" : "Failed to add note");
    }
  };

  const onEditClick = (note) => {
    setEditingId(note._id);
    setValue("title", note.title);
    setValue("content", note.content);
    // Scroll to top to see form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onCancelEdit = () => {
    setEditingId(null);
    reset();
  };

  const onDeleteNote = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      await API.delete(`/notes/${id}`);
      toast.success("Deleted");
      fetchNotes();
    } catch (err) {
      toast.error("Failed to delete");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-black text-white font-sans selection:bg-pink-500 selection:text-white pb-20">
      
      {/* Navbar */}
      <nav className="bg-white/5 backdrop-blur-md border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-400 to-indigo-400">
              MyDashboard
            </h1>
            <div className="flex items-center gap-4">
              <span className="hidden sm:block text-indigo-200 text-sm">Hello, <span className="text-white font-medium">{user?.name}</span></span>
              <button 
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-medium bg-white/10 hover:bg-white/20 border border-white/10 rounded-lg transition-all"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Form Section (Create / Edit) */}
        <div className="mb-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white/90">
              {editingId ? 'Edit Note' : 'Create New Note'}
            </h2>
            {editingId && (
              <button onClick={onCancelEdit} className="text-sm text-pink-400 hover:text-pink-300">
                Cancel Edit
              </button>
            )}
          </div>
          
          <form onSubmit={handleSubmit(onSubmit)} className="bg-white/5 backdrop-blur-lg border border-white/10 p-6 rounded-2xl shadow-xl flex flex-col gap-4 relative overflow-hidden">
            {/* Subtle glow effect behind form */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl -z-10 pointer-events-none"></div>

            <input 
              {...register("title", { required: true })}
              placeholder="Note Title"
              className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/10 text-white focus:ring-2 focus:ring-pink-500 focus:outline-none transition-all placeholder-white/30"
            />
            <textarea 
              {...register("content", { required: true })}
              rows={3}
              placeholder="What's on your mind?"
              className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/10 text-white focus:ring-2 focus:ring-pink-500 focus:outline-none transition-all placeholder-white/30 resize-none"
            />
            <div className="flex justify-end">
              <button 
                type="submit"
                className={`px-8 py-3 rounded-xl font-bold shadow-lg transform hover:-translate-y-0.5 transition-all ${
                  editingId 
                    ? 'bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 text-white' 
                    : 'bg-gradient-to-r from-pink-500 to-indigo-500 hover:from-pink-400 hover:to-indigo-400 text-white'
                }`}
              >
                {editingId ? 'Update Note' : 'Add Note'}
              </button>
            </div>
          </form>
        </div>

        {/* Controls: Search & Sort */}
        <div className="flex flex-col md:flex-row gap-4 mb-8 justify-between items-center bg-white/5 p-4 rounded-xl border border-white/10">
          
          {/* Search */}
          <div className="relative w-full md:w-96 group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-indigo-300 group-focus-within:text-pink-400 transition-colors" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search notes..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="block w-full pl-10 pr-3 py-2.5 border border-white/10 rounded-lg leading-5 bg-black/20 text-white placeholder-white/40 focus:outline-none focus:bg-black/40 focus:ring-1 focus:ring-pink-500 sm:text-sm transition-all"
            />
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <label className="text-sm text-indigo-200 whitespace-nowrap">Sort by:</label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="block w-full md:w-48 pl-3 pr-10 py-2.5 text-base border border-white/10 bg-black/20 text-white focus:outline-none focus:ring-1 focus:ring-pink-500 sm:text-sm rounded-lg"
            >
              <option value="createdAt:desc">Newest First</option>
              <option value="createdAt:asc">Oldest First</option>
              <option value="relevance:desc">Relevance (Search)</option>
            </select>
          </div>
        </div>

        {/* Notes Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {notes.length === 0 && (
            <div className="col-span-full py-20 text-center">
              <p className="text-xl text-white/40 font-light">No notes found.</p>
              {search && <button onClick={() => setSearch('')} className="mt-2 text-pink-400 hover:underline text-sm">Clear search</button>}
            </div>
          )}
          
          {notes.map((note) => (
            <div key={note._id} className="group bg-white/5 backdrop-blur-md border border-white/10 p-6 rounded-2xl hover:bg-white/10 transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/10 flex flex-col relative">
              
              {/* Actions */}
              <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => onEditClick(note)}
                  className="p-1.5 rounded-md bg-white/10 hover:bg-indigo-500 text-white/70 hover:text-white transition-colors"
                  title="Edit"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </button>
                <button 
                  onClick={() => onDeleteNote(note._id)}
                  className="p-1.5 rounded-md bg-white/10 hover:bg-red-500 text-white/70 hover:text-white transition-colors"
                  title="Delete"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>

              <h3 className="text-xl font-bold text-white mb-2 pr-16 truncate">{note.title}</h3>
              <p className="text-indigo-100/80 leading-relaxed flex-grow text-sm whitespace-pre-wrap line-clamp-4">
                {note.content}
              </p>
              
              <div className="mt-4 pt-4 border-t border-white/5 flex justify-between items-center text-xs text-white/30">
                <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                {note.createdAt !== note.updatedAt && <span className="italic">Edited</span>}
              </div>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-12 flex justify-center items-center gap-4">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 rounded-lg bg-white/10 border border-white/10 text-sm font-medium hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              Previous
            </button>
            <span className="text-indigo-200 text-sm">
              Page <span className="text-white font-bold">{page}</span> of {totalPages}
            </span>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 rounded-lg bg-white/10 border border-white/10 text-sm font-medium hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              Next
            </button>
          </div>
        )}

      </main>
    </div>
  );
}