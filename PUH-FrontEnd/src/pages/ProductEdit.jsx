import { useParams } from "react-router-dom";
import EditProduct from "../components/EditProduct";


const ProductEdit = () => {
  const { id } = useParams();

  return (
    <div className="p-6">
      <EditProduct contentId={id} />
    </div>
  );
};

export default ProductEdit;
