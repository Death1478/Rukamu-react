import React from "react";

function ProductDetailModal({ isOpen, onClose, product }) {
  if (!isOpen || !product) return null;

  return (
    // Gunakan absolute agar modal mengikuti area konten, bukan seluruh layar
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/30 backdrop-blur-sm p-4">
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-3xl mx-auto flex flex-col sm:flex-row overflow-hidden">
        {/* Tombol Close */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition"
        >
          ✕
        </button>

        {/* Gambar di kiri */}
        <div className="w-full sm:w-1/2 h-40 sm:h-auto overflow-hidden bg-gray-100 flex items-center justify-center">
          <img
            src={
              product.thumbnail
                ? `${import.meta.env.VITE_APP_API_BASE_URL}/${product.thumbnail}`
                : "https://via.placeholder.com/400x400.png?text=No+Image"
            }
            alt={product.name}
            className="w-full h-full object-contain"
          />
        </div>

        {/* Konten di kanan */}
        <div className="p-5 sm:w-1/2">
          <h2 className="text-lg font-semibold text-gray-800 mb-1">
            {product.name}
          </h2>
          <p className="text-gray-600 text-sm mb-4">{product.description}</p>

          {/* Detail Info */}
          <div className="grid grid-cols-2 gap-3 text-sm mb-4">
            {product.sku && (
              <div>
                <p className="text-gray-400">SKU</p>
                <p className="font-medium text-gray-800">{product.sku}</p>
              </div>
            )}
            {product.weight && (
              <div>
                <p className="text-gray-400">Berat</p>
                <p className="font-medium text-gray-800">{product.weight} kg</p>
              </div>
            )}
            <div>
              <p className="text-gray-400">Jenis</p>
              <p className="font-medium text-gray-800 capitalize">
                {product.type}
              </p>
            </div>
            <div>
              <p className="text-gray-400">Status</p>
              <p
                className={`font-medium ${
                  product.status ? "text-green-600" : "text-red-600"
                }`}
              >
                {product.status ? "Aktif" : "Nonaktif"}
              </p>
            </div>
          </div>

          {/* Harga & Tombol */}
          <div className="flex items-center justify-between mt-2">
            <span className="text-base font-bold text-blue-600">
              Rp {Number(product.price).toLocaleString("id-ID")}
            </span>
            <button
              onClick={() => alert("Fitur pembelian coming soon!")}
              className="px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200"
            >
              {product.type === "service" ? "Pesan Sekarang" : "Beli"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailModal;
