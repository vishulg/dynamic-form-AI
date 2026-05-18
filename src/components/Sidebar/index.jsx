import { NavLink } from "react-router-dom";

const Sidebar = () => {
  const navItems = [
    {
      label: "Client 1",
      path: "/client1"
    },
    {
      label: "Client 2",
      path: "/client2"
    }
  ];

  return (
    <aside className="fixed top-[104px] ml-3 w-[220px] rounded-2xl border border-gray-200 bg-white p-4 shadow-lg">
      <div className="mb-4">
        <h2 className="text-lg font-bold text-[#0d4481]">
          Clients
        </h2>

        <p className="text-xs text-gray-500">
          Select a client form
        </p>
      </div>

      <nav className="flex flex-col gap-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `group relative overflow-hidden rounded-xl border px-4 py-3 text-sm font-semibold transition-all duration-300 ${
                isActive
                  ? "border-[#0d4481] bg-[#0d4481]/10 text-[#0d4481] shadow-md"
                  : "border-transparent text-gray-700 hover:border-[#0d4481]/20 hover:bg-[#f4f7fb] hover:text-[#0d4481]"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute left-0 top-0 h-full w-1 rounded-r-full bg-[#0d4481]" />
                )}

                <span className="relative z-10">
                  {item.label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;