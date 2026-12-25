import { useEffect, useState } from "react";

export default function App() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [activePage, setActivePage] = useState("home");
  const [notes, setNotes] = useState([]);
  const [notesTitle, setNotesTitle] = useState("");
  const [notesContent, setNotesContent] = useState("");
  const [notesTag, setNotesTag] = useState("All");
  const [notesColor, setNotesColor] = useState("#ffffff");
  const [sortNotes, setSortNotes] = useState("newest");
  const [notesPin, setNotesPin] = useState(false);
  const [searchNotes, setSearchNotes] = useState("");
  const [editNotes, setEditNote] = useState(null);

  function handleOpenCreateNote() {
    setActivePage("createnote");
  }

  function handleCloseCreateNote() {
    setActivePage("home");
    setNotesTitle("");
    setNotesContent("");
    setNotesTag("All");
    setNotesColor("#ffffff");
    setNotesPin(false);
    setEditNote(null);
  }

  function handleCreateNote() {
    if (notesTitle.trim() === "") return;

    if (editNotes !== null) {
      setNotes((prevNotes) =>
        prevNotes.map((note) =>
          note.id === editNotes
            ? {
                ...note,
                title: notesTitle,
                content: notesContent,
                tag: notesTag,
                color: notesColor,
                pin: notesPin,
              }
            : note,
        ),
      );

      setEditNote(null);
    } else {
      const newNotes = {
        id: Date.now(),
        title: notesTitle,
        content: notesContent,
        tag: notesTag,
        color: notesColor,
        pin: notesPin,
      };

      setNotes((notes) => [...notes, newNotes]);
    }

    setActivePage("home");
    setNotesTitle("");
    setNotesContent("");
    setNotesTag("All");
    setNotesColor("#ffffff");
    setNotesPin(false);
  }

  const filteredNotes = notes.filter((note) => {
    const matchedCategory =
      activeCategory === "All" || note.tag === activeCategory;

    const matchedSearch =
      note.title.toLowerCase().includes(searchNotes.toLowerCase()) ||
      note.content.toLowerCase().includes(searchNotes.toLowerCase());

    return matchedCategory && matchedSearch;
  });

  function handleDeleteNote(id) {
    setNotes((notes) => notes.filter((note) => note.id !== id));
  }

  function handleEditNote(id) {
    const existingNote = notes.find((note) => note.id === id);

    if (!existingNote) return;

    setEditNote(id);

    setNotesTitle(existingNote.title);
    setNotesContent(existingNote.content);
    setNotesColor(existingNote.color);
    setNotesTag(existingNote.tag);
    setNotesPin(existingNote.pin);
    setActivePage("createnote");
  }

  const sortedNotes = [...filteredNotes].sort((a, b) => {
    if (a.pin !== b.pin) {
      return b.pin - a.pin;
    }

    switch (sortNotes) {
      case "newest":
        return b.id - a.id;

      case "oldest":
        return a.id - b.id;

      case "az":
        return a.title.localeCompare(b.title);

      case "za":
        return b.title.localeCompare(a.title);

      default:
        return 0;
    }
  });

  function handleSearchNotes(e) {
    setSearchNotes(e.target.value);
  }

  function handlePinNotes(e) {
    setNotesPin(e.target.checked);
  }

  useEffect(() => {
    const notes = JSON.parse(localStorage.getItem("notes"));

    if (notes && notes.length) {
      setNotes(notes);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("notes", JSON.stringify(notes));
  }, [notes]);

  return (
    <div>
      <Header handleSearchNotes={handleSearchNotes} searchNotes={searchNotes} />
      <NavBar
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        sortNotes={sortNotes}
        setSortNotes={setSortNotes}
      />
      {activePage === "home" && (
        <NoteSection
          handleOpenCreateNote={handleOpenCreateNote}
          NotesCard={NotesCard}
          notes={sortedNotes}
          handleDeleteNote={handleDeleteNote}
          handleEditNote={handleEditNote}
        />
      )}
      {activePage === "createnote" && (
        <CreateNote
          handleCloseCreateNote={handleCloseCreateNote}
          notesTitle={notesTitle}
          setNotesTitle={setNotesTitle}
          notesContent={notesContent}
          setNotesContent={setNotesContent}
          notesTag={notesTag}
          setNotesTag={setNotesTag}
          notesColor={notesColor}
          setNotesColor={setNotesColor}
          notesPin={notesPin}
          setNotesPin={setNotesPin}
          handleCreateNote={handleCreateNote}
          handlePinNotes={handlePinNotes}
        />
      )}

      {activePage === "home" && (
        <Footer handleOpenCreateNote={handleOpenCreateNote} />
      )}
    </div>
  );
}

function Header({ searchNotes, handleSearchNotes }) {
  return (
    <div className="header">
      <h2 className="header-title">
        <img src="./logo.png" alt="logo" />
        Advanced Notes App
      </h2>

      <div className="search-box">
        <i className="fa-solid fa-magnifying-glass search-icon"></i>
        <input
          type="text"
          placeholder="Search Notes..."
          value={searchNotes}
          onChange={handleSearchNotes}
        />
      </div>

      <div className="header-icons">
        <i className="fa-regular fa-bell"></i>
        <i className="fa-regular fa-user"></i>
      </div>
    </div>
  );
}

