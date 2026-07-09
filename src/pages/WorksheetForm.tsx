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
      setFormData(prev => ({ ...prev, [field]: base64 }));
    }
  };

  const handleClearField = (field) => {
    setFormData(prev => ({ ...prev, [field]: '' }));
  };

  const getDriveThumbnail = (url) => {
    if (!url) return null;
    const match = url.match(/\/d\/(.*?)\//);
    if (match && match[1]) {
      return `https://lh3.googleusercontent.com/d/${match[1]}=w200-h200`;
    }
    return null;
  };

  const getPreviewSrc = (value) => {
    if (!value) return null;
    if (value.startsWith('data:image')) return value;
    return getDriveThumbnail(value);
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

  const ImageField = ({ field, label, colorScheme }) => {
    const value = formData[field];
    const previewSrc = getPreviewSrc(value);
    const isExistingUrl = value && value.startsWith('http');
    const isNewFile = value && value.startsWith('data:image');

    const colors = {
      indigo: {
        border: 'border-indigo-200', bg: 'bg-indigo-50/30', hover: 'hover:border-indigo-400',
        label: 'text-indigo-900', file: 'file:bg-indigo-100 file:text-indigo-700 hover:file:bg-indigo-200',
        badge: 'bg-indigo-100 text-indigo-700',
      },
      emerald: {
        border: 'border-emerald-200', bg: 'bg-emerald-50/30', hover: 'hover:border-emerald-400',
        label: 'text-emerald-900', file: 'file:bg-emerald-100 file:text-emerald-700 hover:file:bg-emerald-200',
        badge: 'bg-emerald-100 text-emerald-700',
      },
    };
    const c = colors[colorScheme] || colors.indigo;

    return (
      <div className={`border-2 border-dashed ${c.border} ${c.bg} rounded-xl p-5 flex flex-col ${c.hover} transition-colors`}>
        <div className="flex items-center justify-between mb-3">
          <label className={`block text-sm font-bold ${c.label}`}>{label}</label>
          {value && (
            <button
              type="button"
              onClick={() => handleClearField(field)}
              className="text-xs px-2.5 py-1 rounded-lg font-semibold bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-700 border border-red-200 transition-all cursor-pointer"
              title="ลบรูปออก"
            >
              🗑 ลบรูป
            </button>
          )}
        </div>

        {previewSrc && (
          <div className="mb-4 w-full flex flex-col items-center gap-2">
            <div className="relative w-full">
              <img
                src={previewSrc}
                alt="Preview"
                className="h-36 w-full object-contain rounded-lg border border-gray-200 shadow-sm bg-white"
                referrerPolicy="no-referrer"
              />
              <div className="absolute bottom-1 left-0 right-0 flex justify-center">
                {isExistingUrl && (
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${c.badge}`}>
                    📁 ไฟล์ที่บันทึกไว้
                  </span>
                )}
                {isNewFile && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-700">
                    ✨ ไฟล์ใหม่ (ยังไม่ได้บันทึก)
                  </span>
                )}
              </div>
            </div>
            {isExistingUrl && (
              <a href={value} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline">
                🔗 ดูไฟล์ต้นฉบับ
              </a>
            )}
          </div>
        )}

        <div className="mt-auto">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleFileChange(e, field)}
            className={`w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold ${c.file} cursor-pointer`}
          />
          {!value && <p className="text-xs text-gray-400 mt-2">ยังไม่มีรูปภาพ — เลือกไฟล์เพื่ออัปโหลด</p>}
        </div>
      </div>
    );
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
        <ImageField field="coverImage1" label="Cover Image 1" colorScheme="indigo" />
        <ImageField field="coverImage2" label="Cover Image 2" colorScheme="indigo" />
        <ImageField field="answerImage1" label="Answer Image 1" colorScheme="emerald" />
        <ImageField field="answerImage2" label="Answer Image 2" colorScheme="emerald" />

        {/* Download File 1 */}
        <div className="border-2 border-dashed border-amber-200 bg-amber-50/30 rounded-xl p-5 flex flex-col hover:border-amber-400 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <label className="block text-sm font-bold text-amber-900">Download File 1 (PDF/Img)</label>
            {formData.downloadFile1 && (
              <button type="button" onClick={() => handleClearField('downloadFile1')} className="text-xs px-2.5 py-1 rounded-lg font-semibold bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-700 border border-red-200 transition-all cursor-pointer">
                🗑 ลบไฟล์
              </button>
            )}
          </div>
          {formData.downloadFile1 && formData.downloadFile1.startsWith('data:image') && (
            <div className="mb-4 w-full flex justify-center">
              <img src={formData.downloadFile1} alt="Preview" className="h-36 object-contain rounded-lg border border-gray-200 shadow-sm bg-white" />
            </div>
          )}
          <input type="file" onChange={(e) => handleFileChange(e, 'downloadFile1')} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-amber-100 file:text-amber-700 hover:file:bg-amber-200 cursor-pointer" />
          {formData.downloadFile1 && formData.downloadFile1.startsWith('http') && <a href={formData.downloadFile1} target="_blank" rel="noreferrer" className="text-xs text-blue-600 mt-3 inline-block hover:underline">🔗 ดูไฟล์ต้นฉบับ</a>}
          {!formData.downloadFile1 && <p className="text-xs text-gray-400 mt-2">ยังไม่มีไฟล์ — เลือกไฟล์เพื่ออัปโหลด</p>}
        </div>

        {/* Download File 2 */}
        <div className="border-2 border-dashed border-amber-200 bg-amber-50/30 rounded-xl p-5 flex flex-col hover:border-amber-400 transition-colors">
          <div className="flex items-center justify-between mb-3">
            <label className="block text-sm font-bold text-amber-900">Download File 2 (PDF/Img)</label>
            {formData.downloadFile2 && (
              <button type="button" onClick={() => handleClearField('downloadFile2')} className="text-xs px-2.5 py-1 rounded-lg font-semibold bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-700 border border-red-200 transition-all cursor-pointer">
                🗑 ลบไฟล์
              </button>
            )}
          </div>
          {formData.downloadFile2 && formData.downloadFile2.startsWith('data:image') && (
            <div className="mb-4 w-full flex justify-center">
              <img src={formData.downloadFile2} alt="Preview" className="h-36 object-contain rounded-lg border border-gray-200 shadow-sm bg-white" />
            </div>
          )}
          <input type="file" onChange={(e) => handleFileChange(e, 'downloadFile2')} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-amber-100 file:text-amber-700 hover:file:bg-amber-200 cursor-pointer" />
          {formData.downloadFile2 && formData.downloadFile2.startsWith('http') && <a href={formData.downloadFile2} target="_blank" rel="noreferrer" className="text-xs text-blue-600 mt-3 inline-block hover:underline">🔗 ดูไฟล์ต้นฉบับ</a>}
          {!formData.downloadFile2 && <p className="text-xs text-gray-400 mt-2">ยังไม่มีไฟล์ — เลือกไฟล์เพื่ออัปโหลด</p>}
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
