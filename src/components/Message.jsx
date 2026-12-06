const styles = {
  error: "border-red-300 bg-red-50 text-red-800",
  success: "border-green-300 bg-green-50 text-green-800",
};

export default function Message({ type = "error", children }) {
  if (!children) return null;
  return (
    <div role="alert" className={`mb-4 rounded border px-3 py-2 text-sm ${styles[type]}`}>
      {children}
    </div>
  );
}
