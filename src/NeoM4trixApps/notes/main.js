class NotesApp {
            constructor() {
                this.notes = this.loadNotes();
                this.currentNoteId = null;
                this.initializeElements();
                this.bindEvents();
                this.renderNotesList();
                this.showEmptyState();
            }
            
            initializeElements() {
                this.notesList = document.getElementById('notes-list');
                this.noteTitle = document.getElementById('note-title');
                this.noteContent = document.getElementById('note-content');
                this.searchInput = document.getElementById('search-input');
                this.newNoteBtn = document.getElementById('new-note-btn');
                this.lastModified = document.getElementById('last-modified');
                this.wordCount = document.getElementById('word-count');
                this.charCount = document.getElementById('char-count');
                this.emptyState = document.getElementById('empty-state');
                this.boldBtn = document.getElementById('bold-btn');
                this.italicBtn = document.getElementById('italic-btn');
                this.codeBtn = document.getElementById('code-btn');
                this.previewToggle = document.getElementById('preview-toggle');
                this.previewContainer = document.getElementById('preview-container');
                this.markdownPreview = document.getElementById('markdown-preview');
                this.isPreviewVisible = false;
            }
            
            bindEvents() {
                this.newNoteBtn.addEventListener('click', () => this.createNewNote());
                this.searchInput.addEventListener('input', (e) => this.searchNotes(e.target.value));
                this.noteTitle.addEventListener('input', () => this.saveCurrentNote());
                this.noteContent.addEventListener('input', () => {
                    this.updateStats();
                    this.saveCurrentNote();
                    if (this.isPreviewVisible) {
                        this.updatePreview();
                    }
                });
                this.boldBtn.addEventListener('click', () => this.formatText('bold'));
                this.italicBtn.addEventListener('click', () => this.formatText('italic'));
                this.codeBtn.addEventListener('click', () => this.formatText('code'));
                this.previewToggle.addEventListener('click', () => this.togglePreview());
                
                // Auto-save every 2 seconds
                setInterval(() => this.saveCurrentNote(), 2000);
            }
            
            loadNotes() {
                const saved = localStorage.getItem('deepblue-notes');
                return saved ? JSON.parse(saved) : [];
            }
            
            saveNotes() {
                localStorage.setItem('deepblue-notes', JSON.stringify(this.notes));
            }
            
            createNewNote() {
                const note = {
                    id: Date.now().toString(),
                    title: 'Untitled Note',
                    content: '',
                    createdAt: new Date().toISOString(),
                    modifiedAt: new Date().toISOString()
                };
                
                this.notes.unshift(note);
                this.saveNotes();
                this.renderNotesList();
                this.selectNote(note.id);
            }
            
            selectNote(noteId) {
                this.currentNoteId = noteId;
                const note = this.notes.find(n => n.id === noteId);
                
                if (note) {
                    this.noteTitle.value = note.title;
                    this.noteContent.value = note.content;
                    this.updateStats();
                    this.updateLastModified(note.modifiedAt);
                    this.hideEmptyState();
                    this.highlightSelectedNote(noteId);
                }
            }
            
            saveCurrentNote() {
                if (!this.currentNoteId) return;
                
                const note = this.notes.find(n => n.id === this.currentNoteId);
                if (note) {
                    note.title = this.noteTitle.value || 'Untitled Note';
                    note.content = this.noteContent.value;
                    note.modifiedAt = new Date().toISOString();
                    this.saveNotes();
                    this.updateLastModified(note.modifiedAt);
                    this.renderNotesList();
                }
            }
            
            deleteNote(noteId) {
                if (confirm('Are you sure you want to delete this note?')) {
                    this.notes = this.notes.filter(n => n.id !== noteId);
                    this.saveNotes();
                    this.renderNotesList();
                    
                    if (this.currentNoteId === noteId) {
                        this.currentNoteId = null;
                        this.showEmptyState();
                    }
                }
            }
            
            searchNotes(query) {
                const filtered = this.notes.filter(note => 
                    note.title.toLowerCase().includes(query.toLowerCase()) ||
                    note.content.toLowerCase().includes(query.toLowerCase())
                );
                this.renderNotesList(filtered);
            }
            
            renderNotesList(notesToRender = this.notes) {
                this.notesList.innerHTML = '';
                
                notesToRender.forEach(note => {
                    const noteElement = this.createNoteListItem(note);
                    this.notesList.appendChild(noteElement);
                });
                
                if (notesToRender.length === 0 && this.searchInput.value) {
                    this.notesList.innerHTML = '<div class="p-4 text-center text-gray-500">No notes found</div>';
                }
            }
            
            createNoteListItem(note) {
                const div = document.createElement('div');
                div.className = `note-item p-4 border-b border-gray-100 cursor-pointer transition-colors ${
                    this.currentNoteId === note.id ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                }`;
                div.onclick = () => this.selectNote(note.id);
                
                const preview = note.content.substring(0, 100) || 'No content';
                const date = new Date(note.modifiedAt).toLocaleDateString();
                
                div.innerHTML = `
                    <div class="flex justify-between items-start mb-1">
                        <h3 class="font-medium text-gray-900 truncate flex-1">${this.escapeHtml(note.title)}</h3>
                        <button class="delete-btn text-red-500 hover:text-red-700 ml-2 opacity-0 group-hover:opacity-100 transition-opacity" 
                                onclick="event.stopPropagation(); notesApp.deleteNote('${note.id}')">
                            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"></path>
                            </svg>
                        </button>
                    </div>
                    <p class="text-sm text-gray-600 line-clamp-2 mb-2">${this.escapeHtml(preview)}</p>
                    <p class="text-xs text-gray-400">${date}</p>
                `;
                
                // Show delete button on hover
                div.addEventListener('mouseenter', () => {
                    const deleteBtn = div.querySelector('.delete-btn');
                    deleteBtn.classList.remove('opacity-0');
                    deleteBtn.classList.add('opacity-100');
                });
                
                div.addEventListener('mouseleave', () => {
                    const deleteBtn = div.querySelector('.delete-btn');
                    deleteBtn.classList.add('opacity-0');
                    deleteBtn.classList.remove('opacity-100');
                });
                
                return div;
            }
            
            highlightSelectedNote(noteId) {
                document.querySelectorAll('.note-item').forEach(item => {
                    item.classList.remove('bg-blue-50', 'border-l-4', 'border-l-blue-500');
                });
                
                const selectedItem = document.querySelector(`[onclick*="${noteId}"]`);
                if (selectedItem) {
                    selectedItem.classList.add('bg-blue-50', 'border-l-4', 'border-l-blue-500');
                }
            }
            
            updateStats() {
                const content = this.noteContent.value;
                const words = content.trim() ? content.trim().split(/\s+/).length : 0;
                const chars = content.length;
                
                this.wordCount.textContent = `${words} words`;
                this.charCount.textContent = `${chars} characters`;
            }
            
            updateLastModified(timestamp) {
                const date = new Date(timestamp);
                this.lastModified.textContent = `Last modified: ${date.toLocaleString()}`;
            }
            
            showEmptyState() {
                this.emptyState.classList.remove('hidden');
                this.emptyState.classList.add('flex');
                this.noteTitle.value = '';
                this.noteContent.value = '';
                this.updateStats();
                this.lastModified.textContent = 'Last modified: Never';
            }
            
            hideEmptyState() {
                this.emptyState.classList.add('hidden');
                this.emptyState.classList.remove('flex');
            }
            
            formatText(command) {
                const textarea = this.noteContent;
                const start = textarea.selectionStart;
                const end = textarea.selectionEnd;
                const selectedText = textarea.value.substring(start, end);
                
                if (selectedText) {
                    let formattedText;
                    if (command === 'bold') {
                        formattedText = `**${selectedText}**`;
                    } else if (command === 'italic') {
                        formattedText = `*${selectedText}*`;
                    } else if (command === 'code') {
                        formattedText = `\`${selectedText}\``;
                    }
                    
                    textarea.value = textarea.value.substring(0, start) + formattedText + textarea.value.substring(end);
                    textarea.focus();
                    const offset = command === 'bold' ? 2 : 1;
                    textarea.setSelectionRange(start + offset, start + offset + selectedText.length);
                    this.saveCurrentNote();
                    if (this.isPreviewVisible) {
                        this.updatePreview();
                    }
                }
            }
            
            togglePreview() {
                this.isPreviewVisible = !this.isPreviewVisible;
                
                if (this.isPreviewVisible) {
                    this.previewContainer.classList.remove('hidden');
                    this.updatePreview();
                } else {
                    this.previewContainer.classList.add('hidden');
                }
            }
            
            updatePreview() {
                const content = this.noteContent.value;
                const html = marked.parse(content);
                this.markdownPreview.innerHTML = html;
            }
            
            escapeHtml(text) {
                const div = document.createElement('div');
                div.textContent = text;
                return div.innerHTML;
            }
        }
        
        // Initialize the app
        const notesApp = new NotesApp();
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch(e.key) {
                    case 'n':
                        e.preventDefault();
                        notesApp.createNewNote();
                        break;
                    case 's':
                        e.preventDefault();
                        notesApp.saveCurrentNote();
                        break;
                    case 'f':
                        e.preventDefault();
                        notesApp.searchInput.focus();
                        break;
                }
            }
        });
