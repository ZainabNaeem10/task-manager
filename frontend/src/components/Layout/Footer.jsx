const Footer = () => {
  return (
    <footer
      className="text-white py-8 mt-auto"
      style={{
        background: "linear-gradient(135deg, #ff9ff3 0%, #ff6bcb 100%)",
      }}
    >
      <div className="container mx-auto px-6 text-center">
        <p className="text-lg font-medium">
          © {new Date().getFullYear()} Taskie ♡ — Made with love & pastel dreams
        </p>
        <p className="text-sm mt-2 opacity-90">
          Stay organized, stay cute~
        </p>
      </div>
    </footer>
  );
};

export default Footer;