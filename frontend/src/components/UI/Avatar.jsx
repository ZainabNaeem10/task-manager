const Avatar = ({ name, size = 40 }) => {
  const initials = (name || "?")
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div
      className="avatar rounded-full flex items-center justify-center font-medium text-white shadow-md"
      style={{
        width: size,
        height: size,
        fontSize: size > 36 ? "1.1rem" : "0.9rem",
        background: "linear-gradient(135deg, #ff9ff3 0%, #ff6bcb 100%)",
      }}
    >
      {initials}
    </div>
  );
};

export default Avatar;