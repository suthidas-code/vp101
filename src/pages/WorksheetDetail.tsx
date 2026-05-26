import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchWorksheets } from '../lib/api';
import { ArrowLeft, Download, FileText, CheckCircle, ExternalLink, Image as ImageIcon, ZoomIn } from 'lucide-react';

export default function WorksheetDetail() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [item, setItem] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    loadWorksheet();
  }, [code]);

  const loadWorksheet = async () => {
    setLoading(true);
    const data = await fetchWorksheets();
    const found = data.find(d => d.Code === code);
    if (found) {
      setItem(found);
    }
    setLoading(false);
  };

  const getDirectImageUrl = (url) => {
    if (!url) return '';
    const match = url.match(/\/d\/(.*?)\//);
    if (match && match[1]) {
      return `https://lh3.googleusercontent.com/d/${match[1]}=s1000`;
    }
    return url;
  };

  const formatDate = (isoString) => {
    if (!isoString) return '-';
    try {
      const date = new Date(isoString);
      if (isNaN(date.getTime())) return '-';
      return date.toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return '-';
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-500 font-medium">กำลังโหลดข้อมูลแบบฝึกหัด...</p>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 text-center max-w-lg mx-auto">
        <h3 className="text-xl font-bold text-gray-800 mb-2">ไม่พบข้อมูลแบบฝึกหัด</h3>
        <p className="text-gray-500 mb-6">รหัสแบบฝึกหัด "{code}" อาจไม่มีอยู่ในระบบ หรือถูกลบไปแล้ว</p>
        <button 
          onClick={() => navigate('/')}
          className="inline-flex items-center space-x-2 bg-indigo-600 text-white px-6 py-3 rounded-xl font-bold shadow-md hover:shadow-lg hover:bg-indigo-700 transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
        >
          <ArrowLeft size={18} />
          <span>กลับไปหน้าแรก</span>
        </button>
      </div>
    );
  }

  const hasCovers = item.CoverImage1 || item.CoverImage2;
  const hasAnswers = item.AnswerImage1 || item.AnswerImage2;
  const hasFiles = item.DownloadFile1 || item.DownloadFile2;

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate('/')}
          className="inline-flex items-center space-x-2 text-gray-600 bg-gray-100 hover:bg-gray-200 hover:text-gray-900 font-medium px-4 py-2 rounded-lg shadow-sm hover:shadow transition-all duration-200 transform hover:scale-105 active:scale-95 cursor-pointer"
        >
          <ArrowLeft size={20} />
          <span>ย้อนกลับ</span>
        </button>
        <div className="flex space-x-2">
          <button 
            onClick={() => navigate(`/edit/${item.Code}`)}
            className="bg-amber-50 text-amber-700 border border-amber-200 px-4 py-2 rounded-lg hover:bg-amber-100 hover:shadow-md transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 font-bold text-sm cursor-pointer"
          >
            แก้ไขข้อมูล
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Details & Metadata */}
        <div className="lg:col-span-1 space-y-6">
          {/* Card Info */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-6">
            <div>
              <div className="inline-flex items-center px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full mb-3">
                {item.Code}
              </div>
              <h1 className="text-2xl font-bold text-gray-900 leading-tight">{item.Name}</h1>
            </div>

            {/* Stats list */}
            <div className="border-t border-b py-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-500 text-sm">ชื่อชุด (Set Name)</span>
                <span className="font-semibold text-gray-800 bg-gray-100 px-2 py-0.5 rounded text-sm">{item.SetName || '-'}</span>
              </div>
              <div className="flex justify-between items-start">
                <span className="text-gray-500 text-sm">ระดับความยาก</span>
                <div className="flex flex-wrap gap-1 justify-end max-w-[200px]">
                  {item.Difficulty ? String(item.Difficulty || '').split(',').map(df => (
                    <span key={df} className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${df === 'EASY' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                      {df}
                    </span>
                  )) : <span className="text-gray-400">-</span>}
                </div>
              </div>
              <div className="flex justify-between items-start">
                <span className="text-gray-500 text-sm">กลุ่มฝึกทักษะ</span>
                <div className="flex flex-wrap gap-1 justify-end max-w-[200px]">
                  {item.SkillGroups ? String(item.SkillGroups || '').split(',').map(sg => (
                    <span key={sg} className="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-xs font-medium rounded-full">
                      {sg}
                    </span>
                  )) : <span className="text-gray-400">-</span>}
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="text-gray-900 font-semibold mb-2">รายละเอียดเพิ่มเติม</h3>
              <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap break-words bg-gray-50 p-4 rounded-lg border">
                {item.Details ? (
                  item.Details.split(/(https?:\/\/[^\s]+)/g).map((part, i) => {
                    if (part.match(/(https?:\/\/[^\s]+)/)) {
                      return (
                        <a key={i} href={part} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline hover:text-indigo-800 transition-colors break-all">
                          {part}
                        </a>
                      );
                    }
                    return <React.Fragment key={i}>{part}</React.Fragment>;
                  })
                ) : (
                  'ไม่มีข้อมูลรายละเอียดเพิ่มเติม'
                )}
              </p>
            </div>

            {/* Date Added */}
            <div className="text-xs text-gray-400 pt-2">
              เพิ่มเข้าระบบเมื่อ: {formatDate(item.DateAdded)}
            </div>
          </div>

          {/* Download Print Section */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
            <h3 className="text-gray-900 font-bold flex items-center space-x-2">
              <Download size={20} className="text-indigo-600" />
              <span>ลิงก์ดาวน์โหลดสำหรับพิมพ์</span>
            </h3>
            
            {hasFiles ? (
              <div className="space-y-3">
                {item.DownloadFile1 && (
                  <a 
                    href={item.DownloadFile1} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center justify-between p-3 bg-gradient-to-r from-indigo-50 to-indigo-100/50 border border-indigo-100 rounded-lg hover:from-indigo-100 hover:to-indigo-100 transition group"
                  >
                    <div className="flex items-center space-x-3">
                      <FileText className="text-indigo-600" size={24} />
                      <span className="text-sm font-semibold text-gray-800">ไฟล์ดาวน์โหลดหลัก (หลัก)</span>
                    </div>
                    <ExternalLink size={16} className="text-indigo-600 transition group-hover:translate-x-0.5" />
                  </a>
                )}
                {item.DownloadFile2 && (
                  <a 
                    href={item.DownloadFile2} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center justify-between p-3 bg-gray-50 border rounded-lg hover:bg-gray-100 transition group"
                  >
                    <div className="flex items-center space-x-3">
                      <FileText className="text-gray-400" size={24} />
                      <span className="text-sm font-semibold text-gray-800">ไฟล์ดาวน์โหลดรอง (สำรอง)</span>
                    </div>
                    <ExternalLink size={16} className="text-gray-500 transition group-hover:translate-x-0.5" />
                  </a>
                )}
              </div>
            ) : (
              <p className="text-gray-500 text-sm text-center py-4 bg-gray-50 rounded-lg border border-dashed">
                ไม่มีไฟล์ดาวน์โหลดในระบบ
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Images Grid (Covers & Answers) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Covers Section */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
            <h3 className="text-gray-900 font-bold flex items-center space-x-2">
              <ImageIcon size={20} className="text-indigo-600" />
              <span>ภาพหน้าปก (Covers)</span>
            </h3>
            
            {hasCovers ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {item.CoverImage1 && (
                  <div 
                    onClick={() => setPreviewImage(getDirectImageUrl(item.CoverImage1))}
                    className="relative border rounded-lg overflow-hidden cursor-pointer group bg-gray-50 aspect-[3/4]"
                  >
                    <img 
                      src={getDirectImageUrl(item.CoverImage1)} 
                      alt="Cover 1" 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition duration-300 group-hover:scale-102"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center space-x-2">
                      <ZoomIn className="text-white" size={24} />
                      <span className="text-white text-sm font-medium">ดูภาพใหญ่</span>
                    </div>
                    <div className="absolute top-2 left-2 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      ปกที่ 1
                    </div>
                  </div>
                )}
                {item.CoverImage2 && (
                  <div 
                    onClick={() => setPreviewImage(getDirectImageUrl(item.CoverImage2))}
                    className="relative border rounded-lg overflow-hidden cursor-pointer group bg-gray-50 aspect-[3/4]"
                  >
                    <img 
                      src={getDirectImageUrl(item.CoverImage2)} 
                      alt="Cover 2" 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition duration-300 group-hover:scale-102"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center space-x-2">
                      <ZoomIn className="text-white" size={24} />
                      <span className="text-white text-sm font-medium">ดูภาพใหญ่</span>
                    </div>
                    <div className="absolute top-2 left-2 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      ปกที่ 2
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-gray-500 text-sm text-center py-10 bg-gray-50 rounded-lg border border-dashed">
                ไม่มีภาพหน้าปกอัปโหลดไว้
              </p>
            )}
          </div>

          {/* Answers Section */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-4">
            <h3 className="text-gray-900 font-bold flex items-center space-x-2">
              <CheckCircle size={20} className="text-green-600" />
              <span>ภาพใบเฉลย (Answer Sheets)</span>
            </h3>
            
            {hasAnswers ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {item.AnswerImage1 && (
                  <div 
                    onClick={() => setPreviewImage(getDirectImageUrl(item.AnswerImage1))}
                    className="relative border rounded-lg overflow-hidden cursor-pointer group bg-gray-50 aspect-[3/4]"
                  >
                    <img 
                      src={getDirectImageUrl(item.AnswerImage1)} 
                      alt="Answer 1" 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition duration-300 group-hover:scale-102"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center space-x-2">
                      <ZoomIn className="text-white" size={24} />
                      <span className="text-white text-sm font-medium">ดูภาพใหญ่</span>
                    </div>
                    <div className="absolute top-2 left-2 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      เฉลยที่ 1
                    </div>
                  </div>
                )}
                {item.AnswerImage2 && (
                  <div 
                    onClick={() => setPreviewImage(getDirectImageUrl(item.AnswerImage2))}
                    className="relative border rounded-lg overflow-hidden cursor-pointer group bg-gray-50 aspect-[3/4]"
                  >
                    <img 
                      src={getDirectImageUrl(item.AnswerImage2)} 
                      alt="Answer 2" 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition duration-300 group-hover:scale-102"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center space-x-2">
                      <ZoomIn className="text-white" size={24} />
                      <span className="text-white text-sm font-medium">ดูภาพใหญ่</span>
                    </div>
                    <div className="absolute top-2 left-2 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      เฉลยที่ 2
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-gray-500 text-sm text-center py-10 bg-gray-50 rounded-lg border border-dashed">
                ไม่มีภาพใบเฉลยอัปโหลดไว้
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Image Preview Modal */}
      {previewImage && (
        <div 
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 cursor-zoom-out"
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative max-w-full max-h-full">
            <img 
              src={previewImage} 
              alt="Zoomed preview" 
              referrerPolicy="no-referrer"
              className="max-w-[90vw] max-h-[90vh] object-contain rounded shadow-2xl"
            />
            <button 
              onClick={() => setPreviewImage(null)}
              className="absolute -top-12 right-0 text-white hover:text-gray-900 hover:bg-white text-sm font-semibold bg-white/20 px-4 py-2 rounded-full border border-white/40 transition-all duration-200 transform hover:scale-105 active:scale-95 cursor-pointer shadow-lg backdrop-blur-sm"
            >
              ปิดหน้าต่าง (Close)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
