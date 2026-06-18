import React, { useEffect, useState } from 'react';
import { fetchWorksheets, deleteWorksheet } from '../lib/api';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Edit, Trash2, ExternalLink, Eye, ArrowUpDown } from 'lucide-react';

export default function Dashboard() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterGroup, setFilterGroup] = useState('');
  const [sortOrder, setSortOrder] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const navigate = useNavigate();

  const loadData = async () => {
    setLoading(true);
    const result = await fetchWorksheets();
    setData(result);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDelete = async (code) => {
    if (window.confirm(`Are you sure you want to delete worksheet ${code}?`)) {
      setLoading(true);
      const res = await deleteWorksheet(code);
      if (res.status === 'success') {
        alert('Deleted successfully');
        loadData();
      } else {
        alert('Error deleting: ' + res.message);
        setLoading(false);
      }
    }
  };

  const filteredData = data.filter(item => {
    const matchSearch = String(item.Name || '').toLowerCase().includes(searchTerm.toLowerCase()) || String(item.Code || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchGroup = filterGroup ? String(item.SkillGroups || '').includes(filterGroup) : true;
    return matchSearch && matchGroup;
  });

  // Reset to first page when search, filter, or sort changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterGroup, sortOrder]);

  // Sort data by DateAdded
  const sortedData = [...filteredData].sort((a, b) => {
    const dateA = new Date(a.DateAdded || 0).getTime();
    const dateB = new Date(b.DateAdded || 0).getTime();
    return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
  });

  const totalPages = Math.ceil(sortedData.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentData = sortedData.slice(startIndex, startIndex + itemsPerPage);

  // Generate page numbers with ellipsis
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    if (totalPages <= maxVisible + 2) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      let start = Math.max(2, currentPage - 1);
      let end = Math.min(totalPages - 1, currentPage + 1);
      if (currentPage <= 3) { start = 2; end = Math.min(maxVisible, totalPages - 1); }
      if (currentPage >= totalPages - 2) { start = Math.max(2, totalPages - maxVisible + 1); end = totalPages - 1; }
      if (start > 2) pages.push('...');
      for (let i = start; i <= end; i++) pages.push(i);
      if (end < totalPages - 1) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  const getThumbnailUrl = (url) => {
    if (!url) return '';
    const match = url.match(/\/d\/(.*?)\//);
    if (match && match[1]) {
      return `https://lh3.googleusercontent.com/d/${match[1]}=w100-h140`;
    }
    return '';
  };

  const skillGroups = [
    "Visual Motor Integration",
    "Visual Scan",
    "Visual Tracking",
    "Visual Discrimination",
    "Figure Ground Perception",
    "Form Constancy",
    "Visual Memory",
    "Spatial Relationships"
  ];

  const stats = { Total: data.length };
  skillGroups.forEach(sg => {
    stats[sg] = data.filter(d => String(d.SkillGroups || '').includes(sg)).length;
  });

  const formatDate = (isoString) => {
    if (!isoString) return '-';
    try {
      const date = new Date(isoString);
      if (isNaN(date.getTime())) return '-';
      return date.toLocaleDateString('th-TH', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (e) {
      return '-';
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
          <h3 className="text-gray-500 text-xs font-medium tracking-wider mb-1">ทั้งหมด</h3>
          <p className="text-2xl font-bold text-gray-800">{stats.Total}</p>
        </div>
        {skillGroups.map(sg => (
          <div key={sg} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center">
            <h3 className="text-gray-500 text-[10px] font-medium tracking-wider mb-1 uppercase h-6 line-clamp-2">{sg}</h3>
            <p className="text-xl font-bold text-gray-800">{stats[sg]}</p>
          </div>
        ))}
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Search by name or code..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={filterGroup}
            onChange={(e) => setFilterGroup(e.target.value)}
          >
            <option value="">All Skill Groups</option>
            {skillGroups.map(sg => (
              <option key={sg} value={sg}>{sg}</option>
            ))}
          </select>
          <select
            className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
          >
            <option value="newest">ใหม่ → เก่า</option>
            <option value="oldest">เก่า → ใหม่</option>
          </select>
        </div>

        {loading ? (
          <div className="text-center py-10">Loading...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b text-gray-500 text-sm">
                  <th className="pb-3 font-medium w-16">Cover</th>
                  <th className="pb-3 font-medium">Code</th>
                  <th className="pb-3 font-medium">Name & Details</th>
                  <th className="pb-3 font-medium">Set Name</th>
                  <th className="pb-3 font-medium">Date Added</th>
                  <th className="pb-3 font-medium">Skill Groups</th>
                  <th className="pb-3 font-medium">Difficulty</th>
                  <th className="pb-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentData.map((item, idx) => (
                  <tr key={idx} className="border-b last:border-0 hover:bg-gray-50">
                    <td className="py-3">
                      {item.CoverImage1 ? (
                         <Link to={`/view/${item.Code}`}>
                           <img src={getThumbnailUrl(item.CoverImage1)} alt="Cover" className="w-12 h-16 object-cover rounded border border-gray-200 bg-white hover:opacity-80 transition cursor-pointer" />
                         </Link>
                      ) : (
                         <div className="w-12 h-16 bg-gray-100 rounded border border-gray-200 flex items-center justify-center text-[10px] text-gray-400 text-center leading-tight p-1">No Image</div>
                      )}
                    </td>
                    <td className="py-4 font-medium text-indigo-600">
                      <Link to={`/view/${item.Code}`} className="hover:underline hover:text-indigo-800 transition">
                        {item.Code}
                      </Link>
                    </td>
                    <td className="py-4">
                      <Link to={`/view/${item.Code}`} className="font-semibold text-gray-800 hover:text-indigo-600 transition hover:underline">
                        {item.Name}
                      </Link>
                      {item.Details && (
                        <div className="text-xs text-gray-500 line-clamp-2 max-w-xs mt-1 leading-relaxed" title={item.Details}>
                          {item.Details}
                        </div>
                      )}
                    </td>
                    <td className="py-4">
                      {item.SetName ? (
                        <span className="px-2.5 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded border border-gray-200 whitespace-nowrap">
                          {item.SetName}
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs">-</span>
                      )}
                    </td>
                    <td className="py-4 text-xs text-gray-500 whitespace-nowrap">
                      {formatDate(item.DateAdded)}
                    </td>
                    <td className="py-4">
                      <div className="flex flex-wrap gap-1">
                        {String(item.SkillGroups || '').split(',').filter(Boolean).map(sg => (
                          <span key={sg} className="px-2 py-1 bg-indigo-50 text-indigo-700 text-[10px] rounded-full whitespace-nowrap">
                            {sg}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-4">
                      {String(item.Difficulty || '').split(',').filter(Boolean).map(df => (
                        <span key={df} className={`px-2 py-1 text-[10px] rounded-full mr-1 ${df === 'EASY' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                          {df}
                        </span>
                      ))}
                    </td>
                    <td className="py-4 text-right">
                      <div className="flex justify-end space-x-1">
                        <button onClick={() => navigate(`/view/${item.Code}`)} className="p-2 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 hover:text-indigo-800 rounded-lg transition-all duration-200 transform hover:scale-110 hover:shadow-md cursor-pointer border border-transparent hover:border-indigo-200" title="ดูรายละเอียด">
                          <Eye size={18} />
                        </button>
                        {item.DownloadFile1 && (
                          <a href={item.DownloadFile1} target="_blank" rel="noreferrer" className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 hover:text-blue-800 rounded-lg transition-all duration-200 transform hover:scale-110 hover:shadow-md cursor-pointer border border-transparent hover:border-blue-200" title="ดาวน์โหลดไฟล์">
                            <ExternalLink size={18} />
                          </a>
                        )}
                        <button onClick={() => navigate(`/edit/${item.Code}`)} className="p-2 text-amber-600 bg-amber-50 hover:bg-amber-100 hover:text-amber-800 rounded-lg transition-all duration-200 transform hover:scale-110 hover:shadow-md cursor-pointer border border-transparent hover:border-amber-200" title="แก้ไข">
                          <Edit size={18} />
                        </button>
                        <button onClick={() => handleDelete(item.Code)} className="p-2 text-red-600 bg-red-50 hover:bg-red-100 hover:text-red-800 rounded-lg transition-all duration-200 transform hover:scale-110 hover:shadow-md cursor-pointer border border-transparent hover:border-red-200" title="ลบ">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredData.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-gray-500">No worksheets found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {!loading && totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between mt-6 px-2 gap-4">
            <div className="text-sm text-gray-500">
              แสดงหน้า <span className="font-semibold text-gray-900">{currentPage}</span> จาก <span className="font-semibold text-gray-900">{totalPages}</span> (รวม {sortedData.length} รายการ)
            </div>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
                className="px-3 py-2 rounded-lg border text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 cursor-pointer"
              >
                หน้าแรกสุด
              </button>
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-2 rounded-lg bg-indigo-50 text-indigo-700 text-sm font-bold hover:bg-indigo-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                BACK
              </button>
              {getPageNumbers().map((page, idx) => (
                page === '...' ? (
                  <span key={`ellipsis-${idx}`} className="px-2 py-2 text-gray-400 text-sm">...</span>
                ) : (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-9 h-9 rounded-lg text-sm font-bold transition-all duration-200 cursor-pointer ${
                      currentPage === page
                        ? 'bg-indigo-600 text-white shadow-md scale-105'
                        : 'bg-gray-50 text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 border border-gray-200 hover:border-indigo-200'
                    }`}
                  >
                    {page}
                  </button>
                )
              ))}
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-2 rounded-lg bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-md hover:shadow-lg"
              >
                NEXT
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
