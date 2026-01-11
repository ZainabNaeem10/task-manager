import Sidebar from "../components/Dashboard/Sidebar";
import Navbar from "../components/Dashboard/Navbar";
import MainContent from "../components/Dashboard/MainContent";

const Dashboard = () => {
  return (
    <div className="flex">
      <Sidebar />

      <div className="flex-1">
        <Navbar />
        <MainContent />
      </div>
    </div>
  );
};

export default Dashboard;
