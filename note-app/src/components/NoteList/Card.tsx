import { useTheme } from "../../context/ThemeContext";

interface Props {
  id: string;
  title: string;
  date: string;
  preview: string;
  isActive: boolean;
}

export default function NoteItem({
  title,
  date,
  preview,
  isActive,
}: Props) {
  const { theme } = useTheme();

  function formatDate(dateString: string) {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
  }

  return (
    <div
      className={`
        w-full p-4 border cursor-pointer rounded-lg font-name
        ${theme === "dark" ? "bg-card border-white/5 text-white" : "bg-gray-100 border-gray-300 text-black"}
        ${isActive ? "bg-hoverFile border-blue-500" : "hover:bg-hoverFile"}
      `}
    >
      <h1 className="text-title text-xl font-semibold truncate">
        {title}
      </h1>

      <div className="flex items-center gap-8 pt-1 opacity-70">
        <span className="text-title text-light">{formatDate(date)}</span>

        <p className="text-sm font-semibold truncate">
          {preview}
        </p>
      </div>
    </div>
  );
}