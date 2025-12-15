import React, { useState, useEffect, useRef } from "react";
import axios from "axios";

const AdminAbout = () => {
  const [formData, setFormData] = useState({ title: "", subtitle: "", description: "" });
  const [currentImage, setCurrentImage] = useState("");
  const [file, setFile] = useState(null);
  
  // Ref to clear file input visually after submit
  const fileInputRef = useRef(null);

  const fetchAbout = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/about");
      if (res.data) {
        setFormData({
          title: res.data.title || "",
          subtitle: res.data.subtitle || "",
          description: res.data.description || ""
        });
        setCurrentImage(res.data.image || "");
      }
    } catch (err) { 
      console.error("Error fetching admin data:", err); 
    }
  };

  useEffect(() => { fetchAbout(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append("title", formData.title);
    data.append("subtitle", formData.subtitle);
    data.append("description", formData.description);
    
    // Only append image if user selected a new one
    if (file) {
      data.append("image", file);
    }

    try {
      await axios.post("http://localhost:5000/api/about", data, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      
      alert("✅ About Us Content Updated!");
      
      // Reset file state
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      
      // Refresh to show changes
      fetchAbout();
    } catch (err) { 
      console.error(err);
      alert("Error updating info"); 
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Manage "Who We Are"</h1>
      <div className="bg-white p-6 rounded shadow border max-w-3xl">
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div>
            <label className="block text-sm font-bold mb-1">Title</label>
            <input 
              className="border p-2 rounded w-full" 
              value={formData.title} 
              onChange={e => setFormData({...formData, title: e.target.value})} 
              placeholder="e.g. Trusted Partners" 
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">Subtitle / Badge</label>
            <input 
              className="border p-2 rounded w-full" 
              value={formData.subtitle} 
              onChange={e => setFormData({...formData, subtitle: e.target.value})} 
              placeholder="e.g. Who We Are" 
            />
          </div>
          <div>
            <label className="block text-sm font-bold mb-1">Description</label>
            <textarea 
              className="border p-2 rounded w-full h-40" 
              value={formData.description} 
              onChange={e => setFormData({...formData, description: e.target.value})} 
              placeholder="Main content text..." 
            />
          </div>
          
          <div className="border-t pt-4 mt-2">
            <label className="block text-sm font-bold mb-2">About Image</label>
            
            {/* Image Preview */}
            {currentImage ? (
              <div className="mb-3">
                <p className="text-xs text-gray-500 mb-1">Current Image:</p>
                <img 
                  src={`http://localhost:5000${currentImage}`} 
                  alt="Current" 
                  className="w-48 h-32 object-cover rounded border border-gray-300" 
                />
              </div>
            ) : (
               <p className="text-sm text-gray-400 italic mb-2">No custom image set (using default).</p>
            )}

            <input 
              type="file" 
              ref={fileInputRef}
              onChange={e => setFile(e.target.files ? e.target.files[0] : null)} 
              className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            <p className="text-xs text-gray-400 mt-1">Leave empty to keep the current image.</p>
          </div>

          <button className="bg-blue-600 text-white p-3 rounded font-bold hover:bg-blue-700 mt-2 transition-colors">
            Update Content
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminAbout;