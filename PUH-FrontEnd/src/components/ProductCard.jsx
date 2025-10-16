import React from "react";

function ProductCard({ image, name, description, price, buttonText, onClick }) {
  return (
    <div
      className="snap-start bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200 flex-shrink-0 w-40 cursor-pointer"
      onClick={onClick} // ✅ klik seluruh kartu juga bisa
    >
      <div className="relative h-32 rounded-t-xl overflow-hidden">
        <img
          src={image}
          alt={name}
          className="w-full h-full object-cover"
          onError={(e) => {
            e.target.src =
              "https://via.placeholder.com/150x150.png?text=No+Image";
          }}
        />
      </div>

      <div className="p-3 space-y-1">
        <h3 className="text-sm font-semibold text-gray-800 line-clamp-1">
          {name}
        </h3>
        <p className="text-xs text-gray-600 line-clamp-2">{description}</p>

        <div className="flex items-center justify-between mt-2">
          <span className="text-sm font-bold text-blue-600">
            Rp {Number(price).toLocaleString("id-ID")}
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation(); // ❗ supaya tidak trigger klik kartu dua kali
              onClick && onClick();
            }}
            className="px-2 py-1 bg-blue-600 text-white text-xs font-medium rounded-md hover:bg-blue-700 transition-colors duration-200"
          >
            {buttonText || "Lihat"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductCard;
