import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { saveWorksheet, fetchWorksheets } from '../lib/api';

const SKILL_GROUPS = [
  "Visual Motor Integration",
  "Visual Scan",
  "Visual Tracking",
  "Visual Discrimination",
  "Figure Ground Perception",
  "Form Constancy",
  "Visual Memory",
  "Spatial Relationships"
];

const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });
};

export default function WorksheetForm() {
  const { code } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(code);

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    setName: '',
    skillGroups: [],
    difficulty: [],
    details: '',
    coverImage1: '',
    coverImage2: '',
    answerImage1: '',
    answerImage2: '',
    downloadFile1: '',
    downloadFile2: ''
  });

  useEffect(() => {
    if (isEdit) {
      loadExistingData();
    }
  }, [isEdit]);

  const loadExistingData = async () => {
    setLoading(true);
    const data = await fetchWorksheets();
    const item = data.find(d => d.Code === code);
    if (item) {
      setFormData({
        code: item.Code,
        name: item.Name || '',
        setName: item.SetName || '',
        skillGroups: item.SkillGroups ? item.SkillGroups.split(',') : [],
        difficulty: item.Difficulty ? item.Difficulty.split(',') : [],
        details: item.Details || '',
        coverImage1: item.CoverImage1 || '',
        coverImage2: item.CoverImage2 || '',
        answerImage1: item.AnswerImage1 || '',
        answerImage2: item.AnswerImage2 || '',
        downloadFile1: item.DownloadFile1 || '',
        downloadFile2: item.DownloadFile2 || ''
      });
    }
    setLoading(false);
  };

  const handleTextChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCheckboxChange = (e, field) => {
    const value = e.target.value;
    let list = [...formData[field]];
    if (e.target.checked) {
      list.push(value);
    } else {
      list = list.filter(v => v !== value);
    }
    setFormData({ ...formData, [field]: list });
  };

  const handleFileChange = async (e, field) => {
    const file = e.target.files[0];
    if (file) {
      const base64 = await fileToBase64(file);
      setFormData({ ...formData, [field]: base64 });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const action = isEdit ? 'update' : 'create';
    const res = await saveWorksheet(formData, action);
    
    setLoading(false);
    if (res.status === 'success') {
      alert(`Worksheet ${action}d successfully!`);
      navigate('/');
    } else {
      alert(`Error: ${res.message}`);
    }
  };

  if (loading && isEdit && !formData.name) return <div>Loading...</div>;

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 max-w-4xl space-y-6">
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Worksheet Name *</label>
          <input required type="text" name="name" value={formData.name} onChange={handleTextChange} className="w-full border rounded-lg px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Set Name</label>
          <input type="text" name="setName" value={formData.setName} onChange={handleTextChange} className="w-full border rounded-lg px-3 py-2" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Skill Groups</label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {SKILL_GROUPS.map(sg => (
            <label key={sg} className="flex items-center space-x-2 text-sm">
              <input type="checkbox" value={sg} checked={formData.skillGroups.includes(sg)} onChange={(e) => handleCheckboxChange(e, 'skillGroups')} className="rounded text-indigo-600 focus:ring-indigo-500" />
              <span>{sg}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Difficulty</label>
        <div className="flex space-x-4">
          <label className="flex items-center space-x-2 text-sm">
            <input type="checkbox" value="EASY" checked={formData.difficulty.includes("EASY")} onChange={(e) => handleCheckboxChange(e, 'difficulty')} className="rounded text-indigo-600 focus:ring-indigo-500" />
            <span>EASY</span>
          </label>
          <label className="flex items-center space-x-2 text-sm">
            <input type="checkbox" value="HARD" checked={formData.difficulty.includes("HARD")} onChange={(e) => handleCheckboxChange(e, 'difficulty')} className="rounded text-indigo-600 focus:ring-indigo-500" />
            <span>HARD</span>
          </label>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Details</label>
        <textarea name="details" rows={3} value={formData.details} onChange={handleTextChange} className="w-full border rounded-lg px-3 py-2" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t">
        
        {/* Cover Image 1 */}
        <div className="border-2 border-dashed border-indigo-200 bg-indigo-50/30 rounded-xl p-5 flex flex-col hover:border-indigo-400 transition-colors">
          <label className="block text-sm font-bold text-indigo-900 mb-3">Cover Image 1</label>
          {formData.coverImage1 && formData.coverImage1.startsWith('data:image') && (
             <div className="mb-4 w-full flex justify-center">
               <img src={formData.coverImage1} alt="Preview" className="h-40 object-contain rounded-lg border border-gray-200 shadow-sm bg-white" />
             </div>
          )}
          <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'coverImage1')} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-100 file:text-indigo-700 hover:file:bg-indigo-200 cursor-pointer" />
          {formData.coverImage1 && formData.coverImage1.startsWith('http') && <a href={formData.coverImage1} target="_blank" rel="noreferrer" className="text-xs text-blue-600 mt-3 inline-block hover:underline">View Original File</a>}
        </div>

        {/* Cover Image 2 */}
        <div className="border-2 border-dashed border-indigo-200 bg-indigo-50/30 rounded-xl p-5 flex flex-col hover:border-indigo-400 transition-colors">
          <label className="block text-sm font-bold text-indigo-900 mb-3">Cover Image 2</label>
          {formData.coverImage2 && formData.coverImage2.startsWith('data:image') && (
             <div className="mb-4 w-full flex justify-center">
               <img src={formData.coverImage2} alt="Preview" className="h-40 object-contain rounded-lg border border-gray-200 shadow-sm bg-white" />
             </div>
          )}
          <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'coverImage2')} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-100 file:text-indigo-700 hover:file:bg-indigo-200 cursor-pointer" />
          {formData.coverImage2 && formData.coverImage2.startsWith('http') && <a href={formData.coverImage2} target="_blank" rel="noreferrer" className="text-xs text-blue-600 mt-3 inline-block hover:underline">View Original File</a>}
        </div>

        {/* Answer Image 1 */}
        <div className="border-2 border-dashed border-emerald-200 bg-emerald-50/30 rounded-xl p-5 flex flex-col hover:border-emerald-400 transition-colors">
          <label className="block text-sm font-bold text-emerald-900 mb-3">Answer Image 1</label>
          {formData.answerImage1 && formData.answerImage1.startsWith('data:image') && (
             <div className="mb-4 w-full flex justify-center">
               <img src={formData.answerImage1} alt="Preview" className="h-40 object-contain rounded-lg border border-gray-200 shadow-sm bg-white" />
             </div>
          )}
          <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'answerImage1')} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-100 file:text-emerald-700 hover:file:bg-emerald-200 cursor-pointer" />
          {formData.answerImage1 && formData.answerImage1.startsWith('http') && <a href={formData.answerImage1} target="_blank" rel="noreferrer" className="text-xs text-blue-600 mt-3 inline-block hover:underline">View Original File</a>}
        </div>

        {/* Answer Image 2 */}
        <div className="border-2 border-dashed border-emerald-200 bg-emerald-50/30 rounded-xl p-5 flex flex-col hover:border-emerald-400 transition-colors">
          <label className="block text-sm font-bold text-emerald-900 mb-3">Answer Image 2</label>
          {formData.answerImage2 && formData.answerImage2.startsWith('data:image') && (
             <div className="mb-4 w-full flex justify-center">
               <img src={formData.answerImage2} alt="Preview" className="h-40 object-contain rounded-lg border border-gray-200 shadow-sm bg-white" />
             </div>
          )}
          <input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'answerImage2')} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-100 file:text-emerald-700 hover:file:bg-emerald-200 cursor-pointer" />
          {formData.answerImage2 && formData.answerImage2.startsWith('http') && <a href={formData.answerImage2} target="_blank" rel="noreferrer" className="text-xs text-blue-600 mt-3 inline-block hover:underline">View Original File</a>}
        </div>

        {/* Download File 1 */}
        <div className="border-2 border-dashed border-amber-200 bg-amber-50/30 rounded-xl p-5 flex flex-col hover:border-amber-400 transition-colors">
          <label className="block text-sm font-bold text-amber-900 mb-3">Download File 1 (PDF/Img)</label>
          {formData.downloadFile1 && formData.downloadFile1.startsWith('data:image') && (
             <div className="mb-4 w-full flex justify-center">
               <img src={formData.downloadFile1} alt="Preview" className="h-40 object-contain rounded-lg border border-gray-200 shadow-sm bg-white" />
             </div>
          )}
          <input type="file" onChange={(e) => handleFileChange(e, 'downloadFile1')} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-amber-100 file:text-amber-700 hover:file:bg-amber-200 cursor-pointer" />
          {formData.downloadFile1 && formData.downloadFile1.startsWith('http') && <a href={formData.downloadFile1} target="_blank" rel="noreferrer" className="text-xs text-blue-600 mt-3 inline-block hover:underline">View Current Uploaded File</a>}
        </div>

        {/* Download File 2 */}
        <div className="border-2 border-dashed border-amber-200 bg-amber-50/30 rounded-xl p-5 flex flex-col hover:border-amber-400 transition-colors">
          <label className="block text-sm font-bold text-amber-900 mb-3">Download File 2 (PDF/Img)</label>
          {formData.downloadFile2 && formData.downloadFile2.startsWith('data:image') && (
             <div className="mb-4 w-full flex justify-center">
               <img src={formData.downloadFile2} alt="Preview" className="h-40 object-contain rounded-lg border border-gray-200 shadow-sm bg-white" />
             </div>
          )}
          <input type="file" onChange={(e) => handleFileChange(e, 'downloadFile2')} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-amber-100 file:text-amber-700 hover:file:bg-amber-200 cursor-pointer" />
          {formData.downloadFile2 && formData.downloadFile2.startsWith('http') && <a href={formData.downloadFile2} target="_blank" rel="noreferrer" className="text-xs text-blue-600 mt-3 inline-block hover:underline">View Current Uploaded File</a>}
        </div>

      </div>

      <div className="pt-6 flex justify-end">
        <button type="submit" disabled={loading} className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-bold shadow-md hover:shadow-lg transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
          {loading ? 'Saving...' : isEdit ? 'Update Worksheet' : 'Save Worksheet'}
        </button>
      </div>

    </form>
  );
}
