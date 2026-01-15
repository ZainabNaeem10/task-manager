import Header from "./Header";
import Footer from "./Footer";

const Layout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />

      <main className="flex-1 flex items-center justify-center bg-white py-12 px-4">
        <div className="w-full max-w-6xl mx-auto">
          {children}
        </div>
      </main>

      {/* Pink Footer */}
      <Footer />
    </div>
  );
};

export default Layout;