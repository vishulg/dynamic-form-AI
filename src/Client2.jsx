import DynamicForm from "./components/DynamicForm";
import formConfig from "./client2.json";
import Sidebar from "./components/Sidebar";

const Client2 = () => {
  return (
    <div>
      <Sidebar />
      <DynamicForm config={formConfig} />
    </div>
  );
};

export default Client2;