import { useEffect, useState } from "react";
import { api } from "../../api/axios";
import type { Folder, RecentNote } from "../../types/api";
import { useNavigate, useParams } from "react-router-dom";
import { useSearch } from "../../context/SearchContext";
import LogoSection from "./LogoSection";
import MoreSection from "../MoreSection";
import FolderSection from "./FolderSection";
import { FolderPlus } from "lucide-react";
import RecentNotes from "./RecentNotes";
import ThemeToggle from "./ThemeToggle";
import NewNoteButton from "./NewNoteButton";
import ConfirmDelete from "../ConfirmDelete";
import { showSuccess } from "@/utils/toast";

interface Props {
  theme: string;
  toggleTheme: () => void;
}

export default function Left({ theme, toggleTheme }: Props) {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [showInputBoxFolder, setShowInputBoxFolder] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [loading, setLoading] = useState(false);

  const { setQuery } = useSearch();

  const [showSearch, setShowSearch] = useState(false);
  const [searchInpText, setSearchInpText] = useState("");

  const [editedFolderId, setEditedFolderId] = useState<string | null>(null);
  const [editFoldername, setEditFolderName] = useState("");

  const [folderToDelete, setFolderToDelete] = useState<string | null>(null);

  const navigate = useNavigate();
  const { folderId: currentFolderId } = useParams();

  // Fetch folders
  useEffect(() => {
    async function fetchFolder() {
      try {
        const response = await api.get("/folders");
        setFolders(response.data.folders);
      } catch (error) {
        console.log("Error in fetching folder", error);
      }
    }

    fetchFolder();
  }, []);

  // Fetch recent notes
  const [recentNotes, setRecentNotes] = useState<RecentNote[]>([]);

  useEffect(() => {
    async function fetchRecentNotes() {
      try {
        const response = await api.get("/notes/recent");
        setRecentNotes(response.data.recentNotes || []);
      } catch (error) {
        console.log("Error in fetching recent notes:", error);
      }
    }

    fetchRecentNotes();
  }, []);

  // Select first folder by default
  useEffect(() => {
    const path = window.location.pathname;

    if (path === "/" && folders.length > 0) {
      navigate(`/folder/${folders[0].id}`, { replace: true });
    }
  }, [folders, navigate]);

  async function handleCreateFolder() {
    if (!folderName.trim()) return;

    try {
      setLoading(true);

      await api.post("/folders", { name: folderName });

      showSuccess("Folder created");

      const response = await api.get("/folders");
      setFolders(response.data.folders);

      setFolderName("");
      setShowInputBoxFolder(false);
    } catch (error) {
      console.log("Error when creating folder:", error);
    } finally {
      setLoading(false);
    }
  }

  async function deleteFolder(folderId: string) {
    try {
      await api.delete(`/folders/${folderId}`);

      showSuccess("Folder moved to Trash");

      const response = await api.get("/folders");
      setFolders(response.data.folders);

      navigate("/trash");
    } catch (error) {
      console.log("Error in deleting folder:", error);
    }
  }

  async function updateFolderName(folderId: string) {
    if (!editFoldername.trim()) return;

    try {
      await api.patch(`/folders/${folderId}`, { name: editFoldername });

      showSuccess("Folder renamed");

      const response = await api.get("/folders");
      setFolders(response.data.folders);

      setEditedFolderId(null);
      setEditFolderName("");
    } catch (error) {
      console.log("Error in updating folder name:", error);
    }
  }

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(searchInpText);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchInpText, setQuery]);

  return (
    <div
      className={`w-sidebar h-screen px-4 py-5 flex flex-col font-name
      ${theme === "dark" ? "bg-black text-white" : "bg-white text-black"}`}
    >
      {/* Scrollable content */}
      <div className="flex-1 flex flex-col gap-gap overflow-y-auto">
        <LogoSection
          theme={theme}
          toggleSearch={() => setShowSearch(!showSearch)}
        />

        {showSearch && (
          <input
            type="text"
            value={searchInpText}
            onChange={(e) => setSearchInpText(e.target.value)}
            placeholder="Search notes or folders..."
            className={`w-full px-3 py-2 rounded font-name ${
              theme === "dark"
                ? "bg-card text-white"
                : "bg-gray-300 text-black"
            }`}
          />
        )}

        <NewNoteButton
          theme={theme}
          onClick={() => navigate(`/folder/${currentFolderId}/new`)}
        />

        <RecentNotes recentNotes={recentNotes} />

        <div className="flex flex-col gap-2 py-1 px-2">
          <div className="flex items-center justify-between gap-1">
            <div className="text-sm font-semibold">Folders</div>

            <button
              className="opacity-80"
              onClick={() => setShowInputBoxFolder(true)}
            >
              <FolderPlus size={16} />
            </button>
          </div>

          {showInputBoxFolder && (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={folderName}
                onChange={(e) => setFolderName(e.target.value)}
                placeholder="Enter folder name"
                className="border px-2 py-1 font-name text-sm"
              />

              <button
                onClick={handleCreateFolder}
                disabled={loading}
                className="bg-blue-500 text-white px-2 py-1 rounded text-sm"
              >
                Save
              </button>
            </div>
          )}

          <FolderSection
            folders={folders}
            currentFolderId={currentFolderId}
            editedFolderId={editedFolderId}
            editFoldername={editFoldername}
            setEditFolderName={setEditFolderName}
            setEditedFolderId={setEditedFolderId}
            navigate={navigate}
            updateFolderName={updateFolderName}
            deleteFolder={(id) => setFolderToDelete(id)}
          />
        </div>

        <MoreSection />
      </div>

      {/* Toggle theme at bottom */}
      <div className="pt-4">
        <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
      </div>

      {folderToDelete && (
        <ConfirmDelete
          title="Delete Folder"
          message="All notes inside this folder will also be moved to Trash."
          onCancel={() => setFolderToDelete(null)}
          onConfirm={async () => {
            await deleteFolder(folderToDelete);
            setFolderToDelete(null);
          }}
        />
      )}
    </div>
  );
}