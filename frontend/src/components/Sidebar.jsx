export default function Sidebar() {
  return (
    <div className="w-[220px] h-screen bg-[#020617] p-5 border-r border-gray-800">
      
      <h1 className="text-cyan-400 text-xl font-bold mb-8">
        Sentinel Eye AI
      </h1>

      <div className="space-y-4 text-gray-400">
        <p className="hover:text-white cursor-pointer">Dashboard</p>
        <p className="hover:text-white cursor-pointer">Upload</p>
        <p className="hover:text-white cursor-pointer">History</p>
        <p className="hover:text-white cursor-pointer">Reports</p>
        <p className="hover:text-white cursor-pointer">Settings</p>
      </div>
    </div>
  );
}