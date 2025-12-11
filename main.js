class NoteManager {
  constructor() {
    this.notes = JSON.parse(localStorage.getItem("notes")) || [];
    this.loadDarkMode();
    this.renderNotes();
    this.initDragDrop();
  }

  // Add Note
  addNote(text, category) {
    const note = {
      id: Date.now(),
      text,
      category,
      date: new Date().toLocaleString(),
      pinned: false
    };
    this.notes.push(note);
    this.save();
    this.showSaveAnimation();
  }

  // Delete Note
  deleteNote(id) {
    const card = document.getElementById(`note-${id}`);
    card.classList.add("delete-anim");
    setTimeout(() => {
      this.notes = this.notes.filter(n => n.id !== id);
      this.save();
    }, 300);
  }

  // Edit Note
  editNote(id, newText) {
    const note = this.notes.find(n => n.id === id);
    note.text = newText;
    this.save();
    this.showSaveAnimation();
  }

  // Pin Note
  togglePin(id) {
    const note = this.notes.find(n => n.id === id);
    note.pinned = !note.pinned;
    this.save();
  }

  // Save to LocalStorage
  save() {
    localStorage.setItem("notes", JSON.stringify(this.notes));
    this.renderNotes();
  }

  // Render Notes
  renderNotes(searchTerm = "") {
    const container = document.getElementById("notesContainer");
    container.innerHTML = "";

    let displayNotes = this.notes;

    if (searchTerm) {
      displayNotes = this.notes.filter(n => n.text.toLowerCase().includes(searchTerm.toLowerCase()));
    }

    displayNotes.sort((a,b) => b.pinned - a.pinned);

    displayNotes.forEach(note => {
      const card = document.createElement("div");
      card.className = "col-md-4";
      card.setAttribute("draggable", "true");

      card.innerHTML = `
        <div id="note-${note.id}" class="card p-3 mb-3 shadow-sm note-card ${document.body.classList.contains('dark-mode') ? 'dark-card' : ''}">
          <h6><span class="badge badge-${note.category}">${note.category}</span></h6>
          <p>${note.text}</p>
          <small>${note.date}</small>
          <div class="d-flex justify-content-between mt-2">
            <button class="btn btn-sm btn-warning" onclick="editNote(${note.id})">Edit</button>
            <button class="btn btn-sm btn-danger" onclick="deleteNote(${note.id})">Delete</button>
            <button class="btn btn-sm btn-info" onclick="pinNote(${note.id})">${note.pinned ? 'Unpin' : 'Pin'}</button>
          </div>
        </div>
      `;
      container.appendChild(card);
    });

    this.initDragDrop(); // re-init drag after rendering
  }

  // Dark Mode
  loadDarkMode() {
    const isDark = localStorage.getItem("darkMode") === "true";
    if(isDark) document.body.classList.add("dark-mode");
  }

  toggleDarkMode() {
    document.body.classList.toggle("dark-mode");
    localStorage.setItem("darkMode", document.body.classList.contains("dark-mode"));
    this.renderNotes();
  }

  // Auto-save animation
  showSaveAnimation() {
    const span = document.getElementById("saveAnim");
    span.innerText = "Saved ✓";
    setTimeout(()=> span.innerText="", 1000);
  }

  // Drag & Drop
  initDragDrop() {
    const container = document.getElementById("notesContainer");
    let dragged = null;

    const cards = container.querySelectorAll(".col-md-4");
    cards.forEach(card => {
      card.addEventListener("dragstart", e => { dragged = card; card.classList.add("dragging"); });
      card.addEventListener("dragend", e => { card.classList.remove("dragging"); dragged=null; });
      card.addEventListener("dragover", e => e.preventDefault());
      card.addEventListener("drop", e => {
        if(dragged && dragged !== card){
          let allCards = Array.from(container.children);
          const draggedIndex = allCards.indexOf(dragged);
          const dropIndex = allCards.indexOf(card);
          if(draggedIndex < dropIndex) container.insertBefore(dragged, card.nextSibling);
          else container.insertBefore(dragged, card);
          // Update notes array order based on DOM
          this.updateOrderFromDOM();
        }
      });
    });
  }

  updateOrderFromDOM() {
    const container = document.getElementById("notesContainer");
    const newOrder = [];
    container.querySelectorAll(".col-md-4").forEach(card => {
      const id = Number(card.querySelector(".note-card").id.replace("note-",""));
      const note = this.notes.find(n => n.id === id);
      if(note) newOrder.push(note);
    });
    this.notes = newOrder;
    this.save();
  }
}

// --------------------
// INITIALIZE APP
// --------------------
const app = new NoteManager();

// Add Note
document.getElementById("addBtn").addEventListener("click", () => {
  const text = document.getElementById("noteInput").value;
  const category = document.getElementById("category").value;
  if(text.trim()==="") return alert("Please write something!");
  app.addNote(text, category);
  document.getElementById("noteInput").value="";
});

// Search
document.getElementById("searchBox").addEventListener("input", (e)=> app.renderNotes(e.target.value));

// Dark Mode
document.getElementById("darkModeBtn").addEventListener("click", ()=> app.toggleDarkMode());

// Outside functions for buttons
function deleteNote(id){ app.deleteNote(id); }
function editNote(id){
  const newText = prompt("Edit your note:");
  if(newText!==null) app.editNote(id,newText);
}
function pinNote(id){ app.togglePin(id); }
