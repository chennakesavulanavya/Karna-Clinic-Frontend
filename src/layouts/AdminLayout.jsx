function AdminLayout({ children }) {
  return (
    <div
      className="
      min-h-screen
      bg-slate-50
      text-slate-900
      "
      data-theme="light"
    >
      {children}
    </div>
  );
}

export default AdminLayout;