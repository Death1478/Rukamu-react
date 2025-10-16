import { useEffect, useState } from "react";
import {
  Search,
  Filter,
  BriefcaseBusiness,
  Sparkles,
} from "lucide-react";
import ProductCard from "../components/ProductCard";
import ProductDetailModal from "../components/ProductDetailModal";

function ServiceProduct() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("auth_token");
      const response = await fetch(`${API_BASE_URL}/api/products`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const result = await response.json();
      if (result.status === "success") {
        setProducts(result.data);
      } else {
        setError("Gagal mengambil data produk");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const physicalProducts = products.filter((p) => p.type === "physical");
  const serviceProducts = products.filter((p) => p.type === "service");

  if (loading) return <div className="p-6 text-gray-600">Memuat produk...</div>;
  if (error) return <div className="p-6 text-red-600">Error: {error}</div>;


  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 lg:p-6 space-y-6 scrollbar-hide">
      {/* HEADER */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
            <BriefcaseBusiness className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
              Jelajahi Konten
            </h1>
            <p className="text-gray-600 text-sm mt-1">
              Temukan inspirasi dari ribuan karya digital berkualitas
            </p>
          </div>
          <div className="hidden sm:flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-blue-500" />
            <span className="text-sm font-medium text-gray-600">
              {products.length} produk & jasa tersedia
            </span>
          </div>
        </div>

        {/* SEARCH + FILTER */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Cari produk atau tag..."
              className="w-full pl-12 pr-4 py-3 bg-white/80 border border-gray-200/50 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all duration-200 text-sm font-medium placeholder-gray-400"
            />
          </div>

          <div className="relative min-w-[200px]">
            <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <select
              className="w-full pl-11 pr-8 py-3 bg-white/80 border border-gray-200/50 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all duration-200 text-sm font-medium appearance-none cursor-pointer"
            >
              <option value="all">Semua Harga</option>
              <option value="0">Gratis</option>
              <option value="under-50000">Di bawah 50K</option>
              <option value="50000-100000">50K - 100K</option>
              <option value="above-100000">Di atas 100K</option>
            </select>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6 space-y-8">
        {/* Fashion / Physical */}
        <section>
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4">
            Fashion
          </h2>
          <div className="relative">
            <div className="flex overflow-x-auto space-x-4 px-5 py-2 scroll-custom snap-x">
              {physicalProducts.length > 0 ? (
                physicalProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    image={`${API_BASE_URL}/${product.thumbnail}`}
                    name={product.name}
                    description={product.description}
                    price={product.price}
                    buttonText="Beli"
                    onClick={() => setSelectedProduct(product)}
                  />
                ))
              ) : (
                <p className="text-gray-500 text-sm px-2">
                  Tidak ada produk tersedia
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Services */}
        <section>
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4">
            Services
          </h2>
          <div className="relative">
            <div className="flex overflow-x-auto space-x-4 px-5 py-2 scroll-custom snap-x">
              {serviceProducts.length > 0 ? (
                serviceProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    image={`${API_BASE_URL}/${product.thumbnail}`}
                    name={product.name}
                    description={product.description}
                    price={product.price}
                    buttonText="Pesan"
                    onClick={() => setSelectedProduct(product)}
                  />
                ))
              ) : (
                <p className="text-gray-500 text-sm px-2">
                  Tidak ada layanan tersedia
                </p>
              )}
            </div>
          </div>
        </section>
      </div>
            <ProductDetailModal
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        product={selectedProduct}
      />
    </div>

    
  );
}

export default ServiceProduct;
