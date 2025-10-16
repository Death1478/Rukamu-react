import React from "react";

export const PopularContent = ({ contentData = [] }) => (
  <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200/50">
    <div className="flex items-center justify-between mb-6">
      <h3 className="text-lg font-semibold text-gray-800">Konten Terpopuler</h3>
      <div className="w-2 h-2 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full animate-pulse"></div>
    </div>
    
    {contentData.length === 0 ? (
      <div className="text-center py-8">
        <div className="w-12 h-12 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl mx-auto mb-3 flex items-center justify-center">
          <svg className="w-6 h-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <p className="text-sm text-gray-500">Belum ada data konten populer</p>
      </div>
    ) : (
      <div className="space-y-4">
        {contentData.slice(0, 3).map((item, index) => (
          <div key={item.id} className="group hover:bg-gray-50/50 rounded-xl p-3 transition-all duration-200 cursor-pointer">
            <div className="flex items-center space-x-4">
              {/* Ranking Badge */}
              <div className="flex-shrink-0">
                <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold text-white ${
                  index === 0 ? 'bg-gradient-to-r from-yellow-400 to-yellow-500' :
                  index === 1 ? 'bg-gradient-to-r from-gray-400 to-gray-500' :
                  'bg-gradient-to-r from-orange-400 to-orange-500'
                }`}>
                  {index + 1}
                </div>
              </div>

              {/* Thumbnail */}
              <div className="flex-shrink-0">
                <div className="relative">
                  <img
                    className="h-12 w-12 rounded-xl object-cover border-2 border-white shadow-sm group-hover:shadow-md transition-shadow duration-200"
                    src={item.thumbnail || "/placeholder-thumbnail.jpg"}
                    alt={item.title}
                  />
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                </div>
              </div>

              {/* Content Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate group-hover:text-blue-600 transition-colors duration-200">
                  {item.title}
                </p>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-xs font-medium bg-gradient-to-r from-emerald-500/10 to-teal-600/10 text-emerald-600 border border-emerald-200/50">
                    {(item.download_count ?? 0).toLocaleString()} unduhan
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);
