import DynamicForm from "./components/DynamicForm";
import formConfig from "./client1.json";
import Sidebar from "./components/Sidebar";

const Client1 = () => {
  return (
    <div>
      <Sidebar />
      <DynamicForm config={formConfig} />
    </div>
  );
};

export default Client1;
