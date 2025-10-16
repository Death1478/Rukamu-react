import { useParams } from "react-router-dom";
import EditForm from "@/components/EditForm";


const ContentEdit = () => {
  const { id } = useParams();

  return (
    <div className="p-6">
      <EditForm contentId={id} />
    </div>
  );
};

export default ContentEdit;
