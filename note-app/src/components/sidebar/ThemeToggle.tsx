import { useTheme } from "../../context/ThemeContext";

export default function ThemeToggle() {
  const { toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="px-3 py-2 text-sm bg-gray-700 text-white rounded-md"
    >
      Toggle Theme
    </button>
  );
}