function NavBar({
  activeCategory,
  setActiveCategory,
  sortNotes,
  setSortNotes,
}) {
  const categories = ["All", "Personal", "Work", "Idea"];

  return (
    <div className="navbar">
      <div className="category-buttons">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setActiveCategory(category)}
            className={
              activeCategory === category
                ? "category-button-active"
                : "category-button"
            }
          >
            {category}
          </button>
        ))}
      </div>

      <div className="sort-box">
        <select
          value={sortNotes}
          onChange={(e) => setSortNotes(e.target.value)}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="az">Title (A-Z)</option>
          <option value="za">Title (Z-A)</option>
        </select>
      </div>
    </div>
  );
}

function NoteSection({
  handleOpenCreateNote,
  notes,
  NotesCard,
  handleDeleteNote,
  handleEditNote,
}) {
  return (
    <>
      {" "}
      {notes.length > 0 ? (
        <div className="notes-container-flex">
          <NotesCard
            notes={notes}
            handleDeleteNote={handleDeleteNote}
            handleEditNote={handleEditNote}
          />
        </div>
      ) : (
        <div className="create-notes-wrapper">
          <div className="empty-notes">
            <div className="file-icon">
              <i className="fa-regular fa-file"></i>
            </div>

            <p className="empty-title">No notes yet</p>
            <p className="empty-description">
              Create your first note to get started.
            </p>

            <div onClick={handleOpenCreateNote} className="create-note-button">
              Create Note
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Footer({ handleOpenCreateNote }) {
  return (
    <div className="footer">
      <div className="footer-content">
        <p className="footer-text">
          Made by AJ with <i className="fa-brands fa-react"></i>
          |
          <img src="/favicon.svg" alt="Vite" />
        </p>

        <div onClick={handleOpenCreateNote} className="floating-button">
          <i className="fa-solid fa-plus"></i>
        </div>
      </div>
    </div>
  );
}

function CreateNote({
  handleCloseCreateNote,
  notesTitle,
  setNotesTitle,
  notesContent,
  setNotesContent,
  notesTag,
  setNotesTag,
  notesColor,
  setNotesColor,
  notesPin,
  handleCreateNote,
  handlePinNotes,
}) {
  return (
    <div className="create-form-wrapper">
      <div className="create-form">
        <div className="form-header">
          <p>CREATE NEW NOTES</p>
          <div onClick={handleCloseCreateNote} className="close-button">
            <i className="fa-solid fa-xmark"></i>
          </div>
        </div>

        <label htmlFor="title">Title:</label>
        <input
          id="title"
          type="text"
          value={notesTitle}
          onChange={(e) => setNotesTitle(e.target.value)}
        />

        <label htmlFor="content">Content:</label>
        <textarea
          id="content"
          value={notesContent}
          onChange={(e) => setNotesContent(e.target.value)}
        />

        <label htmlFor="tags">Tags:</label>
        <select
          className="create-from-tags"
          id="tags"
          type="text"
          value={notesTag}
          onChange={(e) => setNotesTag(e.target.value)}
        >
          <option value="All">All</option>
          <option value="Personal">Personal</option>
          <option value="Work">Work</option>
          <option value="Idea">Idea</option>
        </select>

        <label htmlFor="color">Color:</label>
        <input
          id="color"
          type="color"
          className="color-input"
          value={notesColor}
          onChange={(e) => setNotesColor(e.target.value)}
        />

        <label htmlFor="pin">Pin:</label>
        <div className="pin-container">
          <input
            id="pin"
            type="checkbox"
            checked={notesPin}
            onChange={handlePinNotes}
          />
        </div>

        <div className="form-actions">
          <button onClick={handleCloseCreateNote} className="cancel-button">
            Cancel
          </button>
          <button className="save-button" onClick={handleCreateNote}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function NotesCard({ notes, handleDeleteNote, handleEditNote }) {
  return (
    <>
      {notes.map((note) => {
        const now = new Date(note.id).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });

        return (
          <div
            className="notes-card-wrapper"
            key={note.id}
            style={{ backgroundColor: note.color }}
          >
            <h2 className="notes-title">
              {note.title}
              <span className="pinTagContainer">
                {note.pin && <span>📌</span>}
                <span className="notes-tag">{note.tag}</span>
              </span>
            </h2>

            <p className="notes-content">{note.content}</p>

            <div className="notes-date-action-container">
              <div className="notes-date">{now}</div>

              <div className="notes-action-options">
                <div
                  className="edit-notes"
                  onClick={() => handleEditNote(note.id)}
                >
                  <i className="fa-solid fa-pen-to-square"></i>
                </div>

                <div
                  className="delete-notes"
                  onClick={() => handleDeleteNote(note.id)}
                >
                  <i className="fa-solid fa-trash"></i>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}
